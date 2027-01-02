import { describe, expect, it } from 'vitest';
import { MISSION_KNOWLEDGE, missionContext } from '@/lib/quiterio-knowledge';
import { localQuiterioAnswer } from '@/lib/quiterio-local';
import { podeResponderLocalSemIA } from '@/lib/prompt-quiterio';

describe('Quitério v4 knowledge adapted to the installed library', () => {
  it('keeps only phases one through five after removing phases six and seven', () => {
    expect(MISSION_KNOWLEDGE.phases).toEqual(['Fazenda', 'Milharal', 'Sertão', 'Floresta', 'Cidade à noite']);
    expect(MISSION_KNOWLEDGE.phases).toHaveLength(5);
  });
  it('describes the current ten-point quiz answer instead of legacy 100-point scoring', () => {
    expect(MISSION_KNOWLEDGE.pointsPerAnswer).toBe(10);
    expect(localQuiterioAnswer('Quantos pontos ganho na Missão?', [])).toContain('10 pontos');
  });
  it('uses institutional knowledge and understands follow-up questions without AI', () => {
    const answer = localQuiterioAnswer('Quem criou o aplicativo?', []);
    expect(answer).toContain('alunos do Educa Mais Bahia');
    expect(localQuiterioAnswer('Em que ano?', [], [], answer)).toContain('2026');
  });
  it('uses historical knowledge and understands the subject of a follow-up question', () => {
    const answer = localQuiterioAnswer('Quem foi Maria Quitéria?', []);
    expect(answer).toContain('Independência');
    expect(localQuiterioAnswer('Onde ela nasceu?', [], [], answer)).toContain('São José de Itapororocas');
  });
  it('recommends only available live catalogue entries, never the archived catalogue', () => {
    const reply = localQuiterioAnswer('Quero aventura', [{ title: 'Aventura real', author: 'Autora atual', category: 'Aventura', availableCopies: 1, synopsis: 'Uma aventura no campo' }, { title: 'Aventura emprestada', author: 'Outro autor', category: 'Aventura', availableCopies: 0, synopsis: 'Aventura' }]);
    expect(reply).toContain('Aventura real');
    expect(reply).not.toContain('Aventura emprestada');
  });
  it('answers how to borrow a book locally instead of searching synopses', () => {
    const books = [{ title: 'Livro de coleta', author: 'Autora', category: 'Ciências', availableCopies: 1, synopsis: 'pegar emprestado e coleta seletiva' }];
    for (const question of [
      'Como faço para pegar um livro emprestado?',
      'como pego um livro emprestado?',
      'como faço um empréstimo?',
      'quero pegar um livro emprestado',
      'como faço para pegar um livro?',
    ]) {
      const answer = localQuiterioAnswer(question, books);
      expect(answer).toContain('Catálogo');
      expect(answer).toContain('2 livros');
      expect(answer).toContain('7 a 14 dias');
      expect(answer).toContain('+7 dias');
      expect(answer).not.toContain('coleta seletiva');
      expect(podeResponderLocalSemIA([{ role: 'user', content: question }])).toBe(true);
    }
  });
  it('keeps loan deadline and renewal on the history answer', () => {
    expect(localQuiterioAnswer('qual o prazo de empréstimo?', [])).toContain('Meu Histórico');
    expect(localQuiterioAnswer('como renovo um livro?', [])).toContain('Renovar +7 dias');
  });
  it('keeps real catalogue searches out of the loan answer', () => {
    const books = [
      { title: 'Aventura real', author: 'Autora atual', category: 'Aventura', availableCopies: 1, synopsis: 'Uma aventura no campo' },
      { title: 'Dom Casmurro', author: 'Machado de Assis', category: 'Romance', availableCopies: 2, synopsis: 'Bentinho e Capitu' },
    ];
    expect(localQuiterioAnswer('quero um livro de aventura', books)).toContain('Aventura real');
    expect(localQuiterioAnswer('quero pegar um livro de aventura', books)).toContain('Aventura real');
    expect(localQuiterioAnswer('tem Dom Casmurro?', books)).toContain('Dom Casmurro');
    expect(localQuiterioAnswer('livros mais lidos', books)).not.toContain('Passo a passo');
  });
});