/**
 * #1057: loadToken was shortened to pay the start bytes of the kept-changes notice. Its answers stay the same for every
 * shape of `auth.json`: null unless the file parses to an object with a string `email` and a string `token`, and
 * `server` only when it is a string; nothing else from the file is returned.
 */
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

import { loadToken } from '../../src/core/token';

const dirs: string[] = [];
afterEach(() => {
  for (const d of dirs.splice(0)) fs.rmSync(d, { recursive: true, force: true });
});
const withAuth = (text: string | null): string => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'load-token-shapes-'));
  dirs.push(dir);
  if (text === null) fs.mkdirSync(path.join(dir, 'auth.json'));
  else fs.writeFileSync(path.join(dir, 'auth.json'), text);
  return dir;
};

describe('#1057 loadToken answers the same for every auth.json shape', () => {
  it('1: (pass-on-old) WHEN auth.json is `null`, `[]`, `"x"`, `1`, `true`, `{"email":"a@b.co"}`, `{"token":"t"}`, `{"email":1,"token":"t"}`, `{"email":"a@b.co","token":null}`, `{"__proto__":{"email":"a@b.co","token":"t"}}`, `{` or a folder THEN loadToken resolves `null` for each', async () => {
    const nulls: Array<string | null> = [
      'null',
      '[]',
      '"x"',
      '1',
      'true',
      '{"email":"a@b.co"}',
      '{"token":"t"}',
      '{"email":1,"token":"t"}',
      '{"email":"a@b.co","token":null}',
      '{"__proto__":{"email":"a@b.co","token":"t"}}',
      '{',
      null,
    ];
    for (const text of nulls) expect({ text, got: await loadToken(withAuth(text)) }).toEqual({ text, got: null });
  });

  it('2: (pass-on-old) WHEN auth.json is `{"email":"a@b.co","token":"t","x":1}`, the same with `"server":2`, and the same with `"server":"wss://h.example"` THEN loadToken resolves `{ email: \'a@b.co\', token: \'t\' }` twice (no `x`, no `server`) and then the same with `server: \'wss://h.example\'`', async () => {
    expect(await loadToken(withAuth('{"email":"a@b.co","token":"t","x":1}'))).toStrictEqual({ email: 'a@b.co', token: 't' });
    expect(await loadToken(withAuth('{"email":"a@b.co","token":"t","x":1,"server":2}'))).toStrictEqual({ email: 'a@b.co', token: 't' });
    expect(await loadToken(withAuth('{"email":"a@b.co","token":"t","x":1,"server":"wss://h.example"}'))).toStrictEqual({
      email: 'a@b.co',
      token: 't',
      server: 'wss://h.example',
    });
  });
});
