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

export function quiterioInstructions(messages: MensagemTema[], books: CatalogEntry[]) {
  const topic = classificarTema(messages);
  return montarInstrucoes(topic, {
    acervo: `${libraryContext()}\nACERVO ATUAL (somente referência): ${JSON.stringify(books)}`,
    missao: missionContext(), maria: contextoMariaQuiteria(), projeto: contextoSobreProjeto(),
  });
}

export function compactMessages(messages: MensagemTema[]) {
  const recent = messages.slice(-6);
  return recent.map((m, i) => ({ role: m.role, content: removerConselhos(m.content).slice(0, i === recent.length - 1 ? 4000 : 700) }));
}