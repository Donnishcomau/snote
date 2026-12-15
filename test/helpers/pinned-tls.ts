/**
 * A per-case TLS certificate for 127.0.0.1 stand-ins and a fetch that trusts only it (#1019).
 *
 * Tests that need an https stand-in on 127.0.0.1 create a fresh self-signed certificate with
 * makePinnedCert(), serve it, and install pinnedFetch(cert) as the global fetch for the case.
 * Certificate checks stay on explicitly (`rejectUnauthorized: true`) so an ambient shell switch
 * cannot disable them, only the case's own certificate is trusted (`ca: [ca]`, no system roots),
 * and nothing is written to process.env (enforced by test/structure/no-tls-disable.test.ts).
 * proof: test/structure/pinned-tls.test.ts
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { request } from 'node:https';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { vi } from 'vitest';

export interface PinnedCert {
  key: Buffer;
  cert: Buffer;
}

/** Generate a fresh EC P-256 key and one-day self-signed certificate for IP 127.0.0.1. */
export function makePinnedCert(): PinnedCert {
  const dir = mkdtempSync(join(tmpdir(), 'snote-pinned-tls-'));
  try {
    const keyPath = join(dir, 'key.pem');
    const certPath = join(dir, 'cert.pem');
    execFileSync('openssl', [
      'req', '-x509', '-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:prime256v1',
      '-keyout', keyPath, '-out', certPath, '-days', '1', '-nodes', '-subj', '/CN=127.0.0.1',
      '-addext', 'subjectAltName=IP:127.0.0.1',
    ], { stdio: 'ignore' });
    return { key: readFileSync(keyPath), cert: readFileSync(certPath) };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function toRequestBody(body: RequestInit['body']): string | Uint8Array | undefined {
  if (body === undefined || body === null) return undefined;
  if (typeof body === 'string' || body instanceof Uint8Array) return body;
  throw new TypeError('pinned fetch: only a string or byte body is supported');
}

/** Reject the way Node's fetch rejects: AbortError as-is, other network/TLS errors as TypeError('fetch failed', { cause }). */
function toFetchError(err: Error): Error {
  return err.name === 'AbortError' ? err : new TypeError('fetch failed', { cause: err });
}

/**
 * A fetch implementation for https URLs that trusts only `ca` (no system CA roots).
 * Honours method, headers, string/byte bodies, and AbortSignal; fails 3xx unless redirect is 'manual'.
 */
export function pinnedFetch(ca: Buffer): typeof fetch {
  return (input, init) => new Promise<Response>((resolve, reject) => {
    const url = new URL(input instanceof Request ? input.url : String(input));
    if (url.protocol !== 'https:') {
      reject(new TypeError(`pinned fetch: https only, got ${url.protocol}`));
      return;
    }
    const body = toRequestBody(init?.body);
    const req = request(url, {
      method: init?.method ?? 'GET',
      headers: Object.fromEntries(new Headers(init?.headers).entries()),
      rejectUnauthorized: true,
      ca: [ca],
      agent: false,
      signal: init?.signal ?? undefined,
    }, (res) => {
      const status = res.statusCode ?? 0;
      if (status >= 300 && status < 400 && init?.redirect !== 'manual') {
        res.resume();
        reject(toFetchError(new Error(`pinned fetch: redirect ${status}`)));
        return;
      }
      const chunks: Buffer[] = [];
      res.on('data', (chunk: Buffer) => chunks.push(chunk));
      res.on('error', (err) => reject(toFetchError(err)));
      res.on('end', () => {
        const headers = new Headers();
        for (const [key, value] of Object.entries(res.headers)) {
          if (value !== undefined) headers.set(key, Array.isArray(value) ? value.join(', ') : value);
        }
        const empty = status === 204 || status === 304 || chunks.length === 0;
        resolve(new Response(empty ? null : Buffer.concat(chunks), { status, headers }));
      });
    });
    req.on('error', (err) => reject(toFetchError(err)));
    if (body !== undefined) req.write(body);
    req.end();
  });
}

/** Stub global fetch with pinnedFetch(ca); returns the cleanup callback that restores globals. */
export function installPinnedFetch(ca: Buffer): () => void {
  vi.stubGlobal('fetch', pinnedFetch(ca));
  return () => {
    vi.unstubAllGlobals();
  };
}
