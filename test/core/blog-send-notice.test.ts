import { createServer } from 'node:net';
import type { AddressInfo } from 'node:net';
import { describe, expect, it } from 'vitest';

import { blogSendFailureNotice } from '../../src/core/blog-send';
import { boundedRequest } from '../../src/core/bounded-request';

describe('blog send failure notice', () => {
  it('16: WHEN boundedRequest to a closed 127.0.0.1 port rejects and blogSendFailureNotice gets that error with origin https://localhost:1 THEN it returns "send to blog failed"', async () => {
    const server = createServer();
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address() as AddressInfo;
    await new Promise<void>((resolve, reject) => server.close((err) => (err ? reject(err) : resolve())));
    const error = await boundedRequest(`http://127.0.0.1:${port}/x`, { method: 'GET' }, { timeoutMs: 1000 }).then(
      () => null,
      (reason: unknown) => reason,
    );
    expect(error).toBeInstanceOf(Error);
    expect((error as Error).message).toContain('127.0.0.1');
    expect(blogSendFailureNotice(error, 'https://localhost:1')).toBe('send to blog failed');
  });
});
