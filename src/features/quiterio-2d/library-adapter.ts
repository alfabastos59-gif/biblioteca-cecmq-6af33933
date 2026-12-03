import type { AuthorItem, Book, Loan, Student } from '@/app/types';

export interface GameProgress {
  pts: number;
  done: Record<string, number>;
  bonus: number;
  unlocked: number;
}

export const emptyProgress = (): GameProgress => ({ pts: 0, done: {}, bonus: 0, unlocked: 1 });
export const progressKey = (student: Student) => `bmq_quiterio_2d_${student.id}`;
const normalize = (value: string) => value.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');

export function findGameStudent(students: Student[], code: string) {
  const clean = normalize(code);
  if (!clean) return undefined;
  const matches = students.filter(student => normalize(student.studentCode || '') === clean || normalize(student.registration || '') === clean);
  return matches.length === 1 ? matches[0] : undefined;
}

export function gameLibraryData(books: Book[], loans: Loan[], student: Student, authors: AuthorItem[] = []) {
  const knownBooks = new Set(books.map(book => book.id));
  const studentLoans = loans.filter(loan => loan.studentId ? loan.studentId === student.id : Boolean(student.studentCode && normalize(loan.studentCode || '') === normalize(student.studentCode)));
  const returned = new Set(studentLoans.filter(loan => loan.status === 'devolvido' || loan.actualReturnDate).map(loan => loan.bookId));
  const pending = new Set(studentLoans.filter(loan => loan.status !== 'devolvido' && !loan.actualReturnDate).map(loan => loan.bookId));
  return {
    student: { name: student.name, h: student.id, books: [...returned].filter(id => knownBooks.has(id)), pend: [...pending].filter(id => knownBooks.has(id)) },
    books: books.map(book => ({ id: book.id, t: book.title, a: book.author, c: book.category, y: book.year, u: book.publisher, s: book.synopsis, cv: book.cover })),
    authors: authors.filter(author => author.active !== false).map(author => ({ n: author.name, m: true, r: author.role || '', p: author.period || '', q: author.featuredQuote })),
  };
}

export function parseProgress(value: unknown): GameProgress | undefined {
  if (!value || typeof value !== 'object') return undefined;
  const item = value as Record<string, unknown>;
  const pts = item['pts'], bonus = item['bonus'], unlocked = item['unlocked'], done = item['done'];
  if (typeof pts !== 'number' || !Number.isSafeInteger(pts) || pts < 0 || typeof bonus !== 'number' || !Number.isSafeInteger(bonus) || bonus < 0 || typeof unlocked !== 'number' || !Number.isInteger(unlocked) || unlocked < 1 || unlocked > 8 || !done || typeof done !== 'object' || Array.isArray(done)) return undefined;
  const entries = Object.entries(done);
  if (entries.some(([key, stars]) => !/^(b|c|mix)/.test(key) || typeof stars !== 'number' || !Number.isInteger(stars) || stars < 0 || stars > 3)) return undefined;
  // Preserve scores from the former seven-phase game, with 6 marking completion.
  return { pts, bonus, unlocked: Math.min(unlocked, 6), done: Object.fromEntries(entries) };
}