import { describe, expect, it } from 'vitest';
import { speechChunks } from '@/lib/quiterio-speech';
describe('Quitério spoken answers', () => {
  it('keeps the entire answer when Fish Audio accepts at most 1200 characters', () => {
    const text = 'Leia este livro de aventura. '.repeat(120).trim();
    const chunks = speechChunks(text);
    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks.every(chunk => chunk.length <= 1200)).toBe(true);
    expect(chunks.join(' ')).toBe(text);
  });
});