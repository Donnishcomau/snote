/**
 * Contract: snote's blog send against a saved copy of Skryf's published API description.
 * The fixture test/fixtures/skryf-openapi.json is the document served at
 * https://skryf.art/api/v1/openapi.json, saved byte for byte on 2026-12-10 (sha256
 * 4a8d065ac026779461ce7732d19eb30a599e638b9f8984bf5ef542cd97be5a2c). To refresh it, fetch that address
 * by hand, save the reply over the fixture and run this file; a failure means Skryf changed the
 * draft endpoint and the blog send needs a look. Nothing here uses the network: the requests go to
 * a server on 127.0.0.1 that answers as the saved description says.
 */
import * as fs from 'node:fs';
import * as http from 'node:http';
import * as path from 'node:path';
import type { AddressInfo } from 'node:net';
import { afterEach, describe, expect, it } from 'vitest';

import { BlogUserError, postBlogDraft } from '../../src/core/blog-client';

type Schema = {
  type?: string;
  const?: unknown;
  format?: string;
  maxLength?: number;
  properties?: Record<string, Schema>;
  required?: string[];
};
type Operation = {
  requestBody: { content: { 'application/json': { schema: Schema } } };
  responses: Record<string, { description?: string; content?: { 'application/json': { schema: Schema } } }>;
};
const SPEC = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'test', 'fixtures', 'skryf-openapi.json'), 'utf8')) as {
  security: Array<Record<string, unknown>>;
  components: { securitySchemes: Record<string, { type: string; scheme: string }> };
  paths: Record<string, { post?: Operation }>;
};
const PATH = '/api/agent/posts';
const OP = SPEC.paths[PATH].post as Operation;
const BODY_SCHEMA = OP.requestBody.content['application/json'].schema;

interface Seen {
  method: string;
  url: string;
  headers: http.IncomingHttpHeaders;
  body: Record<string, unknown>;
}
const servers: http.Server[] = [];
afterEach(() => {
  for (const s of servers.splice(0)) s.close();
});

/** A 127.0.0.1 server that records the request and answers with `reply`. */
async function serve(reply: { status: number; headers?: Record<string, string>; body?: unknown }): Promise<{ origin: string; seen: Seen[] }> {
  const seen: Seen[] = [];
  const server = http.createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on('data', (c: Buffer) => chunks.push(c));
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      seen.push({ method: req.method ?? '', url: req.url ?? '', headers: req.headers, body: JSON.parse(raw) as Record<string, unknown> });
      res.writeHead(reply.status, reply.headers ?? {});
      res.end(reply.body === undefined ? undefined : JSON.stringify(reply.body));
    });
  });
  servers.push(server);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  return { origin: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, seen };
}

/** The `{"error":...,"key":...}` bodies a response description of the saved document spells out. */
const describedBodies = (status: string): Array<{ error: string; key: string }> =>
  (OP.responses[status].description ?? '').match(/\{"error":"(?:[^"\\]|\\.)*","key":"(?:[^"\\]|\\.)*"\}/g)?.map((t) => JSON.parse(t) as { error: string; key: string }) ?? [];

/** A reply for the 201 schema: every property it names, a value of its own type. */
const created = (): Record<string, unknown> => {
  const props = OP.responses['201'].content?.['application/json'].schema.properties ?? {};
  const out: Record<string, unknown> = {};
  for (const [name, s] of Object.entries(props)) {
    out[name] = s.const !== undefined ? s.const : s.format === 'uuid' ? '3f6c2d1e-8b7a-4c55-9d0e-2a1b4c6d8e90' : name === 'url' ? '/write/abc' : `x-${name}`;
  }
  return out;
};

const send = (origin: string) => postBlogDraft({ origin, token: 'tok-1', title: 'Hello', markdown: 'body text' });

describe('snote blog send against the saved Skryf API description', () => {
  it("1: WHEN the saved document is read THEN `/api/agent/posts` has a POST whose body requires `draft`, `title` and `markdown` with `draft` fixed to true, whose documented answers are exactly `201`, `401`, `422` and `429`, and the key is sent as a bearer token", () => {
    expect(BODY_SCHEMA.required).toEqual(['draft', 'title', 'markdown']);
    expect(BODY_SCHEMA.properties?.draft?.const).toBe(true);
    expect(Object.keys(OP.responses).sort()).toEqual(['201', '401', '422', '429']);
    expect(SPEC.components.securitySchemes.apiKey).toEqual(expect.objectContaining({ type: 'http', scheme: 'bearer' }));
    expect(SPEC.security).toEqual([{ apiKey: [] }]);
  });

  it("2: WHEN `postBlogDraft` sends title `Hello`, markdown `body text` and token `tok-1` THEN one POST reaches `/api/agent/posts` with the header `Bearer tok-1` and a JSON body that holds every field the document requires, no field it does not list, `draft` equal to true and a title within its `maxLength`", async () => {
    const { origin, seen } = await serve({ status: 201, body: created() });
    await send(origin);
    expect(seen).toHaveLength(1);
    expect(seen[0].method).toBe('POST');
    expect(seen[0].url).toBe(PATH);
    expect(seen[0].headers.authorization).toBe('Bearer tok-1');
    expect(seen[0].headers['content-type']).toContain('application/json');
    const listed = Object.keys(BODY_SCHEMA.properties ?? {});
    for (const key of BODY_SCHEMA.required ?? []) expect(Object.keys(seen[0].body)).toContain(key);
    for (const key of Object.keys(seen[0].body)) expect(listed).toContain(key);
    expect(seen[0].body.draft).toBe(true);
    expect(typeof seen[0].body.title).toBe('string');
    expect((seen[0].body.title as string).length).toBeLessThanOrEqual(BODY_SCHEMA.properties?.title?.maxLength ?? 0);
    expect(seen[0].body.markdown).toBe('body text');
  });

  it("3: WHEN the server answers `201` with the properties the document lists for it (`id`, `slug`, `title`, `state`, `url` with `url` a path) THEN `postBlogDraft` resolves with that `id` and the `url` joined to the origin", async () => {
    const reply = created();
    expect(Object.keys(reply)).toEqual(['id', 'slug', 'title', 'state', 'url']);
    const { origin } = await serve({ status: 201, body: reply });
    const result = await send(origin);
    expect(result).toEqual({ id: reply.id, url: `${origin}/write/abc` });
  });

  it('4: WHEN the server answers `401` THEN `postBlogDraft` rejects with a `BlogUserError` whose message is `unauthorized`', async () => {
    const { origin } = await serve({ status: 401 });
    const err = await send(origin).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(BlogUserError);
    expect((err as Error).message).toBe('unauthorized');
  });

  it('5: WHEN the server answers `422` with the body the document spells out for it THEN `postBlogDraft` rejects with a plain `Error` (not a `BlogUserError`) whose message is that body\'s `error` text', async () => {
    const bodies = describedBodies('422');
    expect(bodies).toHaveLength(1);
    const { origin } = await serve({ status: 422, body: bodies[0] });
    const err = await send(origin).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(Error);
    expect(err).not.toBeInstanceOf(BlogUserError);
    expect((err as Error).message).toBe(bodies[0].error);
  });

  it('6: WHEN the server answers `429` with a `Retry-After` of 30 seconds, and again with the 50-drafts body the document spells out and no `Retry-After` THEN both reject with a `BlogUserError`, the first with the message `rate limited`', async () => {
    const quota = describedBodies('429');
    expect(quota).toHaveLength(1);
    expect(OP.responses['429'] && 'headers' in OP.responses['429']).toBe(true);
    const throttled = await serve({ status: 429, headers: { 'Retry-After': '30' } });
    const first = await send(throttled.origin).catch((e: unknown) => e);
    expect(first).toBeInstanceOf(BlogUserError);
    expect((first as Error).message).toBe('rate limited');
    const full = await serve({ status: 429, body: quota[0] });
    expect(await send(full.origin).catch((e: unknown) => e)).toBeInstanceOf(BlogUserError);
  });
});
