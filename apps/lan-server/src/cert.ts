import { existsSync, mkdirSync, readFileSync, writeFileSync, chmodSync } from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import dgram from 'node:dgram';
import forge from 'node-forge';
import type { CertInfoResponse } from '@mombench/shared-contract';

export interface CertBundle {
  caCertPem: string;
  caCertDerBase64: string;
  serverCertPem: string;
  serverKeyPem: string;
  lanIp: string;
  mdnsHost: string;
  httpsPort: number;
  httpPort: number;
}

export function detectPrimaryLanIp(): string {
  if (process.env.MOMBENCH_LAN_IP) {
    return process.env.MOMBENCH_LAN_IP;
  }
  const interfaces = os.networkInterfaces();
  const candidates: string[] = [];
  for (const entries of Object.values(interfaces)) {
    if (!entries) continue;
    for (const entry of entries) {
      if (entry.family === 'IPv4' && !entry.internal) {
        candidates.push(entry.address);
      }
    }
  }
  const preferred =
    candidates.find((ip) => ip.startsWith('192.168.')) ??
    candidates.find((ip) => ip.startsWith('10.')) ??
    candidates.find((ip) => /^172\.(1[6-9]|2\d|3[01])\./.test(ip));
  return preferred ?? candidates[0] ?? '127.0.0.1';
}

function generateSerialHex(): string {
  const bytes = forge.random.getBytesSync(16);
  // Ensure positive serial integer (clear MSB)
  const firstByte = (bytes.charCodeAt(0) & 0x7f) | 0x01;
  return firstByte.toString(16).padStart(2, '0') + forge.util.bytesToHex(bytes.slice(1));
}

export function ensureLanCertificates(
  certDir: string,
  options: { httpsPort?: number; httpPort?: number; mdnsHost?: string } = {}
): CertBundle {
  mkdirSync(certDir, { recursive: true });
  const httpsPort = options.httpsPort ?? Number(process.env.MOMBENCH_HTTPS_PORT ?? 8445);
  const httpPort = options.httpPort ?? Number(process.env.MOMBENCH_HTTP_PORT ?? 8085);
  const mdnsHost = options.mdnsHost ?? 'mom.local';
  const lanIp = detectPrimaryLanIp();

  const caCertPath = path.join(certDir, 'mombench-root-ca.crt');
  const caKeyPath = path.join(certDir, 'mombench-root-ca.key');
  const serverCertPath = path.join(certDir, 'mombench-server.crt');
  const serverKeyPath = path.join(certDir, 'mombench-server.key');

  let caCert: forge.pki.Certificate;
  let caKey: forge.pki.rsa.PrivateKey;

  if (existsSync(caCertPath) && existsSync(caKeyPath)) {
    caCert = forge.pki.certificateFromPem(readFileSync(caCertPath, 'utf8'));
    caKey = forge.pki.privateKeyFromPem(readFileSync(caKeyPath, 'utf8'));
  } else {
    const caKeys = forge.pki.rsa.generateKeyPair(2048);
    caKey = caKeys.privateKey;
    caCert = forge.pki.createCertificate();
    caCert.publicKey = caKeys.publicKey;
    caCert.serialNumber = generateSerialHex();
    const now = new Date();
    caCert.validity.notBefore = new Date(now.getTime() - 24 * 3600 * 1000);
    // 10-year Home Private Root CA
    caCert.validity.notAfter = new Date(now.getTime() + 3650 * 24 * 3600 * 1000);

    const caAttrs: forge.pki.CertificateField[] = [
      { name: 'commonName', value: 'MomBench Home Root CA' },
      { name: 'organizationName', value: 'MomBench Private Family LAN' },
      { name: 'countryName', value: 'CN' },
    ];
    caCert.setSubject(caAttrs);
    caCert.setIssuer(caAttrs);
    caCert.setExtensions([
      { name: 'basicConstraints', cA: true, critical: true },
      {
        name: 'keyUsage',
        keyCertSign: true,
        cRLSign: true,
        digitalSignature: true,
        critical: true,
      },
      { name: 'subjectKeyIdentifier' },
    ]);
    caCert.sign(caKey, forge.md.sha256.create());

    writeFileSync(caCertPath, forge.pki.certificateToPem(caCert), 'utf8');
    writeFileSync(caKeyPath, forge.pki.privateKeyToPem(caKey), 'utf8');
    try {
      chmodSync(caKeyPath, 0o600);
    } catch {
      // Ignore chmod differences on Windows NTFS
    }
  }

  let serverCertPem: string;
  let serverKeyPem: string;

  if (existsSync(serverCertPath) && existsSync(serverKeyPath)) {
    serverCertPem = readFileSync(serverCertPath, 'utf8');
    serverKeyPem = readFileSync(serverKeyPath, 'utf8');
  } else {
    const serverKeys = forge.pki.rsa.generateKeyPair(2048);
    const serverCert = forge.pki.createCertificate();
    serverCert.publicKey = serverKeys.publicKey;
    serverCert.serialNumber = generateSerialHex();
    const now = new Date();
    serverCert.validity.notBefore = new Date(now.getTime() - 24 * 3600 * 1000);
    // Apple iOS Safari WebKit enforces <= 825 days on leaf server certificates
    serverCert.validity.notAfter = new Date(now.getTime() + 800 * 24 * 3600 * 1000);

    serverCert.setSubject([
      { name: 'commonName', value: lanIp },
      { name: 'organizationName', value: 'MomBench Home LAN Server' },
      { name: 'countryName', value: 'CN' },
    ]);
    serverCert.setIssuer(caCert.subject.attributes);

    const extraIps = (process.env.MOMBENCH_EXTRA_SAN_IPS ?? '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const ipSet = new Set(['127.0.0.1', lanIp, ...extraIps]);
    const altNames: Array<{ type: number; value?: string; ip?: string }> = [
      { type: 2, value: 'localhost' },
      { type: 2, value: mdnsHost },
    ];
    for (const ip of ipSet) {
      if (/^\d+\.\d+\.\d+\.\d+$/.test(ip)) {
        altNames.push({ type: 7, ip });
      }
    }

    serverCert.setExtensions([
      { name: 'basicConstraints', cA: false, critical: true },
      {
        name: 'keyUsage',
        digitalSignature: true,
        keyEncipherment: true,
        critical: true,
      },
      {
        name: 'extKeyUsage',
        serverAuth: true,
      },
      {
        name: 'subjectAltName',
        altNames,
      },
      { name: 'authorityKeyIdentifier', keyIdentifier: caCert.generateSubjectKeyIdentifier().getBytes() },
      { name: 'subjectKeyIdentifier' },
    ]);

    serverCert.sign(caKey, forge.md.sha256.create());
    serverCertPem = forge.pki.certificateToPem(serverCert);
    serverKeyPem = forge.pki.privateKeyToPem(serverKeys.privateKey);
    writeFileSync(serverCertPath, serverCertPem, 'utf8');
    writeFileSync(serverKeyPath, serverKeyPem, 'utf8');
    try {
      chmodSync(serverKeyPath, 0o600);
    } catch {
      // Ignore chmod differences on Windows NTFS
    }
  }

  const caAsn1 = forge.pki.certificateToAsn1(caCert);
  const caDerBytes = forge.asn1.toDer(caAsn1).getBytes();
  const caCertDerBase64 = forge.util.encode64(caDerBytes, 64);

  return {
    caCertPem: forge.pki.certificateToPem(caCert),
    caCertDerBase64,
    serverCertPem,
    serverKeyPem,
    lanIp,
    mdnsHost,
    httpsPort,
    httpPort,
  };
}

export function buildCertInfo(cert: CertBundle): CertInfoResponse {
  return {
    httpsUrl: `https://${cert.lanIp}:${cert.httpsPort}`,
    httpUrl: `http://${cert.lanIp}:${cert.httpPort}`,
    lanIp: cert.lanIp,
    mdnsHost: cert.mdnsHost,
    mobileconfigUrl: '/api/cert/ios.mobileconfig',
    caldavUrl: `https://${cert.lanIp}:${cert.httpsPort}/caldav/calendars/family/prenatal/`,
  };
}

export function generateIosMobileconfigXml(cert: CertBundle): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>PayloadContent</key>
  <array>
    <dict>
      <key>PayloadCertificateFileName</key>
      <string>MomBench-Home-Root-CA.cer</string>
      <key>PayloadContent</key>
      <data>
${cert.caCertDerBase64}
      </data>
      <key>PayloadDescription</key>
      <string>信任家庭局域网私有根证书以启用安孕工作台 iPhone 全屏离线缓存、相机直拍与原生日历同步</string>
      <key>PayloadDisplayName</key>
      <string>MomBench Home Root CA</string>
      <key>PayloadIdentifier</key>
      <string>local.mombench.home.rootca.cert</string>
      <key>PayloadType</key>
      <string>com.apple.security.root</string>
      <key>PayloadUUID</key>
      <string>8A6C2E40-5B19-4F92-9E3A-1D7B5F820101</string>
      <key>PayloadVersion</key>
      <integer>1</integer>
    </dict>
  </array>
  <key>PayloadDescription</key>
  <string>MomBench · 安孕工作台 家庭内网 HTTPS 根证书配置描述文件（安装后请前往：设置 → 通用 → 关于本机 → 证书信任设置，开启对 MomBench Home Root CA 的完全信任）</string>
  <key>PayloadDisplayName</key>
  <string>安孕工作台 · 家庭私有安全证书</string>
  <key>PayloadIdentifier</key>
  <string>local.mombench.home.profile</string>
  <key>PayloadOrganization</key>
  <string>MomBench Family LAN</string>
  <key>PayloadRemovalDisallowed</key>
  <false/>
  <key>PayloadType</key>
  <string>Configuration</string>
  <key>PayloadUUID</key>
  <string>8A6C2E40-5B19-4F92-9E3A-1D7B5F820100</string>
  <key>PayloadVersion</key>
  <integer>1</integer>
</dict>
</plist>
`;
}

/**
 * Lightweight zero-dependency mDNS (RFC 6762) responder for `mom.local` on 224.0.0.251:5353.
 * Fails silently if Avahi or OS mDNS already manages port 5353 without reuseAddr support.
 */
export function startMdnsAdvertiser(hostname: string, ip: string): (() => void) | null {
  if (!/^\d+\.\d+\.\d+\.\d+$/.test(ip) || ip === '127.0.0.1') {
    return null;
  }
  const cleanHost = hostname.toLowerCase().replace(/\.$/, '');
  const labels = cleanHost.split('.');
  const ipOctets = ip.split('.').map((n) => Number(n));

  try {
    const socket = dgram.createSocket({ type: 'udp4', reuseAddr: true });
    socket.on('error', () => {
      try {
        socket.close();
      } catch {
        // Ignore
      }
    });

    socket.on('message', (msg) => {
      try {
        if (msg.length < 12) return;
        const flags = msg.readUInt16BE(2);
        if ((flags & 0x8000) !== 0) return; // Ignore responses
        const qdCount = msg.readUInt16BE(4);
        if (qdCount === 0) return;

        let offset = 12;
        const qLabels: string[] = [];
        while (offset < msg.length) {
          const len = msg[offset]!;
          if (len === 0) {
            offset += 1;
            break;
          }
          if ((len & 0xc0) !== 0) return; // Compressed pointer not handled in simple query check
          offset += 1;
          qLabels.push(msg.subarray(offset, offset + len).toString('utf8').toLowerCase());
          offset += len;
        }
        if (offset + 4 > msg.length) return;
        const qType = msg.readUInt16BE(offset); // 1 = A, 255 = ANY
        if (qLabels.join('.') !== cleanHost || (qType !== 1 && qType !== 255)) {
          return;
        }

        const nameBufParts: Buffer[] = [];
        for (const label of labels) {
          const b = Buffer.from(label, 'utf8');
          nameBufParts.push(Buffer.from([b.length]), b);
        }
        nameBufParts.push(Buffer.from([0x00]));
        const encodedName = Buffer.concat(nameBufParts);

        const header = Buffer.alloc(12);
        header.writeUInt16BE(0, 0);
        header.writeUInt16BE(0x8400, 2); // Standard authoritative response
        header.writeUInt16BE(0, 4);
        header.writeUInt16BE(1, 6); // 1 answer

        const recordMeta = Buffer.alloc(10);
        recordMeta.writeUInt16BE(1, 0); // Type A
        recordMeta.writeUInt16BE(0x8001, 2); // Class IN + cache-flush
        recordMeta.writeUInt32BE(120, 4); // TTL 120s
        recordMeta.writeUInt16BE(4, 8); // RDLENGTH 4

        const rdata = Buffer.from(ipOctets);
        const packet = Buffer.concat([header, encodedName, recordMeta, rdata]);
        socket.send(packet, 5353, '224.0.0.251');
      } catch {
        // Ignore malformed packets
      }
    });

    socket.bind(5353, () => {
      try {
        socket.addMembership('224.0.0.251', ip);
        socket.setMulticastTTL(255);
      } catch {
        // Ignore interface membership failure
      }
    });

    return () => {
      try {
        socket.close();
      } catch {
        // Ignore
      }
    };
  } catch {
    return null;
  }
}
