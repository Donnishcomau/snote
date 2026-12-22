import { Box, Text, useInput } from 'ink';
import path from 'node:path';
import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { Store } from 'redux';

import { hasUnreportedCrash, markCrashHandedOff } from '../core/crash-notice';
import type { ResolvedAgent } from '../core/report-agent';
import { sanitizeForTerminal } from '../core/sanitize';
import type { State } from '../core/store';
import { getKeyLog } from './key-ring';
import { useReadGate } from './read-gate';
import { theme } from './theme';
import { updateAskOpen } from './update-ask';

export interface ReportAskPrompt { path: string; sizeLabel: string; agent: ResolvedAgent; source?: 'crash' | 'live' }
export interface ReportFallbackInfo { path: string; sizeLabel: string; command: string; reason?: 'no-agent' | 'launch-failed' }

interface Cell {
  owner: number; active: boolean; blocked: boolean; width: number;
  setAsk: (v: ReportAskPrompt | null) => void;
  setFb: (v: ReportFallbackInfo | null) => void;
  clearCrash: () => void;
  setErr: (m: string) => void;
}

let cell: Cell | null = null;
let seq = 0;
let gen = 0;
let closing = false;
let extraRows = 0;
let extraListener: (() => void) | null = null;
const fold = (s: string): string => s.replace(/[\r\n\t]/g, ' ');
const clean = (s: string): string => sanitizeForTerminal(fold(s));

function setExtraRows(n: number): void {
  if (extraRows === n) return;
  extraRows = n;
  extraListener?.();
}

export function useReportFooterExtra(): number {
  return useSyncExternalStore(
    (cb) => { extraListener = cb; return () => { if (extraListener === cb) extraListener = null; }; },
    () => extraRows,
  );
}

function wrappedRows(text: string, width: number): number {
  const w = Math.max(1, width);
  if (!text) return 1;
  let rows = 1;
  let col = 0;
  for (const seg of text.split(/( +)/)) {
    if (!seg) continue;
    let p = seg;
    if (col > 0 && col + p.length > w) {
      if (p.trim() === '') continue;
      rows += 1;
      col = 0;
    }
    while (col + p.length > w) {
      p = p.slice(w - col);
      rows += 1;
      col = 0;
    }
    col += p.length;
  }
  return rows;
}

const askLines = (ask: ReportAskPrompt): [string, string] => [
  clean(`Report saved (${ask.sizeLabel}): ${ask.path}`),
  'Open in your agent? (y/n)',
];
const fbLines = (info: ReportFallbackInfo): [string, string] => [
  clean(`Report saved (${info.sizeLabel}): ${info.path}`),
  clean(`${info.reason === 'launch-failed' ? 'Could not start agent' : 'No agent configured'}. Run: ${info.command}`),
];
const extraFor = (a: string, b: string, width: number): number => Math.max(0, wrappedRows(a, width) + wrappedRows(b, width) - 2);

export function reportAskOpen(): boolean { return cell?.active === true && !cell.blocked && !updateAskOpen(); }

export function triggerReportAsk(store: Store<State>, fb?: (m: string) => void): void {
  const t = cell;
  if (t?.blocked || updateAskOpen()) return;
  const state = store.getState();
  const keyLog = getKeyLog();
  const g = ++gen;
  const stale = (): boolean => g !== gen || updateAskOpen() || (t !== null && (cell === null || cell.owner !== t.owner || cell.blocked));
  void import('../core/report-agent').then(
    async (m) => {
      if (stale()) return;
      const r = await m.prepareTuiReport({ state, keyLog });
      if (stale()) return;
      const live = t ? cell : null;
      live?.clearCrash();
      if (r.ok === false) (live ? live.setErr : fb)?.(r.error);
      else if (!r.agent) {
        if (r.source === 'crash') markCrashHandedOff(path.dirname(r.path), r.path);
        const info: ReportFallbackInfo = { path: r.path, sizeLabel: r.sizeLabel, command: m.fallbackCommand(r.path), reason: 'no-agent' };
        if (live) { const [a, b] = fbLines(info); setExtraRows(extraFor(a, b, live.width)); live.setFb(info); }
        else fb?.(m.noAgentNotice(r.path, r.sizeLabel));
      } else {
        closing = false;
        const prompt: ReportAskPrompt = { path: r.path, sizeLabel: r.sizeLabel, agent: r.agent, source: r.source };
        if (live) { const [a, b] = askLines(prompt); setExtraRows(extraFor(a, b, live.width)); live.setAsk(prompt); }
        else fb?.(`${clean(r.path)} (${clean(r.sizeLabel)})`);
      }
    },
    () => { if (!stale()) (t && cell ? cell.setErr : fb)?.('could not be saved'); },
  );
}

export function useReportAskState(
  owns: boolean,
  blocked: boolean,
  width: number,
  setNotice: (m: string) => void,
  setErr: (m: string) => void,
): { ask: ReportAskPrompt | null; fallback: ReportFallbackInfo | null; crashNotice: boolean } {
  const [owner] = useState(() => ++seq);
  const [ask, setAsk] = useState<ReportAskPrompt | null>(null);
  const [fallback, setFb] = useState<ReportFallbackInfo | null>(null);
  const [crashNotice, setCrash] = useState(() => hasUnreportedCrash());
  const prev = useRef(false);
  if (owns && blocked && !prev.current) gen += 1;
  prev.current = blocked;

  const active = owns && !blocked;
  const wantExtra = !active ? 0
    : ask ? extraFor(...askLines(ask), width)
    : fallback ? extraFor(...fbLines(fallback), width)
    : crashNotice ? 1 : 0;

  useEffect(() => { if (owns) setExtraRows(wantExtra); }, [owns, wantExtra]);
  useEffect(() => {
    if (owns && blocked && (ask !== null || fallback !== null)) { closing = false; setAsk(null); setFb(null); }
  }, [owns, blocked, ask, fallback]);
  useEffect(() => () => { if (cell?.owner === owner) { cell = null; gen += 1; closing = false; setExtraRows(0); } }, [owner]);

  useReadGate({ confirm: active && ask !== null });

  const dismiss = (): void => { closing = true; setExtraRows(0); queueMicrotask(() => { closing = false; setAsk(null); }); };
  useInput((input, key) => {
    if (key.escape) gen += 1;
    if (input === 'U') queueMicrotask(() => { if (updateAskOpen()) gen += 1; });
    if (fallback !== null && ask === null) { setExtraRows(0); setFb(null); }
    if (ask === null || closing || !active || updateAskOpen()) return;
    const plain = !key.ctrl && !key.meta;
    if (key.escape || (plain && (input === 'n' || input === 'N'))) { dismiss(); return; }
    if (plain && (input === 'y' || input === 'Y')) {
      const c = ask;
      dismiss();
      void import('../core/report-agent').then(
        async (m) => {
          if (await m.launchCodingAgent(c.agent, c.path)) {
            if (c.source === 'crash') markCrashHandedOff(path.dirname(c.path), c.path);
            setNotice('Opened report in your coding agent');
          } else if (cell?.owner === owner && !cell.blocked) {
            const info: ReportFallbackInfo = { path: c.path, sizeLabel: c.sizeLabel, command: m.fallbackCommand(c.path), reason: 'launch-failed' };
            const [a, b] = fbLines(info);
            setExtraRows(extraFor(a, b, cell.width));
            setFb(info);
          } else {
            setErr(`Could not start agent. Run: ${m.fallbackCommand(c.path)}`);
          }
        },
        () => setErr('Could not start agent'),
      );
    }
  }, { isActive: active });

  if (owns) cell = { owner, active: ask !== null && !blocked, blocked, width, setAsk, setFb, clearCrash: () => setCrash(false), setErr };
  return { ask, fallback, crashNotice };
}

function WrappedLines({ color, a, b }: { color: string; a: string; b: string }): React.JSX.Element {
  return (
    <Box flexDirection="column" flexShrink={0}>
      <Text color={color} wrap="wrap">{sanitizeForTerminal(fold(a))}</Text>
      <Text color={color} wrap="wrap">{sanitizeForTerminal(fold(b))}</Text>
    </Box>
  );
}

export function ReportAskBar({ ask }: { ask: ReportAskPrompt }): React.JSX.Element {
  const [a, b] = askLines(ask);
  return <WrappedLines color={theme.warning.color} a={a} b={b} />;
}

export function ReportFallbackNotice({ info }: { info: ReportFallbackInfo }): React.JSX.Element {
  const [a, b] = fbLines(info);
  return <WrappedLines color={info.reason === 'launch-failed' ? theme.error.color : theme.success.color} a={a} b={b} />;
}
