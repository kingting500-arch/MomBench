import { createHash } from 'node:crypto';
import type { FastifyInstance } from 'fastify';
import type { PregnancyProfile, PrenatalMilestone } from '@mombench/shared-contract';

function xmlEscape(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function icsEscape(input: string): string {
  return input
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

function addDaysIso(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y || 2026, (m || 1) - 1, d || 1));
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
}

function resolveMilestoneDate(milestone: PrenatalMilestone, profile: PregnancyProfile): string {
  if (milestone.scheduledDate && /^\d{4}-\d{2}-\d{2}$/.test(milestone.scheduledDate)) {
    return milestone.scheduledDate;
  }
  const baseLmp = profile.lmpDate || addDaysIso(profile.eddDate, -280);
  return addDaysIso(baseLmp, milestone.gestationalWeekMin * 7);
}

function formatUtcStamp(date = new Date()): string {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

export function buildMilestoneVEventBlocks(
  milestone: PrenatalMilestone,
  profile: PregnancyProfile
): string[] {
  if (milestone.status === 'skipped') return [];
  const dateIso = resolveMilestoneDate(milestone, profile);
  const ymd = dateIso.replace(/-/g, '');
  const dtStamp = formatUtcStamp();
  const hospital = profile.hospitalName || '建档医院产科门诊';
  const fastingPrefix = milestone.requiresFasting ? '【需空腹】' : '';
  const summary = `${fastingPrefix}产检：${milestone.title}（孕${milestone.gestationalWeekMin}–${milestone.gestationalWeekMax}周）`;
  const descriptionLines = [
    milestone.purposeSummary ? `检查目的：${milestone.purposeSummary}` : '',
    milestone.requiresFasting ? '⚠️ 空腹要求：检查前一晚 22:00 后禁食禁甜水，当日早晨空腹抽血' : '无需空腹，可清淡早餐后前往',
    `检前准备：\n${milestone.prepChecklistMd}`,
    milestone.doctorSummaryMd ? `医生备注：${milestone.doctorSummaryMd}` : '',
  ]
    .filter(Boolean)
    .join('\n\n');

  const alarms: string[] = [];
  if (milestone.requiresFasting) {
    // Checkup starts at 08:30 -> -11 hours fires at 21:30 the previous night!
    alarms.push(
      [
        'BEGIN:VALARM',
        'ACTION:DISPLAY',
        'TRIGGER:-PT11H',
        `DESCRIPTION:${icsEscape(`【21:30 空腹提醒】明早「${milestone.title}」需空腹抽血，22:00 后请停止进食与饮甜水！`)}`,
        'END:VALARM',
      ].join('\r\n')
    );
  }
  alarms.push(
    [
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      'TRIGGER:-PT90M',
      `DESCRIPTION:${icsEscape(`今日产检提醒：${milestone.title}（请带好身份证、医保卡与产检档案袋）`)}`,
      'END:VALARM',
    ].join('\r\n')
  );

  const mainEvent = [
    'BEGIN:VEVENT',
    `UID:${milestone.caldavUid || `mombench-${milestone.id}@mom.local`}`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART;TZID=Asia/Shanghai:${ymd}T083000`,
    `DTEND;TZID=Asia/Shanghai:${ymd}T110000`,
    `SUMMARY:${icsEscape(summary)}`,
    `LOCATION:${icsEscape(hospital)}`,
    `DESCRIPTION:${icsEscape(descriptionLines)}`,
    'STATUS:CONFIRMED',
    ...alarms,
    'END:VEVENT',
  ].join('\r\n');

  const blocks = [mainEvent];

  if (milestone.requiresFasting) {
    const prevNightYmd = addDaysIso(dateIso, -1).replace(/-/g, '');
    const fastingEvent = [
      'BEGIN:VEVENT',
      `UID:${milestone.caldavUid || `mombench-${milestone.id}`}-fasting@mom.local`,
      `DTSTAMP:${dtStamp}`,
      `DTSTART;TZID=Asia/Shanghai:${prevNightYmd}T213000`,
      `DTEND;TZID=Asia/Shanghai:${prevNightYmd}T220000`,
      `SUMMARY:${icsEscape(`🌙 21:30 禁食提醒：明早产检需空腹（${milestone.title}）`)}`,
      `DESCRIPTION:${icsEscape('今晚 22:00 后请勿进食、勿喝牛奶果汁甜饮（渴了可少量抿几口白开水），明早抽完空腹血后准爸爸记得第一时间递上温热早餐和小点心！')}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      'TRIGGER:PT0S',
      `DESCRIPTION:${icsEscape(`明早「${milestone.title}」需空腹，22:00 后开始禁食啦`)}`,
      'END:VALARM',
      'END:VEVENT',
    ].join('\r\n');
    blocks.push(fastingEvent);
  }

  return blocks;
}

export function wrapVCalendar(veventBlocks: string[], calendarName = '安孕工作台 · 产检与陪护日历'): string {
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//MomBench//Prenatal Companion Calendar v1.1//ZH',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${icsEscape(calendarName)}`,
    'X-WR-TIMEZONE:Asia/Shanghai',
    'BEGIN:VTIMEZONE',
    'TZID:Asia/Shanghai',
    'BEGIN:STANDARD',
    'TZOFFSETFROM:+0800',
    'TZOFFSETTO:+0800',
    'TZNAME:CST',
    'DTSTART:19700101T000000',
    'END:STANDARD',
    'END:VTIMEZONE',
    ...veventBlocks,
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}

function computeEtag(content: string): string {
  return `"${createHash('sha1').update(content).digest('hex').slice(0, 20)}"`;
}

function propResponseXml(href: string, propInnerXml: string): string {
  return `<d:response><d:href>${xmlEscape(href)}</d:href><d:propstat><d:prop>${propInnerXml}</d:prop><d:status>HTTP/1.1 200 OK</d:status></d:propstat></d:response>`;
}

function multistatusXml(responsesXml: string): string {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<d:multistatus xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav" xmlns:cs="http://calendarserver.org/ns/" xmlns:ic="http://apple.com/ns/ical/">${responsesXml}</d:multistatus>`;
}

export interface CalDavDataProvider {
  getProfile: () => PregnancyProfile;
  getMilestones: () => PrenatalMilestone[];
  getCurrentSeq: () => number;
}

export function registerPrenatalCalDavRoutes(
  app: FastifyInstance,
  provider: CalDavDataProvider
): void {
  try {
    app.addHttpMethod('PROPFIND', { hasBody: true });
  } catch {
    // Already registered
  }
  try {
    app.addHttpMethod('REPORT', { hasBody: true });
  } catch {
    // Already registered
  }

  app.addContentTypeParser(
    ['application/xml', 'text/xml', 'text/calendar'],
    { parseAs: 'string' },
    (_req, body, done) => done(null, body)
  );

  const calRoot = '/caldav/';
  const principalHref = '/caldav/principals/family/';
  const homeHref = '/caldav/calendars/family/';
  const prenatalHref = '/caldav/calendars/family/prenatal/';

  app.get('/.well-known/caldav', async (_req, reply) => {
    return reply.redirect(calRoot, 301);
  });

  const handleCalDav = async (req: any, reply: any) => {
    reply
      .header('DAV', '1, 2, calendar-access')
      .header('Allow', 'OPTIONS, PROPFIND, REPORT, GET, HEAD');

    if (req.method === 'OPTIONS') {
      return reply.code(200).send();
    }

    const rawPath = decodeURIComponent(String(req.url || '').split('?')[0] || calRoot);
    const normalizedPath = rawPath.endsWith('.ics')
      ? rawPath
      : rawPath.endsWith('/')
        ? rawPath
        : `${rawPath}/`;

    const profile = provider.getProfile();
    const milestones = provider.getMilestones().filter((m) => m.status !== 'skipped');
    const ctag = `mombench-seq-${provider.getCurrentSeq()}`;

    // Build per-milestone .ics map
    const resourceMap = new Map<string, { milestone: PrenatalMilestone; ics: string; etag: string }>();
    const allBlocks: string[] = [];
    for (const m of milestones) {
      const blocks = buildMilestoneVEventBlocks(m, profile);
      if (blocks.length === 0) continue;
      allBlocks.push(...blocks);
      const singleIcs = wrapVCalendar(blocks);
      const href = `${prenatalHref}${m.id}.ics`;
      resourceMap.set(href, {
        milestone: m,
        ics: singleIcs,
        etag: computeEtag(singleIcs),
      });
    }

    const fullFeedIcs = wrapVCalendar(
      allBlocks,
      `安孕工作台 · ${profile.momNickname}产检与空腹提醒日历`
    );
    const fullFeedEtag = computeEtag(fullFeedIcs);

    // 1. Direct .ics feed or individual event GET/HEAD
    if (req.method === 'GET' || req.method === 'HEAD') {
      if (
        rawPath === `${prenatalHref}prenatal.ics` ||
        rawPath === '/caldav/prenatal.ics' ||
        normalizedPath === prenatalHref
      ) {
        reply
          .header('ETag', fullFeedEtag)
          .header('Content-Disposition', 'inline; filename="mombench-prenatal.ics"')
          .type('text/calendar; charset=utf-8');
        return req.method === 'HEAD' ? reply.code(200).send() : reply.code(200).send(fullFeedIcs);
      }
      const item = resourceMap.get(rawPath);
      if (item) {
        reply.header('ETag', item.etag).type('text/calendar; charset=utf-8');
        return req.method === 'HEAD' ? reply.code(200).send() : reply.code(200).send(item.ics);
      }
      return reply.code(404).send({ error: 'Calendar resource not found' });
    }

    // 2. RFC 4791 PROPFIND discovery & listing
    if (req.method === 'PROPFIND') {
      const depth = String(req.headers.depth ?? '1');
      let responses = '';

      if (normalizedPath === calRoot || normalizedPath === principalHref) {
        responses += propResponseXml(
          normalizedPath,
          [
            `<d:displayname>MomBench 家庭日历根服务</d:displayname>`,
            `<d:resourcetype><d:collection/>${normalizedPath === principalHref ? '<d:principal/>' : ''}</d:resourcetype>`,
            `<d:current-user-principal><d:href>${principalHref}</d:href></d:current-user-principal>`,
            `<c:calendar-home-set><d:href>${homeHref}</d:href></c:calendar-home-set>`,
          ].join('')
        );
      } else if (normalizedPath === homeHref) {
        responses += propResponseXml(
          homeHref,
          `<d:displayname>家庭日历集</d:displayname><d:resourcetype><d:collection/></d:resourcetype>`
        );
        if (depth !== '0') {
          responses += propResponseXml(
            prenatalHref,
            [
              `<d:displayname>安孕工作台 · 产检与空腹提醒</d:displayname>`,
              `<ic:calendar-color>#4E876CFF</ic:calendar-color>`,
              `<d:resourcetype><d:collection/><c:calendar/></d:resourcetype>`,
              `<cs:getctag>${xmlEscape(ctag)}</cs:getctag>`,
              `<c:supported-calendar-component-set><c:comp name="VEVENT"/></c:supported-calendar-component-set>`,
            ].join('')
          );
        }
      } else if (normalizedPath === prenatalHref) {
        responses += propResponseXml(
          prenatalHref,
          [
            `<d:displayname>安孕工作台 · 产检与空腹提醒</d:displayname>`,
            `<ic:calendar-color>#4E876CFF</ic:calendar-color>`,
            `<c:calendar-description>自动同步 40 周产检里程碑与前一晚 21:30 空腹禁食闹钟</c:calendar-description>`,
            `<d:resourcetype><d:collection/><c:calendar/></d:resourcetype>`,
            `<cs:getctag>${xmlEscape(ctag)}</cs:getctag>`,
            `<c:supported-calendar-component-set><c:comp name="VEVENT"/></c:supported-calendar-component-set>`,
          ].join('')
        );
        if (depth !== '0') {
          for (const [href, item] of resourceMap.entries()) {
            responses += propResponseXml(
              href,
              `<d:getetag>${xmlEscape(item.etag)}</d:getetag><d:getcontenttype>text/calendar; charset=utf-8; component=VEVENT</d:getcontenttype><d:resourcetype/>`
            );
          }
        }
      } else if (resourceMap.has(rawPath)) {
        const item = resourceMap.get(rawPath)!;
        responses += propResponseXml(
          rawPath,
          `<d:getetag>${xmlEscape(item.etag)}</d:getetag><d:getcontenttype>text/calendar; charset=utf-8; component=VEVENT</d:getcontenttype><d:resourcetype/>`
        );
      } else {
        return reply.code(404).send();
      }

      return reply.code(207).type('application/xml; charset=utf-8').send(multistatusXml(responses));
    }

    // 3. RFC 4791 REPORT (calendar-query / calendar-multiget)
    if (req.method === 'REPORT') {
      const bodyStr = String(req.body ?? '');
      const requestedHrefs = [...bodyStr.matchAll(/<(?:\w+:)?href[^>]*>(.*?)<\/(?:\w+:)?href>/gs)].map(
        (m) => decodeURIComponent(m[1]!.trim())
      );

      let entries = [...resourceMap.entries()];
      if (bodyStr.includes('calendar-multiget') && requestedHrefs.length > 0) {
        const hrefSet = new Set(requestedHrefs);
        entries = entries.filter(([href]) => hrefSet.has(href));
      }

      const responses = entries
        .map(([href, item]) =>
          propResponseXml(
            href,
            `<d:getetag>${xmlEscape(item.etag)}</d:getetag><c:calendar-data>${xmlEscape(item.ics)}</c:calendar-data>`
          )
        )
        .join('');

      return reply.code(207).type('application/xml; charset=utf-8').send(multistatusXml(responses));
    }

    return reply.code(405).send();
  };

  app.route({
    method: ['OPTIONS', 'PROPFIND', 'REPORT', 'GET', 'HEAD'],
    url: '/caldav',
    handler: handleCalDav,
  });
  app.route({
    method: ['OPTIONS', 'PROPFIND', 'REPORT', 'GET', 'HEAD'],
    url: '/caldav/*',
    handler: handleCalDav,
  });
}
