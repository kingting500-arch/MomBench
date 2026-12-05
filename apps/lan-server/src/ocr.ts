import { createHash, randomUUID } from 'node:crypto';
import { spawn, type ChildProcessByStdio } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import type { Readable, Writable } from 'node:stream';
import { fileURLToPath } from 'node:url';

export interface OcrLine {
  text: string;
  score: number;
}

export interface OcrResult {
  ok: boolean;
  lines: OcrLine[];
  fullText: string;
  avgScore: number;
  elapsedMs: number;
  error?: string;
}

interface PendingOcrRequest {
  resolve: (res: OcrResult) => void;
  timer: ReturnType<typeof setTimeout>;
}

function resolvePythonExecutable(): string {
  if (process.env.MOMBENCH_OCR_PYTHON && existsSync(process.env.MOMBENCH_OCR_PYTHON)) {
    return process.env.MOMBENCH_OCR_PYTHON;
  }
  if (process.platform !== 'win32' && existsSync('/opt/mombench/.venv/bin/python')) {
    return '/opt/mombench/.venv/bin/python';
  }
  return process.platform === 'win32' ? 'python' : 'python3';
}

function resolveWorkerScriptPath(): string | null {
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const candidates = [
    process.env.MOMBENCH_OCR_WORKER ? path.resolve(process.env.MOMBENCH_OCR_WORKER) : '',
    '/opt/mombench/ocr/ocr_worker.py',
    path.resolve(__dirname, '../ocr/ocr_worker.py'),
    path.resolve(__dirname, 'ocr/ocr_worker.py'),
    path.resolve(process.cwd(), 'ocr/ocr_worker.py'),
    path.resolve(process.cwd(), 'apps/lan-server/ocr/ocr_worker.py'),
  ].filter(Boolean);

  return candidates.find((p) => existsSync(p)) ?? null;
}

class WarmOcrSingleton {
  private child: ChildProcessByStdio<Writable, Readable, null> | null = null;
  private rl: readline.Interface | null = null;
  private readyState: boolean | null = null;
  private readyWaiters: Array<(ok: boolean) => void> = [];
  private pending = new Map<string, PendingOcrRequest>();
  private cache = new Map<string, OcrResult>();
  private starting = false;
  private permanentlyDisabled = false;

  public startIfNeeded(): void {
    if (this.child || this.starting || this.permanentlyDisabled) {
      return;
    }
    const scriptPath = resolveWorkerScriptPath();
    if (!scriptPath) {
      this.permanentlyDisabled = true;
      this.settleReady(false);
      return;
    }

    this.starting = true;
    const pythonExe = resolvePythonExecutable();

    try {
      const child = spawn(pythonExe, ['-u', scriptPath], {
        stdio: ['pipe', 'pipe', 'ignore'],
        windowsHide: true,
        env: {
          ...process.env,
          PYTHONIOENCODING: 'utf-8',
          OMP_NUM_THREADS: process.env.OMP_NUM_THREADS || '4',
        },
      });

      this.child = child;
      this.starting = false;

      const rl = readline.createInterface({
        input: child.stdout,
        crlfDelay: Infinity,
      });
      this.rl = rl;

      rl.on('line', (line) => {
        const trimmed = line.trim();
        if (!trimmed) return;
        try {
          const msg = JSON.parse(trimmed) as {
            type?: string;
            id?: string;
            ok?: boolean;
            lines?: OcrLine[];
            fullText?: string;
            avgScore?: number;
            elapsedMs?: number;
            error?: string;
          };
          if (msg.type === 'ready') {
            this.settleReady(Boolean(msg.ok));
            return;
          }
          if (msg.id && this.pending.has(msg.id)) {
            const entry = this.pending.get(msg.id)!;
            this.pending.delete(msg.id);
            clearTimeout(entry.timer);
            entry.resolve({
              ok: Boolean(msg.ok),
              lines: Array.isArray(msg.lines) ? msg.lines : [],
              fullText: typeof msg.fullText === 'string' ? msg.fullText : '',
              avgScore: typeof msg.avgScore === 'number' ? msg.avgScore : 0,
              elapsedMs: typeof msg.elapsedMs === 'number' ? msg.elapsedMs : 0,
              error: msg.error,
            });
          }
        } catch {
          // Ignore malformed stdout lines
        }
      });

      child.on('error', () => {
        this.cleanupDeadWorker(false);
      });

      child.on('exit', () => {
        this.cleanupDeadWorker(null);
      });
    } catch {
      this.starting = false;
      this.cleanupDeadWorker(false);
    }
  }

  private settleReady(ok: boolean): void {
    this.readyState = ok;
    const waiters = this.readyWaiters.splice(0, this.readyWaiters.length);
    for (const w of waiters) {
      w(ok);
    }
  }

  private cleanupDeadWorker(nextReadyState: boolean | null): void {
    this.rl?.close();
    this.rl = null;
    this.child = null;
    this.starting = false;
    if (nextReadyState !== null) {
      this.settleReady(nextReadyState);
    } else if (this.readyWaiters.length > 0) {
      this.settleReady(false);
    } else {
      this.readyState = null;
    }

    for (const [id, entry] of this.pending.entries()) {
      this.pending.delete(id);
      clearTimeout(entry.timer);
      entry.resolve({
        ok: false,
        lines: [],
        fullText: '',
        avgScore: 0,
        elapsedMs: 0,
        error: 'OCR worker exited',
      });
    }
  }

  public isAvailableSync(): boolean {
    this.startIfNeeded();
    return this.readyState === true;
  }

  public async waitUntilReady(timeoutMs = 3500): Promise<boolean> {
    this.startIfNeeded();
    if (this.readyState !== null) {
      return this.readyState;
    }
    return new Promise<boolean>((resolve) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (!settled) {
          settled = true;
          resolve(this.readyState === true);
        }
      }, timeoutMs);
      timer.unref?.();

      this.readyWaiters.push((ok) => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve(ok);
        }
      });
    });
  }

  public async recognize(imagePathOrB64: string, timeoutMs = 6500): Promise<OcrResult> {
    const trimmed = (imagePathOrB64 || '').trim();
    if (!trimmed) {
      return { ok: false, lines: [], fullText: '', avgScore: 0, elapsedMs: 0, error: 'Empty image' };
    }

    const cacheKey = createHash('sha256').update(trimmed).digest('hex');
    const cached = this.cache.get(cacheKey);
    if (cached) {
      return { ...cached, elapsedMs: 0.1 };
    }

    const ready = await this.waitUntilReady(4000);
    if (!ready || !this.child || !this.child.stdin.writable) {
      return {
        ok: false,
        lines: [],
        fullText: '',
        avgScore: 0,
        elapsedMs: 0,
        error: 'Local RapidOCR worker unavailable',
      };
    }

    const id = randomUUID();
    const result = await new Promise<OcrResult>((resolve) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        resolve({
          ok: false,
          lines: [],
          fullText: '',
          avgScore: 0,
          elapsedMs: timeoutMs,
          error: 'Local RapidOCR timeout',
        });
      }, timeoutMs);
      timer.unref?.();

      this.pending.set(id, { resolve, timer });
      try {
        this.child!.stdin.write(
          JSON.stringify({ id, image_path_or_b64: trimmed }) + '\n',
          'utf8'
        );
      } catch {
        clearTimeout(timer);
        this.pending.delete(id);
        resolve({
          ok: false,
          lines: [],
          fullText: '',
          avgScore: 0,
          elapsedMs: 0,
          error: 'Failed to write to OCR worker stdin',
        });
      }
    });

    if (result.ok) {
      if (this.cache.size >= 16) {
        const oldestKey = this.cache.keys().next().value;
        if (oldestKey) this.cache.delete(oldestKey);
      }
      this.cache.set(cacheKey, result);
    }

    return result;
  }

  public shutdown(): void {
    if (this.child) {
      try {
        this.child.kill();
      } catch {
        // Ignore
      }
      this.cleanupDeadWorker(false);
    }
  }
}

export const sharedLocalOcr = new WarmOcrSingleton();

process.once('exit', () => {
  sharedLocalOcr.shutdown();
});
