import { z } from 'zod';
import { localQuiterioAnswer } from './quiterio-local';
import { cleanReply } from './assistant-response';
import { respostaConversaDireta } from './conversa-direta';
import { removerConselhos, respostaComConselho } from './conselhos-escola';
import { classificarTema, montarInstrucoes, podeResponderLocalSemIA, type MensagemTema } from './prompt-quiterio';
import { libraryContext, missionContext } from './quiterio-knowledge';
import { contextoMariaQuiteria } from './maria-quiteria';
import { contextoSobreProjeto } from './sobre-projeto';
import type { CatalogEntry } from './quiterio-local';

// The public assistant never accepts private student records or credentials.
export const quiterioInput = z.object({
  messages: z.array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().min(1).max(20000) }).strict()).min(1).max(20),
  books: z.array(z.object({ title: z.string().max(500), author: z.string().max(500), category: z.string().max(200), availableCopies: z.number().finite().min(0), synopsis: z.string().max(1000) }).strict()).max(5000),
}).strict();

export function localThematicReply(messages: MensagemTema[], books: CatalogEntry[]) {
  const question = messages.at(-1)?.content ?? '';
  const social = respostaConversaDireta(question);
  if (social) return cleanReply(social);
  const topic = classificarTema(messages);
  if (!topic.missao && !topic.maria && !topic.projeto && !topic.biblioteca) return undefined;
  const previous = messages.slice(0, -1).map(m => removerConselhos(m.content)).join(' ');
  const answer = localQuiterioAnswer(question, books, [], previous);
  return respostaComConselho(cleanReply(answer), messages.filter(m => m.role === 'assistant').at(-1)?.content ?? '');
}

export function immediateReply(messages: MensagemTema[], books: CatalogEntry[]) {
  const social = respostaConversaDireta(messages.at(-1)?.content ?? '');
  if (social) return cleanReply(social);
  return podeResponderLocalSemIA(messages) ? localThematicReply(messages, books) : undefined;
}

const norm = (v: string) => v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/**
 * Catálogo vivo, mas enxuto no prompt: só os livros mais relevantes para a
 * pergunta (título/autor/categoria/sinopse), no máximo 40, sinopse curta.
 * Antes iam até 5.000 livros inteiros por pergunta.
 */
export function acervoFiltrado(messages: MensagemTema[], books: CatalogEntry[], limite = 40) {
  const pergunta = norm(messages.filter(m => m.role === 'user').at(-1)?.content ?? '');
  const termos = [...new Set(pergunta.split(/\W+/).filter(t => t.length > 3))];
  const pontuados = books.map(book => {
    const hay = norm(`${book.title} ${book.author} ${book.category} ${book.synopsis}`);
    const titulo = norm(book.title);
    let score = termos.filter(t => hay.includes(t)).length;
    if (pergunta.includes(titulo) && titulo.length > 3) score += 5;
    if (book.availableCopies > 0) score += 0.5;
    return { book, score };
  }).sort((a, b) => b.score - a.score);
  const relevantes = pontuados.filter(p => p.score > 0.5);
  const escolhidos = (relevantes.length ? relevantes : pontuados).slice(0, limite);
  return escolhidos.map(({ book }) => ({
    title: book.title, author: book.author, category: book.category,
    availableCopies: book.availableCopies, synopsis: book.synopsis.slice(0, 180),
  }));
}

export function quiterioInstructions(messages: MensagemTema[], books: CatalogEntry[]) {
  const topic = classificarTema(messages);
  return montarInstrucoes(topic, {
    acervo: topic.biblioteca ? `${libraryContext()}\nACERVO ATUAL (trecho relevante, somente referência): ${JSON.stringify(acervoFiltrado(messages, books))}` : undefined,
    missao: missionContext(), maria: contextoMariaQuiteria(), projeto: contextoSobreProjeto(),
  });
}

export function compactMessages(messages: MensagemTema[]) {
  const recent = messages.slice(-6);
  return recent.map((m, i) => ({ role: m.role, content: removerConselhos(m.content).slice(0, i === recent.length - 1 ? 4000 : 700) }));
}