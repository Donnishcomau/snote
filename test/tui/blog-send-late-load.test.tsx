/**
 * The sent-record module loads off the start set. `b` and `y` decide from
 * the record once that load finishes. A failed load is an error notice.
 * Each case installs its own blog-status load before importing the app.
 */
import { execFileSync } from 'node:child_process';
import { createServer as createHttps } from 'node:https';
import type { Server } from 'node:http';
import { createServer } from 'node:net';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { AddressInfo } from 'node:net';
import React from 'react';
import { render } from 'ink-testing-library';
import { describe, expect, it, vi } from 'vitest';

import { makeStore } from '../../src/core/store';
import { FakeSimperiumServer } from '../fake-simperium/server';
import { waitForFrame, waitForInput } from '../helpers/ink-waits';
import type { EntityId } from '@vendor/types';

const gate: {
  promise: Promise<void>;
  release: () => void;
  fail: (error: Error) => void;
} = {
  promise: Promise.resolve(),
  release: () => {},
  fail: () => {},
};

function armGate(): void {
  let release: () => void = () => {};
  let fail: (error: Error) => void = () => {};
  gate.promise = new Promise((resolve, reject) => {
    release = () => resolve();
    fail = reject;
  });
  gate.release = release;
  gate.fail = fail;
}

const eid = (id: string): EntityId => id as unknown as EntityId;
const strip = (s: string | undefined): string => (s ?? '').replace(/\u001b\[[0-9;]*m/g, '');
const SEND = 'Send this note to your blog as a draft?';
const RESEND = 'Already sent as a draft. Send again as a new draft?';
const SENT = 'draft sent to your blog';
const FAILED = 'send to blog failed';
const N1 = 'Alpha public';
const N2 = 'Bravo private';
const CASE_BUDGET = 15_000;

function noteData(content: string, modificationDate: number): Record<string, unknown> {
  return { content, creationDate: 1_000, modificationDate, deleted: false, systemTags: [], tags: [] };
}

const SEEDED = [
  { id: 'n1', data: noteData(N1, 3_000), version: 1 },
  { id: 'n2', data: noteData(N2, 2_000), version: 1 },
];

interface Blog {
  origin: string;
  bodies: () => string[];
  close: () => void;
}

function startBlog(reply?: { status: number; json: unknown }): Promise<Blog> {
  const bodies: string[] = [];
  const certDir = mkdtempSync(join(tmpdir(), 'blog-late-cert-'));
  const keyPath = join(certDir, 'key.pem');
  const certPath = join(certDir, 'cert.pem');
  execFileSync('openssl', [
    'req', '-x509', '-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:prime256v1',
    '-keyout', keyPath, '-out', certPath, '-days', '1', '-nodes', '-subj', '/CN=127.0.0.1',
  ], { stdio: 'ignore' });
  const server: Server = createHttps({
    key: readFileSync(keyPath),
    cert: readFileSync(certPath),
  }, (req, res) => {
    const chunks: Buffer[] = [];
    req.on('data', (c: Buffer) => chunks.push(c));
    req.on('end', () => {
      bodies.push(Buffer.concat(chunks).toString('utf8'));
      const status = reply?.status ?? 201;
      const json = reply?.json ?? { id: 'p1', url: 'https://blog.example/write/p1' };
      res.writeHead(status, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(json));
    });
  });
  return new Promise((ok) => {
    server.listen(0, '127.0.0.1', () => {
      const port = (server.address() as AddressInfo).port;
      ok({
        origin: `https://127.0.0.1:${port}`,
        bodies: () => bodies,
        close: () => {
          server.closeAllConnections();
          server.close();
          rmSync(certDir, { recursive: true, force: true });
        },
      });
    });
  });
}

interface World {
  dir: string;
  stdin: { write: (data: string) => void };
  lastFrame: () => string | undefined;
  frames: string[];
  blog: Blog;
  sync: FakeSimperiumServer;
  store: ReturnType<typeof makeStore>;
}

async function loadApp(): Promise<typeof import('../../src/tui/App').App> {
  vi.resetModules();
  vi.doMock('../../src/core/blog-status', async () => {
    await gate.promise;
    return vi.importActual<typeof import('../../src/core/blog-status')>('../../src/core/blog-status');
  });
  return (await import('../../src/tui/App')).App;
}

async function withWorld(
  opts: { blogJson: boolean; record: boolean; reply?: { status: number; json: unknown } },
  run: (w: World) => Promise<void>,
): Promise<void> {
  armGate();
  const App = await loadApp();
  const sync = new FakeSimperiumServer();
  await sync.start();
  sync.seedBucket('test-app', 'note', SEEDED);
  const blog = await startBlog(opts.reply);
  const base = mkdtempSync(join(tmpdir(), 'blog-late-'));
  const dir = join(base, 'snote');
  mkdirSync(dir, { recursive: true });
  const prevData = process.env.XDG_DATA_HOME;
  const prevOrigin = process.env.SNOTE_BLOG_ORIGIN;
  const prevTls = process.env.NODE_TLS_REJECT_UNAUTHORIZED;
  process.env.XDG_DATA_HOME = base;
  process.env.SNOTE_BLOG_ORIGIN = blog.origin;
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
  if (opts.blogJson) {
    writeFileSync(join(dir, 'blog.json'), JSON.stringify({ origin: blog.origin, token: 'tok' }));
  }
  if (opts.record) {
    writeFileSync(join(dir, 'blog-sent.json'), JSON.stringify({
      n1: { postId: 'p0', url: 'https://blog.example/write/p0', sentAt: '2020-01-01T00:00:00.000Z' },
    }));
  }
  const store = makeStore({
    sync: {
      appId: 'test-app',
      token: 'test-token',
      username: 'test@example.com',
      clientOptions: { url: sync.url },
      noteEditDelayMs: 10,
    },
  });
  let unmount = (): void => {};
  let lastFrame: () => string | undefined = () => undefined;
  try {
    await vi.waitFor(() => {
      if (store.getState().data.notes.size < 2) throw new Error('notes not loaded');
    }, { timeout: 2500, interval: 10 });
    const r = render(<App store={store} width={100} height={24} />);
    unmount = () => r.unmount();
    lastFrame = r.lastFrame;
    await waitForInput(r.stdin);
    await waitForFrame(r.lastFrame, 'Preview: Alpha public');
    await run({ dir, stdin: r.stdin, lastFrame: r.lastFrame, frames: r.frames, blog, sync, store });
  } finally {
    // recordBlogSend runs before the sent notice; a failed send shows FAILED and writes nothing.
    // Wait for that notice while the frame can still update, then remove the dir once.
    try {
      await settleBlogSend(blog, lastFrame);
    } finally {
      unmount();
      store.stopSync?.();
      if (prevData === undefined) delete process.env.XDG_DATA_HOME;
      else process.env.XDG_DATA_HOME = prevData;
      if (prevOrigin === undefined) delete process.env.SNOTE_BLOG_ORIGIN;
      else process.env.SNOTE_BLOG_ORIGIN = prevOrigin;
      if (prevTls === undefined) delete process.env.NODE_TLS_REJECT_UNAUTHORIZED;
      else process.env.NODE_TLS_REJECT_UNAUTHORIZED = prevTls;
      blog.close();
      sync.stop();
      rmSync(base, { recursive: true, force: true });
      vi.doUnmock('../../src/core/blog-status');
      vi.resetModules();
    }
  }
}

async function settleBlogSend(blog: Blog, lastFrame: () => string | undefined): Promise<void> {
  if (blog.bodies().length === 0) return;
  await vi.waitFor(() => {
    const s = strip(lastFrame());
    if (!s.includes(SENT) && !s.includes(FAILED)) throw new Error('blog send not settled');
  });
}

async function openBlog(w: World): Promise<void> {
  w.stdin.write('\t');
  await waitForFrame(w.lastFrame, 'focus: preview');
  w.stdin.write('b');
}

function asked(frame: string): boolean {
  const s = strip(frame);
  return s.includes(SEND) || s.includes(RESEND);
}

describe('sent record decides send and resend after the module loads', () => {
  it('7: WHEN a note already has a sent record and b is pressed before the record module has loaded THEN, once it loads, the question shown is the resend one', async () => {
    await withWorld({ blogJson: true, record: true }, async (w) => {
      await openBlog(w);
      gate.release();
      const frame = await waitForFrame(w.lastFrame, (f) => asked(f));
      expect(strip(frame)).toContain(RESEND);
      expect(strip(frame)).not.toContain(SEND);
    });
  }, CASE_BUDGET);

  it('8: WHEN blog.json is absent, n1 already has a sent record, b opens the token prompt, a token is entered and y is pressed while the record module load is still pending THEN the fake blog server receives the send', async () => {
    await withWorld({ blogJson: false, record: true }, async (w) => {
      await openBlog(w);
      await waitForFrame(w.lastFrame, 'Blog token');
      w.stdin.write('tok\r');
      await waitForFrame(w.lastFrame, `${SEND} y/n`);
      w.stdin.write('y');
      gate.release();
      await waitForFrame(w.lastFrame, (f) => w.blog.bodies().length > 0 || strip(f).includes(SENT) || strip(f).includes(FAILED));
      expect(w.blog.bodies()).toHaveLength(1);
      expect(w.blog.bodies()[0]).toContain('Alpha public');
    });
  }, CASE_BUDGET);

  it('9: WHEN blog.json is absent, b and a token open the send question, then the record module fails to load and y is pressed THEN nothing is sent and the frame shows an error notice', async () => {
    const rejections: unknown[] = [];
    const onRejection = (reason: unknown): void => { rejections.push(reason); };
    process.on('unhandledRejection', onRejection);
    try {
      await withWorld({ blogJson: false, record: false }, async (w) => {
        await openBlog(w);
        await waitForFrame(w.lastFrame, 'Blog token');
        w.stdin.write('tok\r');
        await waitForFrame(w.lastFrame, `${SEND} y/n`);
        gate.fail(new Error('load failed /home/secret/blog-status.ts'));
        w.stdin.write('y');
        const frame = await waitForFrame(w.lastFrame, (f) => !strip(f).includes(`${SEND} y/n`));
        expect(w.blog.bodies()).toEqual([]);
        expect(strip(frame)).toContain(FAILED);
        expect(strip(frame)).not.toContain('/home/secret');
        expect(rejections).toEqual([]);
      });
    } finally {
      process.off('unhandledRejection', onRejection);
    }
  }, CASE_BUDGET);

  it('10: WHEN blog.json is absent, b and a token open the send question on n1, then y is pressed with a slow load, then n2 is selected and edited, then the load resolves THEN the draft carries n1 id and the content at y', async () => {
    await withWorld({ blogJson: false, record: false }, async (w) => {
      await openBlog(w);
      await waitForFrame(w.lastFrame, 'Blog token');
      w.stdin.write('tok\r');
      await waitForFrame(w.lastFrame, `${SEND} y/n`);
      const atY = w.store.getState().data.notes.get(eid('n1'))?.content;
      w.stdin.write('y');
      await waitForFrame(w.lastFrame, (f) => !strip(f).includes(`${SEND} y/n`));
      w.stdin.write('j');
      await waitForFrame(w.lastFrame, 'Preview: Bravo private');
      w.sync.serverChange('note', 'n2', noteData('Bravo private\nEDITED-AFTER-Y', 4_000));
      await waitForFrame(w.lastFrame, (f) => strip(f).includes('EDITED-AFTER-Y'));
      expect(w.blog.bodies()).toEqual([]);
      gate.release();
      await waitForFrame(w.lastFrame, (f) => w.blog.bodies().length === 1 && strip(f).includes(SENT));
      expect(w.blog.bodies()).toHaveLength(1);
      expect(w.blog.bodies()[0]).toContain('Alpha public');
      expect(w.blog.bodies()[0]).not.toContain('EDITED-AFTER-Y');
      expect(w.blog.bodies()[0]).not.toContain('Bravo private');
      const sent = JSON.parse(readFileSync(join(w.dir, 'blog-sent.json'), 'utf8')) as Record<string, unknown>;
      expect(Object.keys(sent)).toEqual(['n1']);
      expect(atY).toBe(N1);
    });
  }, CASE_BUDGET);

  it('11: WHEN b on n1 with a slow load, Escape, b on n2, then n1 load resolves THEN only n2 question shows, and y sends n2', async () => {
    await withWorld({ blogJson: true, record: true }, async (w) => {
      await openBlog(w);
      // The load gate is still held, so the question cannot be drawn. b is echoed while preview stays focused.
      await waitForFrame(w.lastFrame, 'focus: preview');
      expect(w.frames.some((f) => asked(f))).toBe(false);
      w.stdin.write('\x1b');
      await waitForFrame(w.lastFrame, (f) => !asked(f));
      w.stdin.write('j');
      await waitForFrame(w.lastFrame, 'Preview: Bravo private');
      expect(w.frames.some((f) => asked(f))).toBe(false);
      if (!strip(w.lastFrame()).includes('focus: preview')) {
        w.stdin.write('\t');
        await waitForFrame(w.lastFrame, 'focus: preview');
      }
      w.stdin.write('b');
      gate.release();
      const frame = await waitForFrame(w.lastFrame, (f) => asked(f));
      expect(strip(frame)).toContain(SEND);
      expect(strip(frame)).not.toContain(RESEND);
      w.stdin.write('y');
      await waitForFrame(w.lastFrame, (f) => w.blog.bodies().length === 1 && strip(f).includes(SENT));
      expect(w.blog.bodies()).toHaveLength(1);
      expect(w.blog.bodies()[0]).toContain('Bravo private');
      expect(w.blog.bodies()[0]).not.toContain('Alpha public');
      const sent = JSON.parse(readFileSync(join(w.dir, 'blog-sent.json'), 'utf8')) as Record<string, unknown>;
      expect(sent.n2).toBeTruthy();
      expect(Object.keys(sent)).toContain('n2');
    });
  }, CASE_BUDGET);

  it('12: WHEN the send question is open on n1 and y is pressed, and the blog-send import rejects with an error whose message names \'/home/secret\' THEN the frame shows `send to blog failed` and does not contain \'/home/secret\', and no unhandled rejection is reported', async () => {
    const rejections: unknown[] = [];
    const onRejection = (reason: unknown): void => { rejections.push(reason); };
    process.on('unhandledRejection', onRejection);
    // A factory that rejects is rewritten by vitest: the path sits on `error.cause` and the notice shows the wrapper. The dynamic import resolves to this module, then `sendNoteToBlog` rejects with the path, which is the rejection the `y` handler displays.
    vi.doMock('../../src/core/blog-send', async () => {
      const actual = await vi.importActual<typeof import('../../src/core/blog-send')>('../../src/core/blog-send');
      return {
        blogSendFailureNotice: actual.blogSendFailureNotice,
        sendNoteToBlog: () => Promise.reject(new Error("cannot load module '/home/secret'")),
      };
    });
    try {
      await withWorld({ blogJson: true, record: false }, async (w) => {
        await openBlog(w);
        gate.release();
        await waitForFrame(w.lastFrame, `${SEND} y/n`);
        w.stdin.write('y');
        const frame = await waitForFrame(w.lastFrame, (f) => {
          const s = strip(f);
          return s.includes(FAILED) || s.includes('/home/secret');
        });
        expect(strip(frame)).toContain(FAILED);
        expect(strip(frame)).not.toContain('/home/secret');
        expect(rejections).toEqual([]);
      });
    } finally {
      process.off('unhandledRejection', onRejection);
      vi.doUnmock('../../src/core/blog-send');
    }
  }, CASE_BUDGET);

  it('13: WHEN the fake blog server answers 422 {"error":"/home/secret"} THEN the frame shows `send to blog failed` and not \'/home/secret\'', async () => {
    await withWorld({ blogJson: true, record: false, reply: { status: 422, json: { error: '/home/secret' } } }, async (w) => {
      await openBlog(w);
      gate.release();
      await waitForFrame(w.lastFrame, `${SEND} y/n`);
      w.stdin.write('y');
      const frame = await waitForFrame(w.lastFrame, (f) => {
        const s = strip(f);
        return s.includes(FAILED) || s.includes('/home/secret');
      });
      expect(strip(frame)).toContain(FAILED);
      expect(strip(frame)).not.toContain('/home/secret');
    });
  }, CASE_BUDGET);

  it('14: WHEN the fake blog server answers 422 {"error":"could not reach /home/secret"} THEN the frame shows `send to blog failed` and not \'/home/secret\'', async () => {
    await withWorld({ blogJson: true, record: false, reply: { status: 422, json: { error: 'could not reach /home/secret' } } }, async (w) => {
      await openBlog(w);
      gate.release();
      await waitForFrame(w.lastFrame, `${SEND} y/n`);
      w.stdin.write('y');
      const frame = await waitForFrame(w.lastFrame, (f) => {
        const s = strip(f);
        return s.includes(FAILED) || s.includes('/home/secret');
      });
      expect(strip(frame)).toContain(FAILED);
      expect(strip(frame)).not.toContain('/home/secret');
    });
  }, CASE_BUDGET);

  it('15: WHEN the blog origin is unreachable THEN the frame shows `could not reach <the configured host>`', async () => {
    await withWorld({ blogJson: true, record: false }, async (w) => {
      await openBlog(w);
      gate.release();
      await waitForFrame(w.lastFrame, `${SEND} y/n`);
      const down = createServer();
      await new Promise<void>((resolve) => down.listen(0, '127.0.0.1', resolve));
      const { port } = down.address() as AddressInfo;
      await new Promise<void>((resolve, reject) => down.close((err) => (err ? reject(err) : resolve())));
      const origin = `https://127.0.0.1:${port}`;
      writeFileSync(join(w.dir, 'blog.json'), JSON.stringify({ origin, token: 'tok' }));
      const host = new URL(origin).host;
      w.stdin.write('y');
      const frame = await waitForFrame(w.lastFrame, (f) => {
        const s = strip(f);
        return s.includes(`could not reach ${host}`) || s.includes(FAILED);
      });
      expect(strip(frame)).toContain(`could not reach ${host}`);
    });
  }, CASE_BUDGET);

  it('17: WHEN y is pressed and blog-send rejects with undefined THEN the frame shows `send to blog failed` and no unhandled rejection is reported', async () => {
    const rejections: unknown[] = [];
    const onRejection = (reason: unknown): void => { rejections.push(reason); };
    process.on('unhandledRejection', onRejection);
    vi.doMock('../../src/core/blog-send', async () => {
      const actual = await vi.importActual<typeof import('../../src/core/blog-send')>('../../src/core/blog-send');
      return {
        blogSendFailureNotice: actual.blogSendFailureNotice,
        sendNoteToBlog: () => Promise.reject(undefined),
      };
    });
    try {
      await withWorld({ blogJson: true, record: false }, async (w) => {
        await openBlog(w);
        gate.release();
        await waitForFrame(w.lastFrame, `${SEND} y/n`);
        w.stdin.write('y');
        const frame = await waitForFrame(w.lastFrame, (f) => strip(f).includes(FAILED) || rejections.length > 0);
        expect(strip(frame)).toContain(FAILED);
        expect(rejections).toEqual([]);
      });
    } finally {
      process.off('unhandledRejection', onRejection);
      vi.doUnmock('../../src/core/blog-send');
    }
  }, CASE_BUDGET);

  it('18: WHEN blog.json exists and the blog-status load fails before b THEN the frame shows the failure notice, no question is drawn, and no unhandled rejection is reported', async () => {
    const rejections: unknown[] = [];
    const onRejection = (reason: unknown): void => { rejections.push(reason); };
    process.on('unhandledRejection', onRejection);
    try {
      await withWorld({ blogJson: true, record: false }, async (w) => {
        gate.fail(new Error('load failed /home/secret/blog-status.ts'));
        await openBlog(w);
        const frame = await waitForFrame(w.lastFrame, (f) => strip(f).includes(FAILED));
        expect(strip(frame)).toContain(FAILED);
        expect(asked(frame)).toBe(false);
        expect(w.frames.some((f) => asked(f))).toBe(false);
        expect(rejections).toEqual([]);
      });
    } finally {
      process.off('unhandledRejection', onRejection);
    }
  }, CASE_BUDGET);
});
