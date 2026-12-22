/**
 * #1431: the first-catch-up promise resolves when the network queue drains after 'ready',
 * not by polling every 10 ms. A queue that stays open must not re-arm a timer.
 */
import { describe, it, expect, vi } from 'vitest';

import { installSimperiumReconnectFix, whenFirstCatchUpApplied } from '../../src/core/simperium-reconnect-fix';

describe('#1431 first catch-up waits for drain without a 10 ms poll', () => {
  it('1: WHEN ready fires while a network queue is still open THEN whenFirstCatchUpApplied stays pending, and 50 ms later no 10 ms poll is armed; WHEN that queue finishes THEN the promise resolves', async () => {
    const finishes: Array<() => void> = [];
    let onReady: (() => void) | undefined;
    const queue = { on(event: string, fn: () => void) { if (event === 'finish') finishes.push(fn); } };
    const channel = {
      once(event: string, fn: () => void) { if (event === 'ready') onReady = fn; },
      localQueue: { start() {}, resendSentChanges() {}, sent: {} as Record<string, unknown> },
      networkQueue: { queueFor: () => queue },
    };
    const client = { buckets: [{ name: 'note', channel }] };
    installSimperiumReconnectFix(client);
    channel.networkQueue.queueFor();
    expect(onReady).toBeDefined();
    const spy = vi.spyOn(global, 'setTimeout');
    onReady!();
    let done = false;
    void whenFirstCatchUpApplied(client, 'note').then(() => { done = true; });
    await new Promise((r) => setTimeout(r, 50));
    expect(done).toBe(false);
    const tenMs = spy.mock.calls.filter((c) => c[1] === 10);
    expect(tenMs).toEqual([]);
    spy.mockRestore();
    expect(finishes).toHaveLength(1);
    finishes[0]();
    await vi.waitFor(() => expect(done).toBe(true));
  });

  it('2: WHEN ready fires with no open network queue THEN whenFirstCatchUpApplied resolves on the next macrotask', async () => {
    let onReady: (() => void) | undefined;
    const channel = {
      once(event: string, fn: () => void) { if (event === 'ready') onReady = fn; },
      localQueue: { start() {}, resendSentChanges() {}, sent: {} as Record<string, unknown> },
      networkQueue: { queueFor: () => ({ on() {} }) },
    };
    const client = { buckets: [{ name: 'note', channel }] };
    installSimperiumReconnectFix(client);
    expect(onReady).toBeDefined();
    onReady!();
    await expect(whenFirstCatchUpApplied(client, 'note')).resolves.toBeUndefined();
  });
});
