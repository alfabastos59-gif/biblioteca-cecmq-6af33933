import { describe, expect, it } from 'vitest';
import { matchesIndexedAuthor, matchesIndexedBook, rebuildSearchIndex } from '@/app/utils/searchIndex';
import type { Book } from '@/app/types';

const book = { id: 'book', title: 'Memórias Póstumas', author: 'Machado de Assis', category: 'Romance', synopsis: 'Uma história brasileira' } as Book;

describe('Indexação da busca', () => {
  it('reconstrói livros e autores sem modificar os cadastros', () => {
    const authors = [{ id: 'author', name: 'Conceição Evaristo' }];
    const before = JSON.stringify({ book, authors });
    expect(rebuildSearchIndex([book], authors)).toEqual({ books: 1, authors: 1 });
    expect(JSON.stringify({ book, authors })).toBe(before);
    expect(matchesIndexedAuthor(authors[0] ?? { id: '', name: '' }, 'CONCEICAO')).toBe(true);
    expect(matchesIndexedBook(book, 'memorias machado')).toBe(true);
  });
  it('atualiza o texto quando um cadastro muda após a indexação', () => {
    rebuildSearchIndex([book], []);
    const changed = { ...book, title: 'Dom Casmurro' };
    expect(matchesIndexedBook(changed, 'dom casmurro')).toBe(true);
    expect(matchesIndexedBook(changed, 'memorias')).toBe(false);
  });
});