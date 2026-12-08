/**
 * `y` sends only the note `b` asked about. A removal, a trash,
 * or a moved selection sends nothing and shows the fixed notice. The upload
 * captures that note's content before the blog-send module loads.
 */
import { execFileSync } from 'node:child_process';
import { createServer as createHttp } from 'node:http';
import { createServer as createHttps } from 'node:https';
import type { Server } from 'node:http';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { AddressInfo } from 'node:net';
import React from 'react';
import { render } from 'ink-testing-library';
import { describe, expect, it, vi } from 'vitest';

import { loadBlogSend, recordBlogSend } from '../../src/core/blog-sent';
import { makeStore } from '../../src/core/store';
import { App } from '../../src/tui/App';
import { FakeSimperiumServer } from '../fake-simperium/server';
import { waitForFrame, waitForInput } from '../helpers/ink-waits';
import type { EntityId } from '@vendor/types';

const hold = vi.hoisted(() => ({
  gate: Promise.resolve() as Promise<void>,
  calls: [] as unknown[],
}));

vi.mock('../../src/core/blog-send', async () => {
  await hold.gate;
  const actual = await vi.importActual<typeof import('../../src/core/blog-send')>('../../src/core/blog-send');
  return {
    ...actual,
    sendNoteToBlog: (opts: Parameters<typeof actual.sendNoteToBlog>[0]) => {
      hold.calls.push(opts);
      return actual.sendNoteToBlog(opts);
    },
  };
});

const eid = (id: string): EntityId => id as unknown as EntityId;
const strip = (s: string | undefined): string => (s ?? '').replace(/\u001b\[[0-9;]*m/g, '');
const SEND = 'Send this note to your blog as a draft?';
const RESEND = 'Already sent as a draft. Send again as a new draft?';
const SENT = 'draft sent to your blog';
const NOT_SENT = 'not sent: that note is gone or no longer selected';
const N1 = 'Alpha public\nalpha body';
const N2 = 'Bravo private\nbravo secret';
const N3 = 'Charlie\ncharlie body';

interface ListProbe {
  atOpen: string;
  now: () => string;
}

/** M3 reads this probe. The product compares note ids and does not. */
function publishList(store: ReturnType<typeof makeStore>): void {
  const ids = (): string => [...store.getState().data.notes.keys()].sort().join(',');
  (globalThis as { __snote993NoteList?: ListProbe }).__snote993NoteList = { atOpen: ids(), now: ids };
}

function noteData(content: string, modificationDate: number, deleted = false): Record<string, unknown> {
  return { content, creationDate: 1_000, modificationDate, deleted, systemTags: [], tags: [] };
}

const SEEDED = [
  { id: 'n1', data: noteData(N1, 3_000), version: 1 },
  { id: 'n2', data: noteData(N2, 2_000), version: 1 },
  { id: 'n3', data: noteData(N3, 1_000), version: 1 },
];

interface Blog {
  origin: string;
  bodies: () => string[];
  close: () => void;
}

function startBlog(secure: boolean): Promise<Blog> {
  const bodies: string[] = [];
  const onReq = (req: import('node:http').IncomingMessage, res: import('node:http').ServerResponse): void => {
    const chunks: Buffer[] = [];
    req.on('data', (c: Buffer) => chunks.push(c));
    req.on('end', () => {
      bodies.push(Buffer.concat(chunks).toString('utf8'));
      res.writeHead(201, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ id: 'p1', url: 'https://blog.example/write/p1' }));
    });
  };
  let certDir: string | undefined;
  let server: Server;
  if (secure) {
    certDir = mkdtempSync(join(tmpdir(), 'blog-bound-cert-'));
    const keyPath = join(certDir, 'key.pem');
    const certPath = join(certDir, 'cert.pem');
    execFileSync('openssl', [
      'req', '-x509', '-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:prime256v1',
      '-keyout', keyPath, '-out', certPath, '-days', '1', '-nodes', '-subj', '/CN=127.0.0.1',
    ], { stdio: 'ignore' });
    server = createHttps({ key: readFileSync(keyPath), cert: readFileSync(certPath) }, onReq);
  } else {
    server = createHttp(onReq);
  }
  return new Promise((ok) => {
    server.listen(0, '127.0.0.1', () => {
      const port = (server.address() as AddressInfo).port;
      ok({
        origin: `${secure ? 'https' : 'http'}://127.0.0.1:${port}`,
        bodies: () => bodies,
        close: () => {
          server.closeAllConnections();
          server.close();
          if (certDir) rmSync(certDir, { recursive: true, force: true });
        },
      });
    });
  });
}

interface World {
  dir: string;
  store: ReturnType<typeof makeStore>;
  stdin: { write: (data: string) => void };
  lastFrame: () => string | undefined;
  blog: Blog;
  sync: FakeSimperiumServer;
}

async function withWorld(opts: { https?: boolean; blogJson?: boolean }, run: (w: World) => Promise<void>): Promise<void> {
  const sync = new FakeSimperiumServer();
  await sync.start();
  sync.seedBucket('test-app', 'note', SEEDED);
  const blog = await startBlog(opts.https === true);
  const base = mkdtempSync(join(tmpdir(), 'blog-bound-'));
  const dir = join(base, 'snote');
  mkdirSync(dir, { recursive: true });
  const prevData = process.env.XDG_DATA_HOME;
  const prevTls = process.env.NODE_TLS_REJECT_UNAUTHORIZED;
  process.env.XDG_DATA_HOME = base;
  if (opts.https) process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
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
  hold.calls.length = 0;
  try {
    if (opts.blogJson !== false) {
      writeFileSync(join(dir, 'blog.json'), JSON.stringify({ origin: blog.origin, token: 'tok' }));
    }
    await waitForNotes(store);
    const r = render(<App store={store} width={100} height={24} />);
    unmount = () => r.unmount();
    await waitForInput(r.stdin);
    await waitForFrame(r.lastFrame, 'Preview: Alpha public');
    await run({ dir, store, stdin: r.stdin, lastFrame: r.lastFrame, blog, sync });
  } finally {
    unmount();
    store.stopSync?.();
    if (prevData === undefined) delete process.env.XDG_DATA_HOME;
    else process.env.XDG_DATA_HOME = prevData;
    if (opts.https) {
      if (prevTls === undefined) delete process.env.NODE_TLS_REJECT_UNAUTHORIZED;
      else process.env.NODE_TLS_REJECT_UNAUTHORIZED = prevTls;
    }
    // A wrong send can still be in flight when the assertion returns. Wait until that
    // write lands, then remove the dir, so it cannot reappear for the temp-dir guard.
    try {
      await vi.waitFor(() => {
        if (hold.calls.length > blog.bodies().length) throw new Error('send started, request not in yet');
        if (blog.bodies().length > 0 && !existsSync(join(dir, 'blog-sent.json'))) throw new Error('blog-sent not written yet');
      }, { timeout: 2000, interval: 10 });
    } catch {
      // a send that failed writes no record
    }
    blog.close();
    sync.stop();
    rmSync(base, { recursive: true, force: true });
    delete (globalThis as { __snote993NoteList?: ListProbe }).__snote993NoteList;
  }
}

function waitForNotes(store: ReturnType<typeof makeStore>): Promise<void> {
  return vi.waitFor(() => {
    if (store.getState().data.notes.size < 3) throw new Error('notes not loaded');
  }, { timeout: 2500, interval: 10 });
}

async function ask(w: World, question: string): Promise<void> {
  w.stdin.write('\t');
  await waitForFrame(w.lastFrame, 'focus: preview');
  w.stdin.write('b');
  await waitForFrame(w.lastFrame, question);
  publishList(w.store);
}

function contentOf(store: ReturnType<typeof makeStore>, id: string): string | undefined {
  return store.getState().data.notes.get(eid(id))?.content;
}

/** A refused y shows the notice; the old code sends instead. Either outcome ends the wait, so the old code fails on expect, not on a timeout. */
function settled(w: World): (f: string) => boolean {
  return (f) => {
    const s = strip(f);
    return s.includes(NOT_SENT) || s.includes(SENT) || w.blog.bodies().length > 0;
  };
}

describe('y sends the note the question was asked about', () => {
  // First: the blog-send mock factory runs once, on the first import. This case
  // holds that load. Later cases reuse the module the release resolved.
  it('8: WHEN y is pressed while the blog-send module load is held, n1 is removed, and the load is released THEN the draft is Alpha public for n1 only', async () => {
    let release: () => void = () => {};
    hold.gate = new Promise<void>((resolve) => { release = resolve; });
    try {
      await withWorld({}, async (w) => {
        await ask(w, `${SEND} y/n`);
        w.stdin.write('y');
        await waitForFrame(w.lastFrame, (f) => !strip(f).includes(`${SEND} y/n`));
        expect(w.blog.bodies()).toEqual([]);
        w.sync.serverRemove('note', 'n1');
        await waitForFrame(w.lastFrame, (f) => strip(f).includes('Preview: Bravo private'));
        expect(w.blog.bodies()).toEqual([]);
        release();
        await waitForFrame(w.lastFrame, () => loadBlogSend(w.dir, 'n1') !== null && w.blog.bodies().length === 1);
        expect(w.blog.bodies()).toHaveLength(1);
        expect(w.blog.bodies()[0]).toContain('Alpha public');
        expect(w.blog.bodies()[0]).not.toContain('bravo secret');
        expect(loadBlogSend(w.dir, 'n1')).not.toBeNull();
        expect(loadBlogSend(w.dir, 'n2')).toBeNull();
        expect(loadBlogSend(w.dir, 'n3')).toBeNull();
      });
    } finally {
      release();
      hold.gate = Promise.resolve();
    }
  }, 15000);

  it('1: WHEN the send question is open on n1 and the server removes n1 and then y is pressed THEN the blog received 0 requests, the notice shows, and no blog-sent record exists', async () => {
    await withWorld({}, async (w) => {
      await ask(w, `${SEND} y/n`);
      w.sync.serverRemove('note', 'n1');
      await waitForFrame(w.lastFrame, (f) => strip(f).includes('Preview: Bravo private') && strip(f).includes(`${SEND} y/n`));
      w.stdin.write('y');
      const frame = await waitForFrame(w.lastFrame, settled(w));
      expect(hold.calls).toEqual([]);
      expect(w.blog.bodies()).toEqual([]);
      expect(strip(frame)).toContain(NOT_SENT);
      expect(strip(frame)).not.toContain(SEND);
      expect(loadBlogSend(w.dir, 'n1')).toBeNull();
      expect(loadBlogSend(w.dir, 'n2')).toBeNull();
    });
  }, 15000);

  it('2: WHEN the send question is open on n1 and n1 is trashed on another device and then y is pressed THEN the blog received 0 requests and the notice shows', async () => {
    await withWorld({}, async (w) => {
      await ask(w, `${SEND} y/n`);
      w.sync.serverChange('note', 'n1', noteData(N1, 3_000, true));
      await waitForFrame(w.lastFrame, (f) => strip(f).includes('Preview: Bravo private') && strip(f).includes(`${SEND} y/n`));
      w.stdin.write('y');
      const frame = await waitForFrame(w.lastFrame, settled(w));
      expect(hold.calls).toEqual([]);
      expect(w.blog.bodies()).toEqual([]);
      expect(strip(frame)).toContain(NOT_SENT);
    });
  }, 15000);

  it('3: WHEN the resend question is open on n1, the server removes n1 and y is pressed THEN nothing is sent and the blog-sent file is unchanged', async () => {
    await withWorld({}, async (w) => {
      recordBlogSend(w.dir, 'n1', { postId: 'p0', url: 'https://blog.example/write/p0', sentAt: '2026-01-01T00:00:00.000Z' });
      await ask(w, `${RESEND} y/n`);
      const before = readFileSync(join(w.dir, 'blog-sent.json'));
      w.sync.serverRemove('note', 'n1');
      await waitForFrame(w.lastFrame, (f) => strip(f).includes('Preview: Bravo private') && strip(f).includes(`${RESEND} y/n`));
      w.stdin.write('y');
      const frame = await waitForFrame(w.lastFrame, settled(w));
      expect(hold.calls).toEqual([]);
      expect(w.blog.bodies()).toEqual([]);
      expect(strip(frame)).toContain(NOT_SENT);
      expect(strip(frame)).not.toContain(RESEND);
      expect(readFileSync(join(w.dir, 'blog-sent.json')).equals(before)).toBe(true);
    });
  }, 15000);

  it('4: WHEN the send question is open on n1 and the server removes n3 and y is pressed THEN one draft of Alpha public is sent', async () => {
    await withWorld({}, async (w) => {
      await ask(w, `${SEND} y/n`);
      w.sync.serverRemove('note', 'n3');
      await waitForFrame(w.lastFrame, (f) => !w.store.getState().data.notes.has(eid('n3')) && strip(f).includes('Preview: Alpha public') && strip(f).includes(`${SEND} y/n`));
      w.stdin.write('y');
      const frame = await waitForFrame(w.lastFrame, (f) => {
        const s = strip(f);
        return (s.includes(SENT) && w.blog.bodies().length === 1) || s.includes(NOT_SENT);
      });
      expect(w.blog.bodies()).toHaveLength(1);
      expect(w.blog.bodies()[0]).toContain('Alpha public');
      expect(w.blog.bodies()[0]).not.toContain('bravo secret');
      expect(strip(frame)).toContain(SENT);
    });
  }, 15000);

  it('5: WHEN the send question is open on n1 and n1 is edited on another device and y is pressed THEN the draft contains the edit', async () => {
    await withWorld({}, async (w) => {
      await ask(w, `${SEND} y/n`);
      w.sync.serverChange('note', 'n1', noteData('Alpha public\nalpha edited', 3_000));
      await waitForFrame(w.lastFrame, (f) => contentOf(w.store, 'n1') === 'Alpha public\nalpha edited' && strip(f).includes('alpha edited') && strip(f).includes(`${SEND} y/n`));
      w.stdin.write('y');
      const frame = await waitForFrame(w.lastFrame, (f) => w.blog.bodies().length === 1 && strip(f).includes(SENT));
      expect(w.blog.bodies()).toHaveLength(1);
      expect(w.blog.bodies()[0]).toContain('alpha edited');
      expect(w.blog.bodies()[0]).not.toContain('bravo secret');
      expect(strip(frame)).toContain(SENT);
    });
  }, 15000);

  it('6: WHEN a refused send has shown and b then y are pressed on the note now selected THEN that note is sent once', async () => {
    await withWorld({}, async (w) => {
      await ask(w, `${SEND} y/n`);
      w.sync.serverRemove('note', 'n1');
      await waitForFrame(w.lastFrame, (f) => strip(f).includes('Preview: Bravo private') && strip(f).includes(`${SEND} y/n`));
      w.stdin.write('y');
      const refused = await waitForFrame(w.lastFrame, settled(w));
      expect(hold.calls).toEqual([]);
      expect(w.blog.bodies()).toEqual([]);
      expect(strip(refused)).toContain(NOT_SENT);
      expect(strip(refused)).not.toContain(SEND);
      w.stdin.write('b');
      await waitForFrame(w.lastFrame, `${SEND} y/n`);
      w.stdin.write('y');
      const sent = await waitForFrame(w.lastFrame, (f) => {
        const s = strip(f);
        return (s.includes(SENT) && w.blog.bodies().length === 1) || s.includes(NOT_SENT);
      });
      expect(w.blog.bodies()).toHaveLength(1);
      expect(w.blog.bodies()[0]).toContain('Bravo private');
      expect(strip(sent)).toContain(SENT);
    });
  }, 15000);

  it('7: WHEN there is no blog.json, b opens the token prompt on n1, the server removes n1, the token is submitted and y is pressed THEN the blog received 0 requests and the notice shows', async () => {
    await withWorld({ https: true, blogJson: false }, async (w) => {
      const prev = process.env.SNOTE_BLOG_ORIGIN;
      process.env.SNOTE_BLOG_ORIGIN = w.blog.origin;
      try {
        await ask(w, 'Blog token');
        w.sync.serverRemove('note', 'n1');
        await waitForFrame(w.lastFrame, (f) => strip(f).includes('Preview: Bravo private') && strip(f).includes('Blog token'));
        w.stdin.write('tok\r');
        await waitForFrame(w.lastFrame, `${SEND} y/n`);
        w.stdin.write('y');
        const frame = await waitForFrame(w.lastFrame, settled(w));
        expect(hold.calls).toEqual([]);
        expect(w.blog.bodies()).toEqual([]);
        expect(strip(frame)).toContain(NOT_SENT);
        expect(strip(frame)).not.toContain(SEND);
      } finally {
        if (prev === undefined) delete process.env.SNOTE_BLOG_ORIGIN;
        else process.env.SNOTE_BLOG_ORIGIN = prev;
      }
    });
  }, 15000);

  it('7b: WHEN there is no blog.json and the token is submitted with n1 still selected THEN y sends one draft whose body contains Alpha public', async () => {
    await withWorld({ https: true, blogJson: false }, async (w) => {
      const prev = process.env.SNOTE_BLOG_ORIGIN;
      process.env.SNOTE_BLOG_ORIGIN = w.blog.origin;
      try {
        await ask(w, 'Blog token');
        w.stdin.write('tok\r');
        await waitForFrame(w.lastFrame, `${SEND} y/n`);
        w.stdin.write('y');
        await waitForFrame(w.lastFrame, () => w.blog.bodies().length === 1);
        expect(w.blog.bodies()).toHaveLength(1);
        expect(w.blog.bodies()[0]).toContain('Alpha public');
      } finally {
        if (prev === undefined) delete process.env.SNOTE_BLOG_ORIGIN;
        else process.env.SNOTE_BLOG_ORIGIN = prev;
      }
    });
  }, 15000);

});
