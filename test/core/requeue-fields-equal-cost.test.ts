import { describe, it, expect } from 'vitest';
import { noteFieldsEqual } from '../../src/core/requeue';
import { makeNote } from '../tui/fixtures';

describe('noteFieldsEqual (#1401)', () => {
  it('returns true for identical content', () => {
    const a = makeNote('n1', 'hello');
    const b = makeNote('n2', 'hello');
    expect(noteFieldsEqual(a, b)).toBe(true);
  });

  it('returns false for different content', () => {
    const a = makeNote('n1', 'hello');
    const b = makeNote('n2', 'world');
    expect(noteFieldsEqual(a, b)).toBe(false);
  });

  it('treats deleted=false and deleted=undefined as equal', () => {
    const a = makeNote('n1', 'x', { deleted: false });
    const b: Partial<typeof a> = { content: 'x', deleted: undefined };
    expect(noteFieldsEqual(a, b)).toBe(true);
  });

  it('returns false when deleted differs (false vs true)', () => {
    const a = makeNote('n1', 'x', { deleted: false });
    const b = makeNote('n2', 'x', { deleted: true });
    expect(noteFieldsEqual(a, b)).toBe(false);
  });

  it('returns true for tags in different orders', () => {
    const a = makeNote('n1', 'x', { tags: ['alpha', 'beta', 'gamma'] });
    const b = makeNote('n2', 'x', { tags: ['gamma', 'alpha', 'beta'] });
    expect(noteFieldsEqual(a, b)).toBe(true);
  });

  it('returns true for duplicate tags (set semantics)', () => {
    const a = makeNote('n1', 'x', { tags: ['a', 'b', 'a'] });
    const b = makeNote('n2', 'x', { tags: ['a', 'b'] });
    expect(noteFieldsEqual(a, b)).toBe(true);
  });

  it('handles missing b.tags gracefully', () => {
    const a = makeNote('n1', 'x', { tags: [] });
    const b: Partial<typeof a> = { content: 'x' };
    expect(noteFieldsEqual(a, b)).toBe(true);
  });

  it('handles missing b.systemTags gracefully', () => {
    const a = makeNote('n1', 'x');
    const b: Partial<typeof a> = { content: 'x' };
    expect(noteFieldsEqual(a, b)).toBe(true);
  });

  it('returns false for distinct tags of equal length', () => {
    const a = makeNote('n1', 'x', { tags: ['aaa', 'bbb'] });
    const b = makeNote('n2', 'x', { tags: ['ccc', 'ddd'] });
    expect(noteFieldsEqual(a, b)).toBe(false);
  });

  it('returns false when systemTags differ', () => {
    const a = makeNote('n1', 'x', { pinned: true });
    const b = makeNote('n2', 'x', { markdown: true });
    expect(noteFieldsEqual(a, b)).toBe(false);
  });

  it('compares 20k tags in linear time (< 500ms)', () => {
    const tags = Array.from({ length: 20_000 }, (_, i) => `tag-${i}`);
    const sysTags = Array.from({ length: 20_000 }, (_, i) => `sys-${i}`) as any;

    const a = makeNote('n1', 'x', { tags });
    (a as any).systemTags = sysTags;

    const b = makeNote('n2', 'x', { tags: [...tags] });
    (b as any).systemTags = [...sysTags];

    const start = performance.now();
    const result = noteFieldsEqual(a, b);
    const elapsed = performance.now() - start;

    expect(result).toBe(true);
    expect(elapsed).toBeLessThan(500);
  });

  it('detects a distinct tag at index 19999 in linear time (< 500ms)', () => {
    const tags = Array.from({ length: 20_000 }, (_, i) => `tag-${i}`);
    const sysTags = Array.from({ length: 20_000 }, (_, i) => `sys-${i}`) as any;

    const a = makeNote('n1', 'x', { tags });
    (a as any).systemTags = sysTags;

    const bTags = [...tags];
    bTags[19_999] = 'DIFFERENT';
    const b = makeNote('n2', 'x', { tags: bTags });
    (b as any).systemTags = [...sysTags];

    const start = performance.now();
    const result = noteFieldsEqual(a, b);
    const elapsed = performance.now() - start;

    expect(result).toBe(false);
    expect(elapsed).toBeLessThan(500);
  });
});