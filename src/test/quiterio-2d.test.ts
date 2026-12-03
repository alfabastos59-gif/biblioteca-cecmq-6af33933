import { describe, expect, it } from 'vitest';
import { emptyProgress, findGameStudent, gameLibraryData, parseProgress, progressKey } from '@/features/quiterio-2d/library-adapter';
import type { Book, Loan, Student } from '@/app/types';

const student: Student = { id: 'student-one', name: 'Leitora', studentCode: 'AL-2026', class: '8A', email: 'private@example.test' };
const books = ['read', 'pending', 'other'].map(id => ({ id, title: id, author: 'Autora', year: 2020 })) as Book[];
const loans = [
  { studentId: student.id, bookId: 'read', status: 'devolvido' },
  { studentId: student.id, bookId: 'pending', status: 'ativo' },
  { studentId: 'another-student', studentCode: student.studentCode, bookId: 'other', status: 'devolvido' },
] as Loan[];

describe('Imported 2D game library bridge', () => {
  it('uses the library student code instead of archived identities', () => {
    expect(findGameStudent([student], ' al-2026 ')).toBe(student);
    expect(findGameStudent([student], 'unknown')).toBeUndefined();
  });
  it('offers returned books and separates outstanding loans without matching another owner', () => {
    const result = gameLibraryData(books, loans, student);
    expect(result.student.books).toEqual(['read']);
    expect(result.student.pend).toEqual(['pending']);
    expect(result.student).not.toHaveProperty('email');
    expect(result.student).not.toHaveProperty('studentCode');
  });
  it('preserves earned points and bonuses when migrating past removed phases', () => {
    expect(parseProgress({ pts: 350, bonus: 2, done: { bread: 3 }, unlocked: 8 })).toEqual({ pts: 350, bonus: 2, done: { bread: 3 }, unlocked: 6 });
    expect(parseProgress({ ...emptyProgress(), unlocked: 5 })?.unlocked).toBe(5);
  });
  it('keeps progress isolated per student and rejects corrupt game progress', () => {
    expect(progressKey(student)).not.toEqual(progressKey({ ...student, id: 'another-student' }));
    expect(parseProgress({ ...emptyProgress(), pts: 50, unlocked: 7 })).toEqual({ pts: 50, done: {}, bonus: 0, unlocked: 6 });
    expect(parseProgress({ ...emptyProgress(), pts: -50 })).toBeUndefined();
    expect(parseProgress({ ...emptyProgress(), unlocked: 9 })).toBeUndefined();
  });
});