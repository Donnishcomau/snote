/**
 * #1019: test/helpers/pinned-tls.ts produces a fresh 127.0.0.1 certificate per case and a fetch
 * that trusts only that certificate, with certificate verification enabled and no env switch.
 */
import { X509Certificate } from 'node:crypto';
import { createServer } from 'node:https';
import type { Server } from 'node:https';
import type { AddressInfo } from 'node:net';
import { describe, expect, it } from 'vitest';

import { installPinnedFetch, makePinnedCert, pinnedFetch } from '../helpers/pinned-tls';
import type { PinnedCert } from '../helpers/pinned-tls';

interface StandIn {
  url: string;
  bodies: string[];
  close: () => void;
}

function startStandIn(id: PinnedCert): Promise<StandIn> {
  const bodies: string[] = [];
  const server: Server = createServer({ key: id.key, cert: id.cert }, (req, res) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    req.on('end', () => {
      bodies.push(Buffer.concat(chunks).toString('utf8'));
      res.writeHead(201, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ id: 'p1' }));
    });
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      resolve({
        url: `https://127.0.0.1:${(server.address() as AddressInfo).port}/posts`,
        bodies,
        close: () => {
          server.closeAllConnections();
          server.close();
        },
      });
    });
  });
}

const POST_INIT = {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: '{"n":1}',
  redirect: 'error',
} as const;

describe('#1019 pinned TLS for https stand-ins', () => {
  it('1: WHEN makePinnedCert runs twice THEN each certificate subjectAltName is IP Address:127.0.0.1 and the two certificates differ', () => {
    const a = makePinnedCert();
    const b = makePinnedCert();
    expect(new X509Certificate(a.cert).subjectAltName).toBe('IP Address:127.0.0.1');
    expect(new X509Certificate(b.cert).subjectAltName).toBe('IP Address:127.0.0.1');
    expect(a.cert.equals(b.cert)).toBe(false);
  });

  it('2: WHEN pinnedFetch trusts the stand-in certificate and POSTs {"n":1} THEN the reply is 201 with its JSON and the stand-in received that body', async () => {
    const certA = makePinnedCert();
    const standIn = await startStandIn(certA);
    try {
      const res = await pinnedFetch(certA.cert)(standIn.url, POST_INIT);
      expect([res.status, await res.json(), standIn.bodies]).toEqual([201, { id: 'p1' }, ['{"n":1}']]);
    } finally {
      standIn.close();
    }
  });

  it('3: WHEN pinnedFetch trusts another fresh certificate THEN the POST rejects with TypeError `fetch failed` and cause DEPTH_ZERO_SELF_SIGNED_CERT, and the stand-in received nothing', async () => {
    const standIn = await startStandIn(makePinnedCert());
    try {
      const certB = makePinnedCert();
      const err = await pinnedFetch(certB.cert)(standIn.url, POST_INIT).then(() => undefined, (e: unknown) => e);
      expect(err).toBeInstanceOf(TypeError);
      expect(err).toMatchObject({ message: 'fetch failed', cause: { code: 'DEPTH_ZERO_SELF_SIGNED_CERT' } });
      expect(standIn.bodies).toEqual([]);
    } finally {
      standIn.close();
    }
  });

  it('4: WHEN installPinnedFetch is active and then undone THEN global fetch is replaced only in between, the original fetch refuses the stand-in, and the TLS env variable stays unset', async () => {
    const certA = makePinnedCert();
    const standIn = await startStandIn(certA);
    const originalFetch = globalThis.fetch;
    const tlsEnv = (): string | undefined => process.env['NODE_TLS_REJECT' + '_UNAUTHORIZED'];
    try {
      const undo = installPinnedFetch(certA.cert);
      try {
        expect(globalThis.fetch).not.toBe(originalFetch);
        expect(tlsEnv()).toBeUndefined();
        expect((await globalThis.fetch(standIn.url, POST_INIT)).status).toBe(201);
      } finally {
        undo();
      }
      expect(globalThis.fetch).toBe(originalFetch);
      await expect(globalThis.fetch(standIn.url, POST_INIT)).rejects.toThrow('fetch failed');
      expect([standIn.bodies.length, tlsEnv()]).toEqual([1, undefined]);
    } finally {
      standIn.close();
    }
  });

  it('5: WHEN pinnedFetch receives an http URL THEN it rejects with `pinned fetch: https only`', async () => {
    const certA = makePinnedCert();
    await expect(pinnedFetch(certA.cert)('http://127.0.0.1:9/', POST_INIT)).rejects.toThrow('pinned fetch: https only');
  });
});
