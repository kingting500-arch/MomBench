import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import type { IncomingMessage } from 'node:http';
import { Readable, type Duplex } from 'node:stream';
import path from 'node:path';
import Fastify, { type FastifyInstance, type FastifyServerOptions } from 'fastify';
import fastifyCors from '@fastify/cors';
import fastifyStatic from '@fastify/static';
import { WebSocket, WebSocketServer } from 'ws';
import type {
  AnalyzeLabReportRequest,
  BootstrapResponse,
  ClipKnowledgeRequest,
  CompanionChatRequest,
  CreateDirectivePayload,
  CreateMealLogRequest,
  CreatePartnerWishRequest,
  DietScanRequest,
  EvidenceArticle,
  FoodSafetyItem,
  GenerateRecipesRequest,
  GestationWeekGuide,
  GuardrailCheckRequest,
  HospitalBagItem,
  InboxIngestRequest,
  MedSkincareItem,
  ModelSlotTestRequest,
  PrenatalMilestone,
  RecordVitalRequest,
  RecordVitalResponse,
  SaveContractionRequest,
  SaveContractionResponse,
  SaveFetalKickRequest,
  UpdateDirectivePayload,
  UpdateHospitalBagItemPayload,
  UpdateMilestonePayload,
  UpdateModelRouterRequest,
  UpdatePartnerWishRequest,
  UpdateProfilePayload,
  WeekAudioManifestItem,
} from '@mombench/shared-contract';
import { PregnancyModelRouter } from './ai-router.ts';
import { registerPrenatalCalDavRoutes } from './caldav.ts';
import { buildCertInfo, generateIosMobileconfigXml, type CertBundle } from './cert.ts';
import { MomBenchStore } from './db.ts';
import { evaluateObstetricRedFlags } from './guardrails.ts';
import { sharedLocalOcr } from './ocr.ts';
import { MomBenchDomainService } from './services.ts';

export interface KnowledgePack {
  foods: FoodSafetyItem[];
  meds?: MedSkincareItem[];
  articles?: Omit<EvidenceArticle, 'createdAt'>[];
  weekGuides: GestationWeekGuide[];
  milestones?: Array<Omit<PrenatalMilestone, 'scheduledDate' | 'caldavUid' | 'caldavEtag'>>;
  hospitalBag?: HospitalBagItem[];
}

export interface ServerContext {
  store: MomBenchStore;
  aiRouter: PregnancyModelRouter;
  domain: MomBenchDomainService;
  cert: CertBundle;
  webDistDir: string;
  audioWeeksDir: string;
  knowledge: KnowledgePack;
  wss: WebSocketServer;
  attachWebSocketUpgrade: (server: {
    on: (
      event: 'upgrade',
      listener: (req: IncomingMessage, socket: Duplex, head: Buffer) => void
    ) => unknown;
  }) => void;
  closeAll: () => void;
}

export function createServerContext(params: {
  dataDir: string;
  cert: CertBundle;
  webDistDir: string;
  audioWeeksDir?: string;
  knowledge: KnowledgePack;
}): ServerContext {
  const { dataDir, cert, webDistDir, knowledge } = params;
  const audioWeeksDir = params.audioWeeksDir || path.resolve(webDistDir, '../audio/weeks');
  const store = new MomBenchStore(dataDir, {
    foods: knowledge.foods,
    meds: knowledge.meds,
    articles: knowledge.articles,
    milestones: knowledge.milestones,
    hospitalBag: knowledge.hospitalBag,
  });

  const aiRouter = new PregnancyModelRouter(dataDir);
  const domain = new MomBenchDomainService(store, aiRouter, () => knowledge.weekGuides);

  const wss = new WebSocketServer({ noServer: true });
  const wsClients = new Set<WebSocket>();

  wss.on('connection', (socket) => {
    wsClients.add(socket);
    socket.on('close', () => wsClients.delete(socket));
    socket.on('error', () => {
      try {
        socket.close();
      } catch {
        // Ignore
      }
      wsClients.delete(socket);
    });
  });

  const heartbeat = setInterval(() => {
    for (const client of wsClients) {
      if (client.readyState === WebSocket.OPEN) {
        try {
          client.ping();
        } catch {
          // Ignore
        }
      }
    }
  }, 25000);
  heartbeat.unref?.();

  const offSync = store.onSyncEvent((event) => {
    const payload = JSON.stringify(event);
    for (const client of wsClients) {
      if (client.readyState === WebSocket.OPEN) {
        try {
          client.send(payload);
        } catch {
          // Ignore broken pipe
        }
      }
    }
  });

  // Daily 03:30 Asia/Shanghai automatic hot backup scheduler
  let lastAutoBackupDay = '';
  const backupTimer = setInterval(() => {
    try {
      const now = new Date();
      const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Shanghai',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).formatToParts(now);
      const getPart = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
      const dayKey = `${getPart('year')}-${getPart('month')}-${getPart('day')}`;
      const hh = Number(getPart('hour'));
      const mm = Number(getPart('minute'));
      if (hh === 3 && mm >= 30 && mm <= 35 && lastAutoBackupDay !== dayKey) {
        lastAutoBackupDay = dayKey;
        store.createBackupSnapshot();
      }
    } catch {
      // Ignore scheduler error
    }
  }, 60 * 1000);
  backupTimer.unref?.();

  const attachWebSocketUpgrade: ServerContext['attachWebSocketUpgrade'] = (server) => {
    server.on('upgrade', (req, socket, head) => {
      const urlPath = (req.url || '').split('?')[0];
      if (urlPath === '/ws' || urlPath === '/api/ws') {
        wss.handleUpgrade(req, socket, head, (ws) => {
          wss.emit('connection', ws, req);
        });
      } else {
        socket.destroy();
      }
    });
  };

  return {
    store,
    aiRouter,
    domain,
    cert,
    webDistDir,
    audioWeeksDir,
    knowledge,
    wss,
    attachWebSocketUpgrade,
    closeAll: () => {
      clearInterval(heartbeat);
      clearInterval(backupTimer);
      offSync();
      for (const c of wsClients) {
        try {
          c.close();
        } catch {
          // Ignore
        }
      }
      wss.close();
      aiRouter.close();
      store.close();
    },
  };
}

export async function buildFastifyApp(
  ctx: ServerContext,
  fastifyOptions: Record<string, unknown> = {}
): Promise<FastifyInstance> {
  const app = Fastify({
    logger: false,
    bodyLimit: 32 * 1024 * 1024, // 32MB to support high-res B-ultrasound & lab sheet images
    ...fastifyOptions,
  } as FastifyServerOptions);

  app.addHook('onRequest', async (req, reply) => {
    const urlPath = (req.url || '').split('?')[0] || '';
    if (req.method === 'OPTIONS' && urlPath.startsWith('/caldav')) {
      return reply
        .header('DAV', '1, 2, calendar-access')
        .header('Allow', 'OPTIONS, PROPFIND, REPORT, GET, HEAD')
        .header('Access-Control-Allow-Origin', req.headers.origin || '*')
        .header('Access-Control-Allow-Methods', 'OPTIONS, PROPFIND, REPORT, GET, HEAD')
        .header(
          'Access-Control-Allow-Headers',
          'Authorization, Content-Type, Depth, If-Match, If-None-Match'
        )
        .code(200)
        .send();
    }
  });

  await app.register(fastifyCors, {
    origin: true,
    strictPreflight: false,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'PROPFIND', 'REPORT'],
    credentials: true,
  });

  // Register RFC 4791 CalDAV server (/caldav/calendars/family/prenatal/)
  registerPrenatalCalDavRoutes(app, {
    getProfile: () => ctx.store.getProfile(),
    getMilestones: () => ctx.store.listMilestones(),
    getCurrentSeq: () => ctx.store.getCurrentSeq(),
  });

  // ==========================================================================
  // 1. Health, Cert Onboarding, Bootstrap & Real-Time Sync
  // ==========================================================================

  app.get('/api/health', async () => {
    return {
      ok: true,
      service: 'mombench-lan-server',
      version: '2.2.0',
      serverTime: new Date().toISOString(),
      seq: ctx.store.getCurrentSeq(),
      lanIp: ctx.cert.lanIp,
      httpsPort: ctx.cert.httpsPort,
      httpPort: ctx.cert.httpPort,
    };
  });

  app.get('/api/bootstrap', async (): Promise<BootstrapResponse> => {
    await sharedLocalOcr.waitUntilReady(1200);
    const profile = ctx.store.getProfile();
    const activeDirectives = ctx.store.listDirectives(true);
    const currentGestation = ctx.store.computeCurrentGestation(ctx.knowledge.weekGuides);
    const todaySummary = ctx.store.getTodaySummary(currentGestation.weeks);
    const partnerWishes = ctx.store.listWishes();
    const modelStatus = ctx.aiRouter.getStatusSummary();

    return {
      serverTime: new Date().toISOString(),
      seq: ctx.store.getCurrentSeq(),
      profile,
      activeDirectives,
      currentGestation,
      todaySummary,
      partnerWishes,
      modelStatus,
    };
  });

  app.get('/api/cert/info', async () => {
    return buildCertInfo(ctx.cert);
  });

  app.get('/api/cert/ios.mobileconfig', async (_req, reply) => {
    const xml = generateIosMobileconfigXml(ctx.cert);
    return reply
      .header('Content-Type', 'application/x-apple-aspen-config; charset=utf-8')
      .header('Content-Disposition', 'attachment; filename="MomBench-Home-CA.mobileconfig"')
      .header('Cache-Control', 'no-store')
      .send(xml);
  });

  app.get('/api/cert/ca.crt', async (_req, reply) => {
    return reply
      .header('Content-Type', 'application/x-x509-ca-cert')
      .header('Content-Disposition', 'attachment; filename="MomBench-Home-Root-CA.crt"')
      .send(ctx.cert.caCertPem);
  });

  app.get('/api/sync', async (req) => {
    const query = (req.query || {}) as { since?: string };
    const since = Math.max(0, Number(query.since ?? 0) || 0);
    const events = ctx.store.getSyncEventsSince(since);
    return {
      seq: ctx.store.getCurrentSeq(),
      events,
    };
  });

  // ==========================================================================
  // 2. Pregnancy Profile & Individual Medical Directives Ledger
  // ==========================================================================

  app.get('/api/profile', async () => {
    return ctx.store.getProfile();
  });

  app.put('/api/profile', async (req) => {
    const body = (req.body || {}) as UpdateProfilePayload;
    return ctx.store.updateProfile(body);
  });

  app.get('/api/directives', async (req) => {
    const query = (req.query || {}) as { activeOnly?: string };
    return ctx.store.listDirectives(query.activeOnly === '1' || query.activeOnly === 'true');
  });

  app.post('/api/directives', async (req, reply) => {
    const body = (req.body || {}) as CreateDirectivePayload;
    if (!body.title || !body.title.trim()) {
      return reply.code(400).send({ error: '医嘱或过敏源标题不能为空' });
    }
    return ctx.store.createDirective({
      category: body.category || 'doctor_order',
      title: body.title,
      detailNote: body.detailNote,
      sourceMilestoneId: body.sourceMilestoneId,
      isActive: body.isActive,
    });
  });

  app.patch('/api/directives/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const body = (req.body || {}) as UpdateDirectivePayload;
    const updated = ctx.store.updateDirective(id, body);
    if (!updated) {
      return reply.code(404).send({ error: '未找到对应医嘱记录' });
    }
    return updated;
  });

  // ==========================================================================
  // 3. Scientific Diet, Food Safety Dictionary, Label Scanner, Meals & Wishes
  // ==========================================================================

  app.get('/api/foods/dictionary', async () => {
    return ctx.store.getFoodDictionaryResponse();
  });

  app.get('/api/foods/search', async (req) => {
    const q = (req.query || {}) as {
      q?: string;
      category?: string;
      level?: string;
      limit?: string;
    };
    const items = ctx.store.searchFoods({
      q: q.q,
      category: q.category,
      level: q.level,
      limit: q.limit ? Number(q.limit) : 60,
    });
    return {
      query: q.q ?? '',
      total: items.length,
      items,
      results: items,
    };
  });

  // ==========================================================================
  // 3.5 Offline Medication & Skincare Dictionary + 40-Week Audio Stories
  // ==========================================================================

  app.get('/api/meds/dictionary', async () => {
    return ctx.store.getMedSkincareDictionaryResponse();
  });

  app.get('/api/meds/search', async (req) => {
    const q = (req.query || {}) as {
      q?: string;
      kind?: string;
      category?: string;
      level?: string;
      limit?: string;
    };
    const items = ctx.store.searchMedSkincare({
      q: q.q,
      kind: q.kind,
      category: q.category,
      level: q.level,
      limit: q.limit ? Number(q.limit) : 120,
    });
    return {
      query: q.q ?? '',
      total: items.length,
      items,
      results: items,
    };
  });

  const AUDIO_LANG_SUBDIRS: Record<string, string> = {
    en: 'en',
    'zh-HK': 'zh-HK',
  };

  app.get('/api/audio/weeks/manifest', async (req, reply) => {
    const query = (req.query || {}) as { lang?: string };
    const langKey = typeof query.lang === 'string' && query.lang in AUDIO_LANG_SUBDIRS ? query.lang : 'zh-CN';
    const subdir = AUDIO_LANG_SUBDIRS[langKey];
    const localizedPath = subdir ? path.join(ctx.audioWeeksDir, subdir, 'manifest.json') : null;
    const defaultPath = path.join(ctx.audioWeeksDir, 'manifest.json');
    const manifestPath = localizedPath && existsSync(localizedPath) ? localizedPath : defaultPath;
    if (!existsSync(manifestPath)) {
      return reply.header('Cache-Control', 'no-cache').send({ lang: langKey, total: 0, items: [] });
    }
    try {
      const parsed = JSON.parse(readFileSync(manifestPath, 'utf8')) as unknown;
      const items: WeekAudioManifestItem[] = Array.isArray(parsed)
        ? (parsed as WeekAudioManifestItem[])
        : Array.isArray((parsed as { items?: unknown }).items)
          ? ((parsed as { items: WeekAudioManifestItem[] }).items)
          : [];
      return reply
        .header('Cache-Control', 'public, max-age=3600')
        .send({ lang: manifestPath === localizedPath ? langKey : 'zh-CN', total: items.length, items });
    } catch {
      return reply.code(500).send({ error: 'Audio manifest unreadable' });
    }
  });

  const WEEK_AUDIO_FILENAME_RE = /^week-(0[1-9]|[1-3]\d|40)\.mp3$/;

  const serveWeekAudioFile = async (
    req: Parameters<Parameters<typeof app.route>[0]['handler']>[0],
    reply: Parameters<Parameters<typeof app.route>[0]['handler']>[1],
    subdir: string | null,
    filename: string
  ) => {
    const rawUrl = req.url || '';
    if (rawUrl.includes('..') || /%2e/i.test(rawUrl) || /%2f/i.test(rawUrl) || /%5c/i.test(rawUrl)) {
      return reply.code(400).send({ error: 'Invalid audio path' });
    }
    if (!filename || !WEEK_AUDIO_FILENAME_RE.test(filename)) {
      return reply.code(400).send({ error: 'Invalid audio filename' });
    }
    const baseDir = subdir ? path.resolve(ctx.audioWeeksDir, subdir) : path.resolve(ctx.audioWeeksDir);
    const filePath = path.resolve(baseDir, filename);
    if (!filePath.startsWith(baseDir + path.sep)) {
      return reply.code(400).send({ error: 'Invalid audio path' });
    }
    if (!existsSync(filePath)) {
      return reply.code(404).send({ error: 'Audio file not found' });
    }

    const stat = statSync(filePath);
    const fileSize = stat.size;
    const rangeHeader = req.headers.range;
    const etag = `"${stat.size}-${Math.trunc(stat.mtimeMs)}"`;

    if (req.method === 'HEAD') {
      return reply
        .header('Content-Type', 'audio/mpeg')
        .header('Accept-Ranges', 'bytes')
        .header('Cache-Control', 'public, max-age=31536000, immutable')
        .header('ETag', etag)
        .header('Content-Length', String(fileSize))
        .code(200)
        .send();
    }

    if (rangeHeader) {
      const match = /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader.trim());
      if (!match || (!match[1] && !match[2])) {
        return reply
          .code(416)
          .header('Accept-Ranges', 'bytes')
          .header('Content-Range', `bytes */${fileSize}`)
          .send({ error: 'Invalid Range header' });
      }

      let start: number;
      let end: number;
      if (match[1] === '') {
        const suffixLen = Number(match[2]);
        if (!Number.isFinite(suffixLen) || suffixLen <= 0) {
          return reply
            .code(416)
            .header('Accept-Ranges', 'bytes')
            .header('Content-Range', `bytes */${fileSize}`)
            .send({ error: 'Invalid suffix Range' });
        }
        start = Math.max(0, fileSize - suffixLen);
        end = fileSize - 1;
      } else {
        start = Number(match[1]);
        end = match[2] === '' ? fileSize - 1 : Math.min(fileSize - 1, Number(match[2]));
      }

      if (
        !Number.isFinite(start) ||
        !Number.isFinite(end) ||
        start < 0 ||
        start >= fileSize ||
        end < start
      ) {
        return reply
          .code(416)
          .header('Accept-Ranges', 'bytes')
          .header('Content-Range', `bytes */${fileSize}`)
          .send({ error: 'Range Not Satisfiable' });
      }

      const chunkSize = end - start + 1;
      return reply
        .code(206)
        .header('Content-Type', 'audio/mpeg')
        .header('Accept-Ranges', 'bytes')
        .header('Cache-Control', 'public, max-age=31536000, immutable')
        .header('ETag', etag)
        .header('Content-Range', `bytes ${start}-${end}/${fileSize}`)
        .header('Content-Length', String(chunkSize))
        .send(createReadStream(filePath, { start, end }));
    }

    return reply
      .code(200)
      .header('Content-Type', 'audio/mpeg')
      .header('Accept-Ranges', 'bytes')
      .header('Cache-Control', 'public, max-age=31536000, immutable')
      .header('ETag', etag)
      .header('Content-Length', String(fileSize))
      .send(createReadStream(filePath));
  };

  app.route({
    method: ['GET', 'HEAD'],
    url: '/audio/weeks/:filename',
    handler: async (req, reply) => {
      const { filename } = req.params as { filename: string };
      return serveWeekAudioFile(req, reply, null, filename);
    },
  });

  app.route({
    method: ['GET', 'HEAD'],
    url: '/audio/weeks/:lang/:filename',
    handler: async (req, reply) => {
      const { lang, filename } = req.params as { lang: string; filename: string };
      const subdir = AUDIO_LANG_SUBDIRS[lang];
      if (!subdir) {
        return reply.code(400).send({ error: 'Unsupported audio language' });
      }
      return serveWeekAudioFile(req, reply, subdir, filename);
    },
  });

  app.post('/api/diet/scan', async (req, reply) => {
    const body = (req.body || {}) as DietScanRequest;
    if (!body.imageBase64 && !body.textQuery && !body.productOrShopName) {
      return reply.code(400).send({ error: '请提供配料表照片或文字说明' });
    }
    return ctx.domain.scanDietItem({
      scanType: body.scanType || 'package_label',
      imageBase64: body.imageBase64,
      textQuery: body.textQuery,
      productOrShopName: body.productOrShopName,
      clientUuid: body.clientUuid || `scan-${Date.now()}`,
      locale: body.locale,
    });
  });

  app.get('/api/diet/meals', async (req) => {
    const query = (req.query || {}) as { date?: string };
    return ctx.store.listMealLogsByDate(query.date);
  });

  app.post('/api/diet/meals', async (req) => {
    const body = (req.body || {}) as CreateMealLogRequest;
    return ctx.domain.logMealWithNourishment({
      clientUuid: body.clientUuid || `meal-${Date.now()}`,
      eatenAt: body.eatenAt,
      mealSlot: body.mealSlot || 'breakfast',
      rawInputText: body.rawInputText,
      imageBase64: body.imageBase64,
      postMeal1hGlucose: body.postMeal1hGlucose,
      postMeal2hGlucose: body.postMeal2hGlucose,
    });
  });

  app.post('/api/diet/recipes/generate', async (req) => {
    const body = (req.body || {}) as GenerateRecipesRequest;
    return ctx.domain.generateRecipes({
      cravingMood: body.cravingMood || '酸甜开胃防反胃',
      pantryItems: body.pantryItems,
      locale: body.locale,
    });
  });

  app.get('/api/wishes', async () => {
    return ctx.store.listWishes();
  });

  app.post('/api/wishes', async (req, reply) => {
    const body = (req.body || {}) as CreatePartnerWishRequest;
    if (!body.dishName || !body.dishName.trim()) {
      return reply.code(400).send({ error: '菜品名称不能为空' });
    }
    return ctx.store.createWish(body);
  });

  app.patch('/api/wishes/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const body = (req.body || {}) as UpdatePartnerWishRequest;
    const updated = ctx.store.updateWish(id, body);
    if (!updated) {
      return reply.code(404).send({ error: '心愿单不存在' });
    }
    return updated;
  });

  // ==========================================================================
  // 4. Deterministic Red-Flag Guardrails, Unified Inbox, Companion & Emergency
  // ==========================================================================

  app.post('/api/guardrails/check', async (req) => {
    const body = (req.body || {}) as GuardrailCheckRequest;
    const currentGestation = ctx.store.computeCurrentGestation(ctx.knowledge.weekGuides);
    return evaluateObstetricRedFlags({
      text: body.text,
      gestationWeek: body.gestationWeek ?? currentGestation.weeks,
      vitals: body.vitals,
    });
  });

  app.post('/api/inbox/ingest', async (req) => {
    const body = (req.body || {}) as InboxIngestRequest;
    return ctx.domain.ingestUnifiedInbox({
      clientUuid: body.clientUuid || `inbox-${Date.now()}`,
      text: body.text,
      imageBase64: body.imageBase64,
      url: body.url,
      locale: body.locale,
    });
  });

  app.get('/api/companion/history', async (req) => {
    const query = (req.query || {}) as { topicId?: string };
    return ctx.store.listCompanionMessages(query.topicId || 'default', 40);
  });

  app.post('/api/companion/chat', async (req, reply) => {
    const body = (req.body || {}) as CompanionChatRequest;
    if (!body.message || !body.message.trim()) {
      return reply.code(400).send({ error: '消息内容不能为空' });
    }
    return ctx.domain.chatWithCompanion(body);
  });

  app.post('/api/companion/chat/stream', async (req, reply) => {
    const body = (req.body || {}) as CompanionChatRequest;
    if (!body.message || !body.message.trim()) {
      return reply.code(400).send({ error: '消息内容不能为空' });
    }

    reply
      .header('Content-Type', 'text/event-stream; charset=utf-8')
      .header('Cache-Control', 'no-cache, no-transform')
      .header('Connection', 'keep-alive')
      .header('X-Accel-Buffering', 'no');

    async function* buildSseStream(): AsyncGenerator<string, void, unknown> {
      for await (const frame of ctx.domain.streamCompanionChat(body)) {
        yield `event: ${frame.event}\ndata: ${JSON.stringify(frame.data)}\n\n`;
      }
    }

    return reply.send(Readable.from(buildSseStream()));
  });

  app.post('/api/emergency/notify-partner', async (req) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const alertPayload = {
      triggered: true,
      severity: body.severity ?? 'urgent_er',
      title: body.title ?? '准妈妈发来紧急求助，请立即联系！',
      summaryMd: body.summaryMd ?? body.message ?? '',
      immediateActions: Array.isArray(body.immediateActions)
        ? body.immediateActions
        : ['请立即拨打老婆电话确认位置与身体状况', '拿起主卧床头柜证件袋陪同前往医院急诊'],
      notifyPartnerSuggested: false,
      notifiedAt: new Date().toISOString(),
    };
    const event = ctx.store.emitSync(
      'emergency_alert',
      `emerg-${Date.now()}`,
      'alert',
      alertPayload
    );
    return {
      ok: true,
      notifiedAt: alertPayload.notifiedAt,
      event,
    };
  });

  // ==========================================================================
  // 5. 40-Week Prenatal PLM, Lab Reports, Vitals, Kicks & Contractions
  // ==========================================================================

  app.get('/api/prenatal/milestones', async () => {
    return ctx.store.listMilestones();
  });

  app.patch('/api/prenatal/milestones/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const body = (req.body || {}) as UpdateMilestonePayload;
    const updated = ctx.store.updateMilestone(id, body);
    if (!updated) {
      return reply.code(404).send({ error: '未找到对应产检节点' });
    }
    return updated;
  });

  app.get('/api/prenatal/reports', async () => {
    return ctx.store.listLabReports();
  });

  app.post('/api/prenatal/reports/analyze', async (req) => {
    const body = (req.body || {}) as AnalyzeLabReportRequest;
    const report = await ctx.domain.analyzePrenatalReport(body);
    // Automatically trigger a background consistent snapshot after archiving an important lab/B-ultrasound report
    queueMicrotask(() => {
      try {
        ctx.store.createBackupSnapshot();
      } catch {
        // Ignore background backup failure
      }
    });
    return report;
  });

  app.get('/api/vitals', async () => {
    const gestation = ctx.store.computeCurrentGestation(ctx.knowledge.weekGuides);
    return ctx.store.listVitals(gestation.weeks, 60);
  });

  app.post('/api/vitals', async (req): Promise<RecordVitalResponse> => {
    const body = (req.body || {}) as RecordVitalRequest;
    const gestation = ctx.store.computeCurrentGestation(ctx.knowledge.weekGuides);
    const vital = ctx.store.recordVital(body, gestation.weeks);

    const redFlag = evaluateObstetricRedFlags({
      text: body.symptomsMoodNote ?? '',
      gestationWeek: gestation.weeks,
      vitals: {
        bpSystolic: vital.bpSystolic,
        bpDiastolic: vital.bpDiastolic,
        bodyTempC: vital.bodyTempC,
      },
    });

    const hasIron = vital.supplementsTaken.includes('iron');
    const hasCalcium = vital.supplementsTaken.includes('calcium');
    const supplementSpacingTip =
      hasIron && hasCalcium
        ? '贴心提示：铁剂与钙片（或纯牛奶）在肠道会竞争吸收通道，建议间隔 2 小时以上分开服用吸收更好哦～'
        : null;

    return {
      vital,
      weightGainGuidance: vital.weightGainGuidance,
      supplementSpacingTip,
      redFlagAlert: redFlag.triggered ? redFlag : undefined,
    };
  });

  app.get('/api/kicks', async () => {
    return ctx.store.listKickSessions(40);
  });

  app.post('/api/kicks', async (req) => {
    const body = (req.body || {}) as SaveFetalKickRequest;
    return ctx.store.saveKickSession({
      clientUuid: body.clientUuid || `kick-${Date.now()}`,
      startedAt: body.startedAt || new Date().toISOString(),
      endedAt: body.endedAt,
      rawTapTimestamps: Array.isArray(body.rawTapTimestamps) ? body.rawTapTimestamps : [],
      durationMinutes: body.durationMinutes,
    });
  });

  app.get('/api/contractions', async () => {
    return ctx.store.listContractions(50);
  });

  app.post('/api/contractions', async (req): Promise<SaveContractionResponse> => {
    const body = (req.body || {}) as SaveContractionRequest;
    const gestation = ctx.store.computeCurrentGestation(ctx.knowledge.weekGuides);
    const saved = ctx.store.saveContraction(
      {
        clientUuid: body.clientUuid || `ctx-${Date.now()}`,
        startedAt: body.startedAt || new Date(Date.now() - 60000).toISOString(),
        endedAt: body.endedAt || new Date().toISOString(),
        painLevel: body.painLevel,
      },
      gestation.weeks
    );

    const redFlagAlert = saved.contraction.alertTriggered
      ? {
          triggered: true,
          code: saved.fiveOneOneReached ? 'LABOR_5_1_1_REACHED' : 'PRETERM_CONTRACTION_ALERT',
          category: 'preterm_or_severe_pain' as const,
          severity: 'urgent_er' as const,
          title: saved.fiveOneOneReached
            ? '宫缩已达临产「5-1-1」规律标准 · 请拿上待产包前往医院'
            : '未足月出现规律宫缩预警 · 请尽快联系产科急诊',
          summaryMd: saved.hospitalActionAdvice ?? undefined,
          immediateActions: [
            '带上主卧床头柜的【证件资料袋】与玄关【待产包】出发前往建档医院产科急诊',
            '路上保持侧卧放松呼吸，记录是否伴随见红或破水（若破水请立即平躺垫高臀部）',
          ],
          notifyPartnerSuggested: true,
        }
      : undefined;

    return {
      contraction: saved.contraction,
      fiveOneOneReached: saved.fiveOneOneReached,
      hospitalActionAdvice: saved.hospitalActionAdvice,
      redFlagAlert,
    };
  });

  // ==========================================================================
  // 6. Evidence Knowledge Base, 3-Bag Hospital Checklist, AI Models & Backups
  // ==========================================================================

  app.get('/api/knowledge', async () => {
    return ctx.store.listArticles();
  });

  app.post('/api/knowledge/clip', async (req, reply) => {
    const body = (req.body || {}) as ClipKnowledgeRequest;
    if (!body.url && !body.rawText && !body.title) {
      return reply.code(400).send({ error: '请提供链接或需要核验的正文内容' });
    }
    return ctx.domain.clipKnowledgeArticle(body);
  });

  app.get('/api/hospital-bag', async () => {
    return ctx.store.listHospitalBagItems();
  });

  app.post('/api/hospital-bag', async (req, reply) => {
    const body = (req.body || {}) as Partial<HospitalBagItem>;
    if (!body.itemName || !body.itemName.trim()) {
      return reply.code(400).send({ error: '物品名称不能为空' });
    }
    return ctx.store.createHospitalBagItem({
      bagGroup: body.bagGroup || 'mom_bag',
      itemName: body.itemName,
      quantitySpec: body.quantitySpec || '1件',
      recommendedByWeek: body.recommendedByWeek ?? 34,
      storageLocationNote: body.storageLocationNote,
      whyNeededNote: body.whyNeededNote,
      isPacked: body.isPacked ?? false,
    });
  });

  app.patch('/api/hospital-bag/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const body = (req.body || {}) as UpdateHospitalBagItemPayload;
    const updated = ctx.store.updateHospitalBagItem(id, body);
    if (!updated) {
      return reply.code(404).send({ error: '未找到对应待产包条目' });
    }
    return updated;
  });

  app.get('/api/settings/models', async () => {
    await sharedLocalOcr.waitUntilReady(1200);
    return ctx.aiRouter.getPublicConfig();
  });

  app.put('/api/settings/models', async (req) => {
    const body = (req.body || {}) as UpdateModelRouterRequest;
    const updated = ctx.aiRouter.updateConfig(body);
    ctx.store.emitSync('model_config', 'models', 'update', {
      updatedAt: updated.updatedAt,
      fallbackConnected: updated.fallbackConnected,
    });
    return updated;
  });

  app.post('/api/settings/models/test', async (req) => {
    const body = (req.body || {}) as ModelSlotTestRequest;
    return ctx.aiRouter.testSlot({
      slot: body.slot || 'clinical_rigor',
      overrideConfig: body.overrideConfig,
    });
  });

  app.get('/api/backups', async () => {
    return ctx.store.listBackups();
  });

  app.post('/api/backups/create', async () => {
    return ctx.store.createBackupSnapshot();
  });

  app.get('/api/keepsake/export', async () => {
    const profile = ctx.store.getProfile();
    const gestation = ctx.store.computeCurrentGestation(ctx.knowledge.weekGuides);
    return {
      generatedAt: new Date().toISOString(),
      profile,
      gestation,
      milestones: ctx.store.listMilestones(),
      reports: ctx.store.listLabReports(),
      wishes: ctx.store.listWishes(),
      kicks: ctx.store.listKickSessions(20),
    };
  });

  // ==========================================================================
  // 7. Local Uploaded Media & Same-Origin PWA Static Hosting (SPA Fallback)
  // ==========================================================================

  await app.register(fastifyStatic, {
    root: ctx.store.uploadsDir,
    prefix: '/uploads/',
    decorateReply: false,
    maxAge: '7d',
  });

  if (existsSync(ctx.webDistDir)) {
    await app.register(fastifyStatic, {
      root: ctx.webDistDir,
      prefix: '/',
      wildcard: false,
      cacheControl: false,
      setHeaders: (res, filePath) => {
        const base = path.basename(filePath);
        if (
          base === 'sw.js' ||
          base === 'manifest.webmanifest' ||
          base === 'asset-manifest.json' ||
          base === 'index.html'
        ) {
          res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        } else if (filePath.includes(`${path.sep}assets${path.sep}`)) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        } else {
          res.setHeader('Cache-Control', 'public, max-age=3600');
        }
      },
    });

    app.setNotFoundHandler(async (req, reply) => {
      const urlPath = req.url.split('?')[0] || '/';
      if (
        req.method === 'GET' &&
        !urlPath.startsWith('/api/') &&
        !urlPath.startsWith('/caldav') &&
        !urlPath.startsWith('/uploads/') &&
        !urlPath.startsWith('/audio/') &&
        !urlPath.startsWith('/ws')
      ) {
        const indexHtmlPath = path.join(ctx.webDistDir, 'index.html');
        if (existsSync(indexHtmlPath)) {
          return reply
            .header('Cache-Control', 'no-cache, no-store, must-revalidate')
            .type('text/html; charset=utf-8')
            .send(readFileSync(indexHtmlPath, 'utf8'));
        }
      }
      return reply.code(404).send({ error: `Route ${req.method} ${urlPath} not found` });
    });
  }

  return app;
}
