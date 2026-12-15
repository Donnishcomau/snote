/**
 * #819 (first slice): App loads Help with `import()` after its first frame (test/cli/bundle-help-chunk.test.ts pins it
 * out of the start set). `?` shows Help at once, and a `?` that comes before the chunk has loaded shows Help as soon as it has.
 */
import { performance } from 'node:perf_hooks';
import React from 'react';
import { render } from 'ink-testing-library';
import { describe, expect, it, vi } from 'vitest';

import { App } from '../../src/tui/App';
import { makeStore } from '../../src/core/store';
import { waitForFrame, waitForInput } from '../helpers/ink-waits';

// test 1 holds the Help module until it says so; test 2 finds it released
const hold = vi.hoisted(() => {
  let release: () => void = () => {};
  const gate = new Promise<void>((r) => { release = r; });
  return { gate, release: (): void => release() };
});
vi.mock('../../src/tui/Help', async (importOriginal) => {
  await hold.gate;
  return importOriginal();
});

describe('#819: Help loads after the first frame', () => {
  it('1: WHEN App at 30x12 has drawn its first frame and `?` is written while the Help chunk is held THEN the screen is empty until the chunk is released; then, without another key, the frame contains `j/k scroll`, and 60 `j` written at once after that frame scroll Help within 1 s (`Editing:` and `/46 j/k`)', async () => {
    const store = makeStore({ stubClient: {} });
    const { stdin, lastFrame, unmount } = render(<App store={store} width={30} height={12} />);
    await waitForInput(stdin);
    await waitForFrame(lastFrame, (f) => f.trim() !== '');
    stdin.write('?');
    await waitForFrame(lastFrame, (f) => f.trim() === '');
    hold.release();
    const shown = await waitForFrame(lastFrame, 'j/k scroll');
    expect(shown).toContain('j/k scroll');
    for (let i = 0; i < 60; i++) stdin.write('j');
    const scrolled = await waitForFrame(lastFrame, (f) => f.includes('Editing:') && f.includes('/46 j/k'), 1000);
    expect(scrolled).toContain('Editing:');
    expect(scrolled).toContain('/46 j/k');
    unmount();
  });

  for (const [w, h] of [[80, 24], [120, 30]] as const) {
    it(`2: WHEN App at ${w}x${h} has drawn its first frame and \`?\` is written THEN within 100 ms the frame contains \`Help - Keyboard Shortcuts\` and \`Move down\`, and after Escape it does not`, async () => {
      hold.release();
      const store = makeStore({ stubClient: {} });
      const { stdin, lastFrame, unmount } = render(<App store={store} width={w} height={h} />);
      await waitForInput(stdin);
      await waitForFrame(lastFrame, 'Select a note to preview');
      await import('../../src/tui/Help'); // the chunk App started loading after its first frame
      const t0 = performance.now();
      stdin.write('?');
      const frame = await waitForFrame(lastFrame, 'Help - Keyboard Shortcuts', 100);
      expect(performance.now() - t0).toBeLessThan(100);
      expect(frame).toContain('Move down');
      stdin.write('\u001b');
      await waitForFrame(lastFrame, (f) => !f.includes('Help - Keyboard Shortcuts'));
      unmount();
    });
  }
});
