import { LIBRARY_RULES } from '@/app/utils/libraryRules';

export const norm = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// Describes the installed 2D engine, not the different 3D game in the v4 archive.
export const MISSION_KNOWLEDGE = {
  phases: ['Fazenda', 'Milharal', 'Sertão', 'Floresta', 'Cidade à noite', 'Corredor da Escola', 'Corredor Lotado'],
  maxBooks: 5, bookQuestions: 4, surpriseQuestions: 6, hearts: 3, pointsPerAnswer: 10,
  phaseReward: 50,
} as const;

export function missionContext() {
  const m = MISSION_KNOWLEDGE;
  return `Missão Quitério é o jogo 2D Gatinho de Óculos desta biblioteca. Entre na aba Missão Quitério com seu código individual, nunca compartilhe o código no chat. O progresso é local por aluno e os pontos entram no ranking existente.
Leia e devolva o livro para liberar seu desafio; livros ainda em posse não liberam desafios. Aparecem até ${m.maxBooks} livros devolvidos, com até ${m.bookQuestions} perguntas por livro quando há dados suficientes. Com mais de um livro aparece o Desafio Surpresa, com até ${m.surpriseQuestions} perguntas sobre os livros. Sem livros devolvidos, treine nos seis temas literários.
Cada desafio começa com ${m.hearts} corações e cada acerto dá ${m.pointsPerAnswer} pontos. As estrelas são de 0 a 3: metade de acertos dá 1, pelo menos 75% dá 2 e todos os acertos dão 3. Melhorar a nota para ao menos uma estrela em desafio de livro ou Surpresa dá um bônus; os temas de treino não dão bônus.
Um bônus permite jogar uma fase. Concluir uma fase consome um bônus, libera a próxima e dá ${m.phaseReward} pontos. São ${m.phases.length} fases: ${m.phases.join('; ')}. Na Floresta há tratores e miado sônico; na Cidade à noite resgate Puff. Testar fases não gasta bônus nem salva progresso.
Use setas ou A/D para mover, Espaço para pular, Shift para correr, Z/F para patada, X para miado sônico quando disponível e ESC para pausar. No celular use os botões de toque. Não afirme haver câmera 3D, limite de 20 minutos ou cinco tentativas no jogo 2D.
Este assistente não verifica códigos, não consulta progresso privado, não dá pontos e não realiza ações no jogo.`;
}

export function libraryContext() {
  return `Empréstimos: até ${LIBRARY_RULES.maxLoans} livros simultâneos, prazo entre ${LIBRARY_RULES.minLoanDays} e ${LIBRARY_RULES.maxLoanDays} dias corridos. Renovação em Meu Histórico ou presencial, acrescentando ${LIBRARY_RULES.renewalDays} dias ao prazo atual. Consulte Catálogo para disponibilidade e solicitação. Nunca afirme realizar empréstimos, renovações ou consultar dados privados nesta conversa.`;
}