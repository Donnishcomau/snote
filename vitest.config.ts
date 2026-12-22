import { availableParallelism, totalmem } from 'node:os';
import { configDefaults, defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';
import { linuxOnlyExclude } from './test/helpers/linux-only';

const GIB = 1024 ** 3;
const LOW_RAM_BYTES = 16 * GIB;
const MAX_OVERRIDE_WORKERS = 16;

export interface VitestWorkersInput {
  envWorkers?: string;
  ci?: string;
  totalMemBytes: number;
  cpuCount: number;
}

// #1465: pure worker sizing from host RAM/CPU while keeping <=16 GiB local hosts at 2 workers
// (preserving the 65285874 OOM cap) and CI runners capped at 4. SNOTE_VITEST_WORKERS overrides (1..16).
export function resolveMaxWorkers({ envWorkers, ci, totalMemBytes, cpuCount }: VitestWorkersInput): number {
  const trimmed = envWorkers?.trim();
  if (trimmed && /^\d+$/.test(trimmed)) {
    const parsed = Number(trimmed);
    if (parsed >= 1) return Math.min(MAX_OVERRIDE_WORKERS, parsed);
  }
  const cpus = Number.isFinite(cpuCount) && cpuCount >= 1 ? Math.floor(cpuCount) : 1;
  if (ci === 'true') return Math.max(1, Math.min(4, cpus));
  if (!Number.isFinite(totalMemBytes) || totalMemBytes <= LOW_RAM_BYTES) return 2;
  return Math.min(8, Math.max(2, Math.floor(cpus / 2)));
}

// #448: on macOS the files in test/linux-only.txt are skipped by this one rule (none deleted).
const ROOT = fileURLToPath(new URL('.', import.meta.url));
const LINUX_ONLY = linuxOnlyExclude(process.platform, ROOT);
// vitest does not count an excluded file as skipped, so a darwin run says how many it did not run.
if (LINUX_ONLY.length > 0) process.stderr.write(`linux-only: ${LINUX_ONLY.length} test files not run on darwin (test/linux-only.txt)\n`);
export default defineConfig({
  test: { 
    globals: true,
    pool: 'forks',
    maxWorkers: resolveMaxWorkers({
      envWorkers: process.env.SNOTE_VITEST_WORKERS,
      ci: process.env.CI,
      totalMemBytes: totalmem(),
      cpuCount: availableParallelism(),
    }),
    minWorkers: 1,
    include: ['test/**/*.test.{ts,tsx}', 'vendor/**/*.test.{ts,tsx}'], 
    exclude: [...configDefaults.exclude, ...LINUX_ONLY],
    environment: 'node', 
    testTimeout: 3000, hookTimeout: 3000,
    reporters: ['default', './test/helpers/headroom-reporter.ts'],
    setupFiles: ['./test/setup.ts'],
    globalSetup: ['./test/helpers/global-leak-guard.ts'],
  }, 
  //.2: react-ink-textarea's package.json exports map has a
  // "development" condition pointing at its raw, untranspiled TS source,
  // which Vite's resolver picks under plain `vitest run` (no NODE_ENV set).
  // That source renders a dead <TextArea> in ink-testing-library (confirmed
  // in.1 — lastFrame() stays "\n", no onChange/useInput ever fires),
  // while the package's built dist/index.js — what esbuild's own bundling
  // of the real CLI already resolves to, since it doesn't apply this
  // condition — works correctly. Alias the bare specifier straight to that
  // built file so tests exercise the same code the real bundle does.
  resolve: { alias: {
    '@vendor': new URL('./vendor/simplenote', import.meta.url).pathname,
    'react-ink-textarea': new URL('./node_modules/react-ink-textarea/dist/index.js', import.meta.url).pathname,
  } },
});
