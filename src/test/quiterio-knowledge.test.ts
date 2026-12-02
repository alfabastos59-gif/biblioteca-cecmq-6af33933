import { describe, expect, it } from 'vitest';
import { MISSION_KNOWLEDGE, missionContext } from '@/lib/quiterio-knowledge';
import { localQuiterioAnswer } from '@/lib/quiterio-local';

describe('Quitério v4 knowledge adapted to the installed library', () => {
  it('uses the seven installed 2D phases, not the archived five-phase 3D game', () => {
    expect(MISSION_KNOWLEDGE.phases).toEqual(['Fazenda', 'Milharal', 'Sertão', 'Floresta', 'Cidade à noite', 'Corredor da Escola', 'Corredor Lotado']);
    expect(missionContext()).toContain('7 fases');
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
});