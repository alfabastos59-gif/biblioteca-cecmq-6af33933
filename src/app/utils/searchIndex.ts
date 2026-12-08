import type { Book } from '../types';

type AuthorName = { id: string; name: string };
const entries = new Map<string, { source: string; text: string }>();

export function normalizeSearch(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/\s+/g, ' ');
}

function indexedText(key: string, source: string): string {
  const existing = entries.get(key);
  if (existing?.source === source) return existing.text;
  const text = normalizeSearch(source);
  entries.set(key, { source, text });
  return text;
}

function matches(text: string, query: string): boolean {
  return normalizeSearch(query).split(' ').filter(Boolean).every(term => text.includes(term));
}

export function matchesIndexedAuthor(author: AuthorName, query: string): boolean {
  return matches(indexedText(`author:${author.id}`, author.name), query);
}

export function matchesIndexedBook(book: Pick<Book, 'id' | 'title' | 'author' | 'category' | 'synopsis'>, query: string, includeSynopsis = true): boolean {
  const source = [book.title, book.author, book.category, ...(includeSynopsis ? [book.synopsis] : [])].filter(Boolean).join(' ');
  return matches(indexedText(`book:${book.id}:${includeSynopsis}`, source), query);
}

export function rebuildSearchIndex(books: Book[], authors: AuthorName[]) {
  entries.clear();
  books.forEach(book => {
    matchesIndexedBook(book, '');
    matchesIndexedBook(book, '', false);
  });
  authors.forEach(author => matchesIndexedAuthor(author, ''));
  return { books: books.length, authors: authors.length };
}