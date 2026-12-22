/**
 * #819 Finding 1: crash handler fallback when lazy crash-report / crash-ring /
 * crash-redact chunks fail to load (missing chunk, EMFILE, replaced dist).
 */
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDataRoot } from '../../src/core/data-root';

const dirs: string[] = [];

afterEach(() => {
  vi.restoreAllMocks();
  vi.resetModules();
  setDataRoot(null);
  for (const d of dirs.splice(0)) fs.rmSync(d, { recursive: true, force: true });
});

describe('#819 crash handler lazy-import fallback', () => {
  it('1: WHEN crash-report import rejects during a crash THEN crash() prints only a fixed calm fallback without raw error text or stack lines, unmounts/clears, calls exit(1), and never rejects', async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'snote-crash-fb-'));
    dirs.push(tmp);
    const unmount = vi.fn();
    const clear = vi.fn();
    const boom = new Error(
      'PRIVATE_NOTE_SNIPPET alice@example.com tok_secret_98765 \x1b[31mred\x1b[0m\n    at secretFn (/home/alice/secret.ts:42:7)',
    );
    boom.stack = 'Error: PRIVATE_NOTE_SNIPPET\n    at secretFn (/home/alice/secret.ts:42:7)\n    at node:internal/main:1:1';

    vi.resetModules();
    vi.doMock('ink', async (importOriginal) => {
      const actual = await importOriginal<typeof import('ink')>();
      return {
        ...actual,
        render: () => ({
          waitUntilExit: () => Promise.reject(boom),
          unmount,
          clear,
        }),
      };
    });
    vi.doMock('../../src/core/crash-report', () => {
      throw new Error('ENOENT: missing crash-report chunk');
    });

    const stderrChunks: string[] = [];
    vi.spyOn(process.stderr, 'write').mockImplementation(((chunk: string | Uint8Array) => {
      stderrChunks.push(typeof chunk === 'string' ? chunk : Buffer.from(chunk).toString('utf8'));
      return true;
    }) as typeof process.stderr.write);
    const exitSpy = vi.spyOn(process, 'exit').mockImplementation((() => undefined) as unknown as typeof process.exit);

    try {
      const { main } = await import('../../src/cli/main');
      const code = await main(['--data-dir', tmp], { log: () => undefined });
      expect(code).toBe(1);
      expect(unmount).toHaveBeenCalledTimes(1);
      expect(clear).toHaveBeenCalledTimes(1);
      expect(exitSpy).toHaveBeenCalledWith(1);
      const output = stderrChunks.join('');
      expect(output).toBe('snote hit a bug and stopped.\nNo crash report could be written.\n');
      expect(output).not.toContain('PRIVATE_NOTE_SNIPPET');
      expect(output).not.toContain('alice@example.com');
      expect(output).not.toContain('tok_secret_98765');
      expect(output).not.toContain('secretFn');
      expect(output).not.toContain('/home/alice');
      expect(output).not.toContain('node:internal');
      expect(output).not.toContain('\x1b[');
    } finally {
      vi.doUnmock('ink');
      vi.doUnmock('../../src/core/crash-report');
    }
  });

  it('2: WHEN locked is true and crash-redact import rejects on a lock error THEN crash() returns 1 without calling process.exit(1)', async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'snote-crash-lock-fb-'));
    dirs.push(tmp);
    const lockErr = new Error('another snote (pid 999) holds the instance lock');

    vi.resetModules();
    vi.doMock('ink', async (importOriginal) => {
      const actual = await importOriginal<typeof import('ink')>();
      return {
        ...actual,
        render: (el: { props?: { onLockError?: (msg: string) => void } }) => {
          el.props?.onLockError?.(lockErr.message);
          return {
            waitUntilExit: () => Promise.reject(lockErr),
            unmount: vi.fn(),
            clear: vi.fn(),
          };
        },
      };
    });
    vi.doMock('../../src/core/crash-redact', () => {
      throw new Error('EMFILE: too many open files');
    });

    const exitSpy = vi.spyOn(process, 'exit').mockImplementation((() => undefined) as unknown as typeof process.exit);
    try {
      const { main } = await import('../../src/cli/main');
      const code = await main(['--data-dir', tmp], { log: () => undefined });
      expect(code).toBe(1);
      expect(exitSpy).not.toHaveBeenCalled();
    } finally {
      vi.doUnmock('ink');
      vi.doUnmock('../../src/core/crash-redact');
    }
  });
});
