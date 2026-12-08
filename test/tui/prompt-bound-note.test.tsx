/**
 * the `a` prompt, the `w` prompt and the tag editor act only on the
 * note they were opened for. A removal or a moved selection writes nothing
 * and shows that prompt's fixed notice.
 */
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import React from 'react';
import { render } from 'ink-testing-library';
import { describe, expect, it } from 'vitest';

import { makeStore, waitForNotes } from '../../src/core/store';
import { App } from '../../src/tui/App';
import { FakeSimperiumServer } from '../fake-simperium/server';
import { waitForFrame, waitForInput } from '../helpers/ink-waits';
import type { EntityId } from '@vendor/types';

const eid = (id: string): EntityId => id as unknown as EntityId;
const strip = (s: string | undefined): string => (s ?? '').replace(/\u001b\[[0-9;]*m/g, '');
const NOT_ADDED = 'not added: that note is gone or no longer selected';
const NOT_EXPORTED = 'not exported: that note is gone or no longer selected';
const NOT_CHANGED = 'not changed: that note is gone or no longer selected';
const N1 = 'Alpha public\n- [ ] alpha item';
const N2 = 'Bravo private\n- [ ] bravo secret';
const N3 = 'Charlie\ncharlie body';

function noteData(content: string, modificationDate: number, deleted = false): Record<string, unknown> {
  return { content, creationDate: 1_000, modificationDate, deleted, systemTags: [], tags: [] };
}

const SEEDED = [
  { id: 'n1', data: noteData(N1, 3_000), version: 1 },
  { id: 'n2', data: noteData(N2, 2_000), version: 1 },
  { id: 'n3', data: noteData(N3, 1_000), version: 1 },
];

interface World {
  docs: string;
  store: ReturnType<typeof makeStore>;
  stdin: { write: (data: string) => void };
  lastFrame: () => string | undefined;
  sync: FakeSimperiumServer;
}

async function withWorld(seed: typeof SEEDED, run: (w: World) => Promise<void>): Promise<void> {
  const sync = new FakeSimperiumServer();
  await sync.start();
  sync.seedBucket('test-app', 'note', seed);
  const base = mkdtempSync(join(tmpdir(), 'prompt-bound-'));
  const docs = join(base, 'docs');
  mkdirSync(docs, { recursive: true });
  const prevData = process.env.XDG_DATA_HOME;
  const prevDocs = process.env.XDG_DOCUMENTS_DIR;
  process.env.XDG_DATA_HOME = base;
  process.env.XDG_DOCUMENTS_DIR = docs;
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
  try {
    await waitForNotes(store, 2500);
    const r = render(<App store={store} width={200} height={24} />);
    unmount = () => r.unmount();
    await waitForInput(r.stdin);
    await waitForFrame(r.lastFrame, 'Preview: Alpha public');
    await run({ docs, store, stdin: r.stdin, lastFrame: r.lastFrame, sync });
  } finally {
    unmount();
    store.stopSync?.();
    sync.stop();
    if (prevData === undefined) delete process.env.XDG_DATA_HOME;
    else process.env.XDG_DATA_HOME = prevData;
    if (prevDocs === undefined) delete process.env.XDG_DOCUMENTS_DIR;
    else process.env.XDG_DOCUMENTS_DIR = prevDocs;
    rmSync(base, { recursive: true, force: true });
  }
}

function contentOf(store: World['store'], id: string): string {
  return store.getState().data.notes.get(eid(id))?.content ?? '';
}

function tagsOf(store: World['store'], id: string): string[] {
  return [...(store.getState().data.notes.get(eid(id))?.tags ?? [])];
}

function blob(store: World['store'], sync: FakeSimperiumServer): string {
  const local = [...store.getState().data.notes.values()]
    .map((n) => `${n.content}\n${(n.tags ?? []).join(',')}`)
    .join('\n');
  const remote = ['n1', 'n2', 'n3']
    .map((id) => {
      const data = sync.getObject('test-app', 'note', id)?.data;
      if (!data) return '';
      const tags = Array.isArray(data.tags) ? data.tags.join(',') : '';
      return `${String(data.content ?? '')}\n${tags}`;
    })
    .join('\n');
  return `${local}\n${remote}`;
}

async function openItem(w: World): Promise<void> {
  w.stdin.write('\t');
  await waitForFrame(w.lastFrame, 'focus: preview');
  w.stdin.write('a');
  await waitForFrame(w.lastFrame, 'new check item');
}

async function openExport(w: World, fromList: boolean): Promise<void> {
  if (!fromList) {
    w.stdin.write('\t');
    await waitForFrame(w.lastFrame, 'focus: preview');
  }
  w.stdin.write('w');
  await waitForFrame(w.lastFrame, `export: ${join(w.docs, 'Alpha public.md')}`);
}

async function openTags(w: World): Promise<void> {
  w.stdin.write('g');
  await waitForFrame(w.lastFrame, 'tags:');
}

describe('prompts act only on the note they were opened for', () => {
  it('1: WHEN the a prompt is open on n1, the server removes n1, and zulu Enter is typed THEN no note contains zulu and the notice shows', async () => {
    await withWorld(SEEDED, async (w) => {
      await openItem(w);
      w.sync.serverRemove('note', 'n1');
      await waitForFrame(w.lastFrame, (f) => strip(f).includes('Preview: Bravo private') && strip(f).includes('new check item'));
      w.stdin.write('zulu');
      await waitForFrame(w.lastFrame, (f) => /new check item.*zulu/.test(strip(f)));
      w.stdin.write('\r');
      const frame = await waitForFrame(w.lastFrame, (f) => strip(f).includes(NOT_ADDED) || blob(w.store, w.sync).includes('zulu'));
      expect(blob(w.store, w.sync)).not.toContain('zulu');
      expect(contentOf(w.store, 'n2')).toBe(N2);
      expect(strip(frame)).toContain(NOT_ADDED);
      expect(strip(frame)).not.toContain('new check item');
      expect(strip(frame)).not.toContain('zulu');
    });
  }, 15000);

  it('2: WHEN the a prompt is open on n1, the server removes n3, and zulu Enter is typed THEN n1 contains zulu and n2 does not', async () => {
    await withWorld(SEEDED, async (w) => {
      await openItem(w);
      w.sync.serverRemove('note', 'n3');
      await waitForFrame(w.lastFrame, (f) => !w.store.getState().data.notes.has(eid('n3')) && strip(f).includes('Preview: Alpha public') && strip(f).includes('new check item'));
      w.stdin.write('zulu');
      await waitForFrame(w.lastFrame, (f) => /new check item.*zulu/.test(strip(f)));
      w.stdin.write('\r');
      const frame = await waitForFrame(w.lastFrame, (f) => contentOf(w.store, 'n1').includes('zulu') || strip(f).includes(NOT_ADDED));
      expect(contentOf(w.store, 'n1')).toContain('zulu');
      expect(contentOf(w.store, 'n2')).not.toContain('zulu');
      expect(strip(frame)).not.toContain(NOT_ADDED);
    });
  }, 15000);

  it('3: WHEN the w prompt is open on n1 and n1 is removed or trashed, Enter writes no file and shows the notice', async () => {
    for (const trash of [false, true]) {
      await withWorld(SEEDED, async (w) => {
        await openExport(w, false);
        if (trash) w.sync.serverChange('note', 'n1', noteData(N1, 3_000, true));
        else w.sync.serverRemove('note', 'n1');
        await waitForFrame(w.lastFrame, (f) => strip(f).includes('Preview: Bravo private') && strip(f).includes('export:'));
        w.stdin.write('\r');
        const frame = await waitForFrame(w.lastFrame, (f) => strip(f).includes(NOT_EXPORTED) || readdirSync(w.docs).length > 0 || strip(f).includes('exported:'));
        expect(readdirSync(w.docs)).toEqual([]);
        expect(strip(frame)).toContain(NOT_EXPORTED);
        expect(strip(frame)).not.toMatch(/exported: \//);
      });
    }
  }, 15000);

  it('3b: WHEN the w prompt is open on n1, n1 is removed, one character is typed and Enter is pressed THEN no file and the notice', async () => {
    await withWorld(SEEDED, async (w) => {
      await openExport(w, false);
      w.sync.serverRemove('note', 'n1');
      await waitForFrame(w.lastFrame, (f) => strip(f).includes('Preview: Bravo private') && strip(f).includes('export:'));
      w.stdin.write('x');
      await waitForFrame(w.lastFrame, (f) => strip(f).includes('Alpha public.mdx'));
      w.stdin.write('\r');
      const frame = await waitForFrame(w.lastFrame, (f) => strip(f).includes(NOT_EXPORTED) || readdirSync(w.docs).length > 0 || strip(f).includes('exported:'));
      expect(readdirSync(w.docs)).toEqual([]);
      expect(strip(frame)).toContain(NOT_EXPORTED);
    });
  }, 15000);

  it('3c note: WHEN n3 is removed while w is open on n1 from the note pane and Enter is pressed THEN one file holds alpha item and not bravo secret', async () => {
    await withWorld(SEEDED, async (w) => {
      await openExport(w, false);
      w.sync.serverRemove('note', 'n3');
      await waitForFrame(w.lastFrame, (f) => !w.store.getState().data.notes.has(eid('n3')) && strip(f).includes('Preview: Alpha public') && strip(f).includes('export:'));
      w.stdin.write('\r');
      const frame = await waitForFrame(w.lastFrame, (f) => readdirSync(w.docs).length > 0 || strip(f).includes(NOT_EXPORTED));
      expect(readdirSync(w.docs)).toHaveLength(1);
      const text = readFileSync(join(w.docs, readdirSync(w.docs)[0]), 'utf8');
      expect(text).toContain('alpha item');
      expect(text).not.toContain('bravo secret');
      expect(strip(frame)).not.toContain(NOT_EXPORTED);
    });
  }, 15000);

  it('3c list: WHEN n3 is removed while w is open on n1 from the list and Enter is pressed THEN one file holds alpha item and not bravo secret', async () => {
    await withWorld(SEEDED, async (w) => {
      await openExport(w, true);
      w.sync.serverRemove('note', 'n3');
      await waitForFrame(w.lastFrame, (f) => !w.store.getState().data.notes.has(eid('n3')) && strip(f).includes('Preview: Alpha public') && strip(f).includes('export:'));
      w.stdin.write('\r');
      const frame = await waitForFrame(w.lastFrame, (f) => readdirSync(w.docs).length > 0 || strip(f).includes(NOT_EXPORTED));
      expect(readdirSync(w.docs)).toHaveLength(1);
      const text = readFileSync(join(w.docs, readdirSync(w.docs)[0]), 'utf8');
      expect(text).toContain('alpha item');
      expect(text).not.toContain('bravo secret');
      expect(strip(frame)).not.toContain(NOT_EXPORTED);
    });
  }, 15000);

  it('4: WHEN the tag editor is open on n1 and n1 is removed, zulu Enter changes nothing; a sole note removed does not throw and shows the notice', async () => {
    await withWorld(SEEDED, async (w) => {
      await openTags(w);
      w.sync.serverRemove('note', 'n1');
      await waitForFrame(w.lastFrame, (f) => strip(f).includes('Preview: Bravo private') && strip(f).includes('tags:'));
      w.stdin.write('zulu');
      await waitForFrame(w.lastFrame, (f) => strip(f).includes('zulu'));
      w.stdin.write('\r');
      const frame = await waitForFrame(w.lastFrame, (f) => strip(f).includes(NOT_CHANGED) || blob(w.store, w.sync).includes('zulu'));
      expect(blob(w.store, w.sync)).not.toContain('zulu');
      expect(strip(frame)).toContain(NOT_CHANGED);
    });
    const only = [{ id: 'n1', data: noteData(N1, 3_000), version: 1 }];
    await withWorld(only, async (w) => {
      await openTags(w);
      w.sync.serverRemove('note', 'n1');
      await waitForFrame(w.lastFrame, () => !w.store.getState().data.notes.has(eid('n1')));
      w.stdin.write('x');
      await waitForFrame(w.lastFrame, (f) => strip(f).includes('x'));
      w.stdin.write('\r');
      const frame = await waitForFrame(w.lastFrame, (f) => strip(f).includes(NOT_CHANGED) || blob(w.store, w.sync).includes('x'));
      expect(strip(frame)).toContain(NOT_CHANGED);
      expect(blob(w.store, w.sync)).not.toContain('\nx');
    });
  }, 15000);

  it('4c: WHEN n3 is removed while the tag editor is open on n1 and zulu Enter is typed THEN n1 has tag zulu and n2 does not', async () => {
    await withWorld(SEEDED, async (w) => {
      await openTags(w);
      w.sync.serverRemove('note', 'n3');
      await waitForFrame(w.lastFrame, (f) => !w.store.getState().data.notes.has(eid('n3')) && strip(f).includes('Preview: Alpha public') && strip(f).includes('tags:'));
      w.stdin.write('zulu');
      await waitForFrame(w.lastFrame, (f) => strip(f).includes('zulu'));
      w.stdin.write('\r');
      const frame = await waitForFrame(w.lastFrame, (f) => tagsOf(w.store, 'n1').includes('zulu') || strip(f).includes(NOT_CHANGED));
      expect(tagsOf(w.store, 'n1')).toContain('zulu');
      expect(tagsOf(w.store, 'n2')).not.toContain('zulu');
      expect(strip(frame)).not.toContain(NOT_CHANGED);
    });
  }, 15000);

  it('5: WHEN a refused prompt has closed, the next prompt acts on the note now selected and a refused w resets the export path', async () => {
    await withWorld(SEEDED, async (w) => {
      await openItem(w);
      w.sync.serverRemove('note', 'n1');
      await waitForFrame(w.lastFrame, (f) => strip(f).includes('Preview: Bravo private') && strip(f).includes('new check item'));
      w.stdin.write('zulu');
      await waitForFrame(w.lastFrame, (f) => /new check item.*zulu/.test(strip(f)));
      w.stdin.write('\r');
      await waitForFrame(w.lastFrame, (f) => strip(f).includes(NOT_ADDED) || blob(w.store, w.sync).includes('zulu'));
      expect(blob(w.store, w.sync)).not.toContain('zulu');
      w.stdin.write('a');
      await waitForFrame(w.lastFrame, 'new check item');
      w.stdin.write('yankee');
      await waitForFrame(w.lastFrame, (f) => /new check item.*yankee/.test(strip(f)));
      w.stdin.write('\r');
      await waitForFrame(w.lastFrame, () => contentOf(w.store, 'n2').includes('yankee'));
      expect(contentOf(w.store, 'n2')).toContain('yankee');
      expect(contentOf(w.store, 'n3')).not.toContain('yankee');
    });
    await withWorld(SEEDED, async (w) => {
      await openTags(w);
      w.sync.serverRemove('note', 'n1');
      await waitForFrame(w.lastFrame, (f) => strip(f).includes('Preview: Bravo private') && strip(f).includes('tags:'));
      w.stdin.write('zulu');
      await waitForFrame(w.lastFrame, (f) => strip(f).includes('zulu'));
      w.stdin.write('\r');
      await waitForFrame(w.lastFrame, (f) => strip(f).includes(NOT_CHANGED) || blob(w.store, w.sync).includes('zulu'));
      expect(blob(w.store, w.sync)).not.toContain('zulu');
      w.stdin.write('g');
      await waitForFrame(w.lastFrame, 'tags:');
      w.stdin.write('kilo');
      await waitForFrame(w.lastFrame, (f) => strip(f).includes('kilo'));
      w.stdin.write('\r');
      await waitForFrame(w.lastFrame, () => tagsOf(w.store, 'n2').includes('kilo'));
      expect(tagsOf(w.store, 'n2')).toContain('kilo');
      expect(tagsOf(w.store, 'n3')).not.toContain('kilo');
    });
    await withWorld(SEEDED, async (w) => {
      await openExport(w, false);
      w.sync.serverRemove('note', 'n1');
      await waitForFrame(w.lastFrame, (f) => strip(f).includes('Preview: Bravo private') && strip(f).includes('export:'));
      w.stdin.write('\r');
      await waitForFrame(w.lastFrame, (f) => strip(f).includes(NOT_EXPORTED) || readdirSync(w.docs).length > 0);
      expect(readdirSync(w.docs)).toEqual([]);
      w.stdin.write('w');
      const frame = await waitForFrame(w.lastFrame, (f) => strip(f).includes('export:') && (strip(f).includes('Bravo private.md') || strip(f).includes('Alpha public')));
      expect(strip(frame)).toContain(join(w.docs, 'Bravo private.md'));
      expect(strip(frame)).not.toContain('Alpha public');
    });
  }, 15000);
});
