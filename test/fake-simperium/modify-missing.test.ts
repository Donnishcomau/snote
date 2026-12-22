/**
 * Fake server: a modify (`o: 'M'`) with `sv > 0` for an id the bucket no
 * longer holds is a stale modify against a deleted object, not a new-object
 * creation. Applying a delta patch (such as a list diff `o: 'L'` on
 * `systemTags`) against `{}` throws an uncaught `TypeError` in the WebSocket
 * handler; instead the server must answer the sender with `error: 405` and
 * leave the bucket and other connected clients untouched.
 */
import { describe, it, expect } from 'vitest';
import WebSocket from 'ws';

import { FakeSimperiumServer } from './server';

const APP_ID = 'test-app';
const TOKEN = 'test-token';
const TEST_TIMEOUT = 10_000;

async function pollUntil(
  cond: () => boolean,
  timeoutMs: number,
  label: string
): Promise<void> {
  const start = Date.now();
  while (!cond()) {
    if (Date.now() - start > timeoutMs) {
      throw new Error(`timed out (${timeoutMs} ms) waiting for: ${label}`);
    }
    await new Promise((r) => setTimeout(r, 20));
  }
}

async function openChannel(
  url: string,
  channel: number,
  bucketName: string
): Promise<WebSocket> {
  const ws = new WebSocket(url);
  await new Promise<void>((resolve, reject) => {
    ws.on('open', resolve);
    ws.on('error', reject);
  });
  await new Promise<void>((resolve, reject) => {
    const timeout = setTimeout(
      () => reject(new Error(`timeout waiting for auth on channel ${channel}`)),
      3000
    );
    const handler = (data: WebSocket.RawData) => {
      if (data.toString().startsWith(`${channel}:auth:`)) {
        clearTimeout(timeout);
        ws.removeListener('message', handler);
        resolve();
      }
    };
    ws.on('message', handler);
    ws.send(
      `${channel}:init:${JSON.stringify({
        token: TOKEN,
        app_id: APP_ID,
        name: bucketName,
      })}`
    );
  });
  return ws;
}

async function rawFixture() {
  const server = new FakeSimperiumServer();
  const { url } = await server.start();
  server.seedBucket(APP_ID, 'note', [
    {
      id: 'noteX',
      data: {
        content: 'ZOMBIE-NOTE',
        creationDate: 1000,
        deleted: 0,
        modificationDate: 1000,
        systemTags: [],
        tags: [],
      },
      version: 1,
    },
  ]);

  const framesA: string[] = [];
  const framesB: string[] = [];
  const wsA = await openChannel(url, 0, 'note');
  wsA.on('message', (d: WebSocket.RawData) => framesA.push(d.toString()));
  const wsB = await openChannel(url, 0, 'note');
  wsB.on('message', (d: WebSocket.RawData) => framesB.push(d.toString()));

  return { server, wsA, wsB, framesA, framesB };
}

async function closeRaw(f: {
  server: FakeSimperiumServer;
  wsA: WebSocket;
  wsB: WebSocket;
}): Promise<void> {
  f.wsA.close();
  f.wsB.close();
  await new Promise((r) => setTimeout(r, 50));
  f.server.stop();
  await new Promise((r) => setTimeout(r, 25));
}

describe('fake server modify for a missing id', () => {
  it('1: WHEN a client sends o:"M" with sv:1 and a list-diff patch for a removed id THEN the sender gets error 405, no object is created, and a second client gets no frame', async () => {
    const f = await rawFixture();
    try {
      f.server.removeFromIndex(APP_ID, 'note', 'noteX');
      const ccid = 'ccid-stale-list-diff';
      f.wsA.send(
        `0:c:${JSON.stringify({
          o: 'M',
          id: 'noteX',
          ccid,
          sv: 1,
          v: {
            systemTags: { o: 'L', v: { '0': { o: '+', v: 'pinned' } } },
            modificationDate: { o: 'r', v: 2000 },
          },
        })}`
      );

      await pollUntil(
        () =>
          f.framesA.some(
            (fr) =>
              fr.startsWith('0:c:') &&
              fr.includes(`"ccid":"${ccid}"`) &&
              fr.includes('"error":405')
          ),
        2000,
        '405 error for stale modify on missing noteX'
      );

      expect(f.server.getObject(APP_ID, 'note', 'noteX')).toBeUndefined();
      // Round-trip a WebSocket ping/pong on client B so any in-flight broadcast would have arrived.
      await new Promise<void>((resolve, reject) => {
        f.wsB.once('pong', () => resolve());
        f.wsB.once('error', reject);
        f.wsB.ping();
      });
      expect(
        f.framesB.filter((fr) => fr.includes(':c:') && fr.includes('"id":"noteX"'))
      ).toEqual([]);
    } finally {
      await closeRaw(f);
    }
  }, TEST_TIMEOUT);

  it('2: WHEN a client follows up with a full-object resend (sv:1 and d) for the missing id THEN the sender still gets error 405 and no object is resurrected', async () => {
    const f = await rawFixture();
    try {
      f.server.removeFromIndex(APP_ID, 'note', 'noteX');
      const ccid = 'ccid-stale-full-resend';
      f.wsA.send(
        `0:c:${JSON.stringify({
          o: 'M',
          id: 'noteX',
          ccid,
          sv: 1,
          v: { systemTags: { o: 'L', v: { '0': { o: '+', v: 'pinned' } } } },
          d: { content: 'ZOMBIE-NOTE', systemTags: ['pinned'] },
        })}`
      );

      await pollUntil(
        () =>
          f.framesA.some(
            (fr) =>
              fr.startsWith('0:c:') &&
              fr.includes(`"ccid":"${ccid}"`) &&
              fr.includes('"error":405')
          ),
        2000,
        '405 error for stale full-object resend on missing noteX'
      );

      expect(f.server.getObject(APP_ID, 'note', 'noteX')).toBeUndefined();
    } finally {
      await closeRaw(f);
    }
  }, TEST_TIMEOUT);

  it('3: WHEN a client sends o:"M" with no sv for a new id THEN the server creates it at version 1 and broadcasts to both clients', async () => {
    const f = await rawFixture();
    try {
      const ccid = 'ccid-new-create';
      f.wsA.send(
        `0:c:${JSON.stringify({
          o: 'M',
          id: 'brandNew',
          ccid,
          v: { content: { o: '+', v: 'fresh' }, systemTags: { o: '+', v: [] } },
        })}`
      );

      await pollUntil(
        () =>
          f.framesB.some(
            (fr) =>
              fr.startsWith('0:c:') &&
              fr.includes('"id":"brandNew"') &&
              fr.includes('"ev":1')
          ),
        2000,
        'create broadcast for brandNew on client B'
      );

      const created = f.server.getObject(APP_ID, 'note', 'brandNew');
      expect(created?.version).toBe(1);
      expect(created?.data).toEqual({ content: 'fresh', systemTags: [] });
    } finally {
      await closeRaw(f);
    }
  }, TEST_TIMEOUT);

  it('4: WHEN a client sends o:"M" with no sv carrying both d and a differing v for a new id THEN the server stores d and broadcasts a patch that yields d on client B', async () => {
    const f = await rawFixture();
    try {
      const ccid = 'ccid-new-create-with-d';
      const fullData = {
        content: 'authoritative-d',
        creationDate: 1000,
        deleted: 0,
        modificationDate: 2000,
        systemTags: ['pinned'],
        tags: ['work'],
      };
      f.wsA.send(
        `0:c:${JSON.stringify({
          o: 'M',
          id: 'brandNewD',
          ccid,
          v: { content: { o: '+', v: 'stale-partial-v' } },
          d: fullData,
        })}`
      );

      await pollUntil(
        () =>
          f.framesB.some(
            (fr) =>
              fr.startsWith('0:c:') &&
              fr.includes('"id":"brandNewD"') &&
              fr.includes('"ev":1')
          ),
        2000,
        'create broadcast for brandNewD on client B'
      );

      const created = f.server.getObject(APP_ID, 'note', 'brandNewD');
      expect(created?.version).toBe(1);
      expect(created?.data).toEqual(fullData);

      const frame = f.framesB.find(
        (fr) => fr.startsWith('0:c:') && fr.includes('"id":"brandNewD"')
      )!;
      const changes = JSON.parse(frame.slice('0:c:'.length)) as Array<{
        id: string;
        v: Record<string, { o: string; v: unknown }>;
      }>;
      const change = changes.find((c) => c.id === 'brandNewD')!;
      const rebuilt = Object.fromEntries(
        Object.entries(change.v).map(([k, op]) => [k, op.v])
      );
      expect(rebuilt).toEqual(fullData);
    } finally {
      await closeRaw(f);
    }
  }, TEST_TIMEOUT);
});
