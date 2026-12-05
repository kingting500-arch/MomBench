import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DEFAULT_HOSPITAL_BAG_ITEMS,
  FOOD_SAFETY_DICTIONARY,
  GESTATION_WEEK_GUIDES,
  MED_SKINCARE_ITEMS,
  PUBMED_EVIDENCE_LIBRARY,
  STANDARD_PRENATAL_MILESTONES,
} from '@mombench/medical-knowledge';
import { buildFastifyApp, createServerContext, type KnowledgePack } from './app.ts';
import { ensureLanCertificates, startMdnsAdvertiser } from './cert.ts';

function resolveKnowledgePack(): KnowledgePack {
  return {
    foods: FOOD_SAFETY_DICTIONARY,
    meds: MED_SKINCARE_ITEMS,
    articles: PUBMED_EVIDENCE_LIBRARY,
    weekGuides: GESTATION_WEEK_GUIDES,
    milestones: STANDARD_PRENATAL_MILESTONES,
    hospitalBag: DEFAULT_HOSPITAL_BAG_ITEMS,
  };
}

function resolvePaths(): { dataDir: string; webDistDir: string; audioWeeksDir: string } {
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const dataDir = process.env.MOMBENCH_DATA_DIR
    ? path.resolve(process.env.MOMBENCH_DATA_DIR)
    : path.resolve(__dirname, '../../../data');

  const candidateWebDirs = [
    process.env.MOMBENCH_WEB_DIST ? path.resolve(process.env.MOMBENCH_WEB_DIST) : '',
    path.resolve(__dirname, '../web-dist'),
    path.resolve(__dirname, './web-dist'),
    path.resolve(__dirname, '../../ios-web/dist'),
    path.resolve(process.cwd(), 'web-dist'),
    path.resolve(process.cwd(), 'apps/ios-web/dist'),
  ].filter(Boolean);

  const webDistDir =
    candidateWebDirs.find((d) => existsSync(d)) ||
    candidateWebDirs[0] ||
    path.resolve(__dirname, '../../ios-web/dist');

  const candidateAudioDirs = [
    process.env.MOMBENCH_AUDIO_DIR ? path.resolve(process.env.MOMBENCH_AUDIO_DIR) : '',
    path.resolve(__dirname, './audio/weeks'),
    path.resolve(__dirname, '../audio/weeks'),
    path.resolve(process.cwd(), 'audio/weeks'),
    path.resolve(process.cwd(), 'apps/lan-server/audio/weeks'),
  ].filter(Boolean);

  const audioWeeksDir =
    candidateAudioDirs.find((d) => existsSync(d)) ||
    candidateAudioDirs[0] ||
    path.resolve(__dirname, '../audio/weeks');

  return { dataDir, webDistDir, audioWeeksDir };
}

async function main(): Promise<void> {
  const httpsPort = Number(process.env.MOMBENCH_HTTPS_PORT ?? 8445);
  const httpPort = Number(process.env.MOMBENCH_HTTP_PORT ?? 8085);
  const host = process.env.MOMBENCH_HOST ?? '0.0.0.0';
  const { dataDir, webDistDir, audioWeeksDir } = resolvePaths();

  const cert = ensureLanCertificates(path.join(dataDir, 'certs'), {
    httpsPort,
    httpPort,
    mdnsHost: 'mom.local',
  });

  const knowledge = resolveKnowledgePack();
  const ctx = createServerContext({
    dataDir,
    cert,
    webDistDir,
    audioWeeksDir,
    knowledge,
  });

  const httpsApp = await buildFastifyApp(ctx, {
    https: {
      key: cert.serverKeyPem,
      cert: cert.serverCertPem,
    },
  });
  const httpApp = await buildFastifyApp(ctx);

  ctx.attachWebSocketUpgrade(httpsApp.server);
  ctx.attachWebSocketUpgrade(httpApp.server);

  await httpsApp.listen({ host, port: httpsPort });
  await httpApp.listen({ host, port: httpPort });

  const stopMdns = startMdnsAdvertiser(cert.mdnsHost, cert.lanIp);

  console.log(
    JSON.stringify({
      status: 'listening',
      service: 'MomBench · 安孕工作台 LAN Server',
      httpsUrl: `https://${cert.lanIp}:${httpsPort}`,
      httpUrl: `http://${cert.lanIp}:${httpPort}`,
      mdnsUrl: `https://${cert.mdnsHost}:${httpsPort}`,
      caldavUrl: `https://${cert.lanIp}:${httpsPort}/caldav/calendars/family/prenatal/`,
      foodsLoaded: ctx.store.getFoodDictionaryResponse().totalCount,
      medsLoaded: ctx.store.getMedSkincareDictionaryResponse().total,
      articlesLoaded: ctx.store.listArticles().length,
      audioWeeksReady: existsSync(path.join(audioWeeksDir, 'manifest.json')),
      webDistReady: existsSync(webDistDir),
    })
  );

  let shuttingDown = false;
  const shutdown = async () => {
    if (shuttingDown) return;
    shuttingDown = true;
    stopMdns?.();
    await Promise.allSettled([httpsApp.close(), httpApp.close()]);
    ctx.closeAll();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => {
  console.error('MomBench LAN Server startup failed:', err instanceof Error ? err.message : err);
  process.exit(1);
});
