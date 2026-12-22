import { existsSync } from 'node:fs';
import React, { useRef, useState } from 'react';
import { useInput } from 'ink';

import { blogOriginFromEnv } from '../core/blog-origin';
import { dataRoot } from '../core/data-root';

// the sent-note record is read on a key, so it stays off the start graph.
// One shared load. Rejection becomes null: the import error can hold a local path.
type BlogStatusMod = typeof import('../core/blog-status');
let bsm: BlogStatusMod | null = null;
const FAIL = 'send to blog failed';
// One number per `b`. A late load opens a question only while it still matches.
let gen = 0;
export const bsr: Promise<BlogStatusMod | null> = import('../core/blog-status').then(
  (m) => (bsm = m),
  () => null,
);

export const bst = (dir: string, id: string): string | null =>
  bsm ? bsm.blogStatusLine(bsm.loadBlogSend(dir, id)) : null;
import { promptMayAct, STALE_NOTICES } from './bound-note';
import { useReadGate } from './read-gate';
import { reportAskOpen } from './report-ask';

export interface BlogSendAskActions {
  onYes: () => void;
  onNo: () => void;
}

export type BlogPhase =
  | { kind: 'origin' }
  | { kind: 'token'; origin: string }
  | { kind: 'send' }
  | { kind: 'resend' };

interface BlogSendAskState {
  blogSendAsk: null | BlogSendAskActions;
  setBlogSendAsk: (v: null | BlogSendAskActions) => void;
  closeBlogSend: () => void;
  blogOpen: boolean;
}

export const ao = { s: 0, a: 0 };

// the send-to-blog question (`b`), a module cell like exportAskRef,
// so App/handleNoteKey can open it while BottomArea renders and closes it.
const cell: { current: BlogSendAskState } = {
  current: { blogSendAsk: null, setBlogSendAsk: () => undefined, closeBlogSend: () => undefined, blogOpen: false },
};

// fixed text. The note's title, id and content do not go in this notice.

export function useBlogSendAsk(): BlogSendAskState {
  const c = cell.current;
  return { ...c, blogOpen: !!ao.a && (c.blogOpen || reportAskOpen()), setBlogSendAsk: (v) => ao.a && cell.current.setBlogSendAsk(v), closeBlogSend: () => ao.a && cell.current.closeBlogSend() };
}

/**
 * Owns the send-to-blog question state for BottomArea.
 *
 * The Confirm's onNo runs inside Ink's useInput dispatch, where a setState
 * is lost before React commits the unmount, so the close is routed through
 * an effect: setCloseTick wakes React, the effect reads the flag and closes
 * the question after the commit.
 *
 * The `send`/`resend` y/n keys are handled here, not by a freshly-mounted
 * <Confirm>: Ink's own useInput registers its listener in a passive effect,
 * so a Confirm that mounts fresh on every open has a brief window, right
 * after opening, where a fast second `y` (send, then immediately resend)
 * is silently dropped. This hook's own useInput is called unconditionally
 * on every render, so it is registered once, when BottomArea first mounts,
 * well before any key is pressed — no reopen ever re-registers it.
 */
export function useBlogSendAskState(
  noteId: string | null,
  content: string,
  setNotice: (message: string) => void,
  setNoticeError: (message: string) => void,
  owns: boolean,
): {
  phase: BlogPhase | null;
  request: (next: BlogPhase | 'close') => void;
} {
  const [phase, setPhase] = useState<BlogPhase | null>(null);
  const pending = useRef<BlogPhase | 'close' | null>(null);
  const [tick, setTick] = useState(0);
  const noteIdRef = useRef(noteId);
  noteIdRef.current = noteId;
  const contentRef = useRef(content);
  contentRef.current = content;
  // the note `b` asked about. Set only in setBlogSendAsk. A render, this
  // effect, and the token-to-send request must not retarget it.
  const boundNoteIdRef = useRef<string | null>(null);
  const refused = useRef(false);
  const opens = useRef<{ t: number; dir: string; id: string | null }[]>([]);

  // Prompt handlers run inside Ink's useInput, which drops a setState that
  // unmounts the prompt. A tick survives; the effect applies the next phase.
  // A refused `y` shows the fixed notice from here for the same reason.
  React.useLayoutEffect(() => {
    if (tick === 0) return;
    const next = pending.current;
    // A second run of this effect (same tick) has already consumed `pending`.
    // Treating that as "close" drops the origin/token prompt.
    if (next === null) return;
    pending.current = null;
    const showRefused = refused.current;
    refused.current = false;
    setPhase(next === 'close' ? null : next);
    if (showRefused) setNotice(STALE_NOTICES.send);
  }, [tick]);

  const request = (next: BlogPhase | 'close') => {
    if (next === 'close') gen += 1;
    pending.current = next;
    setTick((t) => t + 1);
  };

  // the send/resend question is a y/n confirm of the
  // read gate, so only a read that is exactly one key answers it
  useReadGate({ confirm: phase?.kind === 'send' || phase?.kind === 'resend' });
  // Always registered (see the doc comment above): only acts while `phase`
  // is `send` or `resend`, a no-op otherwise.
  useInput((input, key) => {
    if (key.escape) gen += 1;
    if (phase?.kind !== 'send' && phase?.kind !== 'resend') return;
    const resend = phase.kind === 'resend';
    if (key.escape || input === 'n' || input === 'N') {
      request('close');
      return;
    }
    if (input === 'y' || input === 'Y') {
      // same synchronous turn as the key, before any import. The
      // asked-about id must still be the selected note. The upload uses that
      // id and this content only; the import callback reads no ref.
      const askedId = boundNoteIdRef.current;
      if (!promptMayAct(askedId, noteIdRef.current)) {
        refused.current = true;
        request('close');
        return;
      }
      const captured = contentRef.current;
      const dir = dataRoot();
      request('close');
      // Issue 235: re-decide force from the loaded record. Values above are the
      // ones captured in this turn; the callback does not read a ref.
      void bsr.then((m) => {
        if (m === null) throw new Error(FAIL);
        const force = resend || Boolean(m.loadBlogSend(dir, askedId));
        return (
          import('../core/blog-send').then((m) => m.sendNoteToBlog({
          dir, noteId: askedId, content: captured, force, now: new Date().toISOString(),
        })));
      }).then(
        () => setNotice('draft sent to your blog'),
        (error: unknown) => {
          // Load blog-send and show its notice. A failed load stays the fixed text.
          void import('../core/blog-send').then(
            (m) => setNoticeError(m.blogSendFailureNotice(error)),
            () => setNoticeError(FAIL),
          );
        },
      );
    }
  });

  const setBlogSendAsk = (v: BlogSendAskActions | null) => {
    if (v === null) {
      request('close');
      return;
    }
    const dir = dataRoot();
    const configured = existsSync(`${dir}/blog.json`);
    boundNoteIdRef.current = noteIdRef.current;
    ++gen;
    if (!configured) return request({ kind: 'token', origin: blogOriginFromEnv(process.env) });
    opens.current.push({ t: gen, dir, id: boundNoteIdRef.current });
    const apply = (m: BlogStatusMod | null): void => {
      const cur = opens.current.find((o) => o.t === gen);
      opens.current = [];
      if (!cur) return;
      if (m === null) return setNoticeError(FAIL);
      request({ kind: cur.id && m.loadBlogSend(cur.dir, cur.id) ? 'resend' : 'send' });
    };
    void bsr.then(apply, () => apply(null));
  };

  const closeBlogSend = () => request('close');
  if (owns)
    cell.current = {
      blogSendAsk: phase ? { onYes: () => undefined, onNo: closeBlogSend } : null,
      setBlogSendAsk,
      closeBlogSend,
      blogOpen: phase !== null,
    };
  return { phase, request };
}
