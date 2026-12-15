import { createHash } from 'node:crypto';
import * as net from 'node:net';
import { afterEach, describe, expect, it } from 'vitest';
import { makeStore } from '../../src/core/store';
import { snoteWebsocketProvider } from '../../src/core/websocket-provider';

const GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

function textFrame(payload: string): Buffer {
  const data = Buffer.from(payload, 'utf8');
  const len = data.length;
  let header: Buffer;
  if (len < 126) {
    header = Buffer.from([0x81, len]);
  } else if (len < 65536) {
    header = Buffer.alloc(4);
    header[0] = 0x81;
    header[1] = 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x81;
    header[1] = 127;
    header.writeBigUInt64BE(BigInt(len), 2);
  }
  return Buffer.concat([header, data]);
}

async function rawServer() {
  const live = new Set<net.Socket>();
  const got: string[] = [];
  let sockRef: net.Socket | null = null;

  const server = net.createServer((sock) => {
    live.add(sock);
    sock.on('close', () => live.delete(sock));
    sock.on('error', () => {});

    let buf = Buffer.alloc(0);
    let upgraded = false;

    sock.on('data', (chunk) => {
      if (!upgraded) {
        buf = Buffer.concat([buf, chunk]);
        const end = buf.indexOf('\r\n\r\n');
        if (end < 0) return;
        upgraded = true;
        const head = buf.subarray(0, end).toString('latin1');
        const key = /sec-websocket-key:\s*(\S+)/i.exec(head)?.[1] ?? '';
        const accept = createHash('sha1').update(key + GUID).digest('base64');
        sockRef = sock;
        sock.write(
          `HTTP/1.1 101 Switching Protocols\r\n` +
            `Upgrade: websocket\r\n` +
            `Connection: Upgrade\r\n` +
            `Sec-WebSocket-Accept: ${accept}\r\n\r\n`
        );
        buf = Buffer.from(buf.subarray(end + 4));
        if (buf.length > 0) {
          parseFrames(buf);
        }
        return;
      }
      buf = Buffer.concat([buf, chunk]);
      parseFrames(buf);
    });

    function parseFrames(data: Buffer) {
      let offset = 0;
      while (data.length >= offset + 2) {
        const frameStart = offset;
        const opcode = data[offset] & 0x0f;
        const hasMask = (data[offset + 1] & 0x80) !== 0;
        let payloadLen = data[offset + 1] & 0x7f;
        offset += 2;

        if (payloadLen === 126) {
          if (data.length < offset + 2) { offset = frameStart; break; }
          payloadLen = data.readUInt16BE(offset);
          offset += 2;
        } else if (payloadLen === 127) {
          if (data.length < offset + 8) { offset = frameStart; break; }
          payloadLen = Number(data.readBigUInt64BE(offset));
          offset += 8;
        }

        if (hasMask) {
          if (data.length < offset + 4) { offset = frameStart; break; }
          offset += 4;
        }
        if (data.length < offset + payloadLen) { offset = frameStart; break; }

        const payload = data.subarray(offset, offset + payloadLen);
        offset += payloadLen;

        if (opcode === 0x01) {
          got.push(payload.toString('utf8'));
        }
      }
      buf = Buffer.from(data.subarray(offset));
    }
  });

  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  const port = typeof addr === 'object' && addr ? addr.port : 0;

  return {
    url: `ws://127.0.0.1:${port}`,
    live,
    got,
    sock: () => sockRef!,
    close: () =>
      new Promise<void>((resolve) => {
        for (const s of live) s.destroy();
        server.close(() => resolve());
      }),
  };
}

describe('snote socket malformed frame handling (#1402)', () => {
  let srv: Awaited<ReturnType<typeof rawServer>> | null = null;
  let store: ReturnType<typeof makeStore> | null = null;

  afterEach(async () => {
    store?.stopSync?.();
    store = null;
    if (srv) {
      await srv.close();
      srv = null;
    }
  });

  it('fails closed when listener throws on coalesced frames', async () => {
    srv = await rawServer();
    const socket = snoteWebsocketProvider(srv.url);
    const closeCodes: number[] = [];
    socket.onclose = (ev) => closeCodes.push(ev.code);

    let calls = 0;
    socket.onmessage = () => {
      calls++;
      throw new SyntaxError('bad frame');
    };

    const uncaught: Error[] = [];
    const onUncaught = (err: Error) => uncaught.push(err);
    process.on('uncaughtException', onUncaught);

    try {
      await expect
        .poll(() => srv!.live.size === 1, { timeout: 2500 })
        .toBe(true);
      await expect.poll(() => socket.readyState === socket.OPEN).toBe(true);

      srv.sock().write(Buffer.concat([textFrame('first'), textFrame('second')]));

      await expect
        .poll(() => srv!.live.size === 0 && closeCodes.length > 0, {
          timeout: 2500,
        })
        .toBe(true);

      expect(closeCodes).toEqual([1006]);
      expect(calls).toBe(1);
      expect(socket.readyState).toBe(socket.CLOSED);
      expect(uncaught.length).toBe(0);
    } finally {
      process.removeListener('uncaughtException', onUncaught);
    }
  });

  it('handles all 6 malformed Simperium frames without crashing', async () => {
    const payloads = [
      '0:i:garbage',
      '0:i:{"index":5}',
      '0:c:garbage',
      '0:c:{}',
      '0:c:null',
      '0:c:[null]',
    ];

    for (const payload of payloads) {
      srv = await rawServer();
      store = makeStore({
        sync: {
          appId: 'test-app',
          token: 'test-token',
          username: 'test@example.com',
          clientOptions: { url: srv.url },
          noteEditDelayMs: 10,
        },
      });

      try {
        await expect
          .poll(() => srv!.got.length > 0, { timeout: 2500 })
          .toBe(true);

        (store.client as { reconnect?: boolean }).reconnect = false;

        const uncaught: Error[] = [];
        const onUncaught = (err: Error) => uncaught.push(err);
        process.on('uncaughtException', onUncaught);

        try {
          srv.sock().write(textFrame(payload));

          await expect
            .poll(() => srv!.live.size, { timeout: 2500 })
            .toBe(0);

          expect(uncaught.length).toBe(0);
        } finally {
          process.removeListener('uncaughtException', onUncaught);
        }
      } finally {
        store.stopSync?.();
        store = null;
        await srv.close();
        srv = null;
      }
    }
  });
});