import { missionContext, libraryContext } from './quiterio-knowledge';
import { respostaMariaQuiteria } from './maria-quiteria';
import { respostaSobreProjeto } from './sobre-projeto';

export interface CatalogEntry { title: string; author: string; category: string; availableCopies: number; synopsis: string; year?: number | undefined; location?: string | undefined }
export interface AuthorEntry { name: string; period?: string | undefined; role?: string | undefined; tag?: string | undefined }
const norm = (v: string) => v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export function authorAnswer(question: string, books: CatalogEntry[], authors: AuthorEntry[]): string | null {
  const q = norm(question);
  const author = authors.find(a => a.name && q.includes(norm(a.name))) ?? (/\b(quem e|autor|autora|escritor)/.test(q) ? authors.find(a => norm(a.name).split(' ').some(p => p.length > 3 && q.includes(p))) : undefined);
  if (!author) return null;
  const obras = books.filter(b => norm(b.author).includes(norm(author.name)));
  const ficha = [author.period && `Período: ${author.period}`, author.role, author.tag].filter(Boolean).join(' · ');
  const lista = obras.length ? obras.map(b => `- **${b.title}** — ${b.availableCopies > 0 ? 'disponível' : 'emprestado no momento'}${b.location ? ` (local: ${b.location})` : ''}`).join('\n') : '- Nenhuma obra deste autor está cadastrada no acervo.';
  return `**${author.name}** ✍️\n\n${ficha || 'Biografia ainda não cadastrada no sistema.'}\n\n**No acervo da biblioteca:**\n${lista}\n\nVeja mais na seção de autores da tela **Início** ou procure pelo nome no **Catálogo**.`;
}
export const QUITERIO_RULES = `${libraryContext()}\n${missionContext()}`;

export function localQuiterioAnswer(question: string, books: CatalogEntry[], authors: AuthorEntry[] = [], previous = ''): string {
  const institutional = respostaSobreProjeto(question, previous);
  if (institutional) return institutional;
  const historical = respostaMariaQuiteria(norm(question), norm(previous));
  if (historical) return historical;
  const sobreAutor = authorAnswer(question, books, authors);
  if (sobreAutor) return sobreAutor;
  const text = question.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  if (/missao|tentativ|medalh|desafio|fase|bonus|estrela|corac|gatinho de oculos/.test(text) || (/missao quiterio|desafio|bonus/.test(norm(previous)) && /^(e |como|quant|qual|continue)/.test(text))) {
    if (/fase|corrida/.test(text)) return 'O Gatinho de Óculos tem cinco fases: Fazenda, Milharal, Sertão, Floresta e Cidade à noite. Um bônus permite jogar uma fase; concluir libera a próxima e dá 50 pontos. Testar fases não gasta bônus nem salva progresso.';
    if (/ponto|estrela|corac/.test(text)) return 'Cada acerto vale 10 pontos e o desafio começa com três corações. Metade de acertos dá uma estrela, pelo menos 75% dá duas e acertar tudo dá três. Melhorar a nota para ao menos uma estrela em desafios de livros ou Surpresa dá um bônus.';
    if (/controle|pular|correr|patada|miado/.test(text)) return 'Use setas ou A/D para mover, Espaço para pular e Shift para correr. Z ou F dão patada, X ativa o miado sônico quando disponível e ESC pausa. No celular use os botões de toque.';
    return 'Abra Missão Quitério e entre com seu código individual, sem compartilhar o código aqui. Leia e devolva um livro para liberar seu desafio e ganhar bônus para correr com o gatinho. Sem livros devolvidos, você pode treinar nos seis temas literários.';
  }
  if (/historico|prazo|renov|meus livros/.test(text)) return 'Abra **Meu Histórico** e entre com seu Código do Aluno para ver os livros com você e os prazos. O botão **Renovar +7 dias** acrescenta 7 dias à devolução atual. Você também pode renovar presencialmente na biblioteca.';
  if (/emprest|funciona|solicit|\bpegar um livro\b(?!\s+de\b)|\bpego um livro\b(?!\s+de\b)/.test(text)) return '**Passo a passo:** 1) abra o **Catálogo** e busque o título ou autor; 2) confira se está *disponível*; 3) clique no livro e solicite o empréstimo com seu **Código do Aluno**; 4) acompanhe prazos em **Meu Histórico**. Se houver impedimento, procure a equipe da biblioteca.\n\nVocê pode pegar até **2 livros simultâneos**, por **7 a 14 dias corridos**. Abra o **Catálogo**, escolha um livro disponível, veja a sinopse e solicite o empréstimo com seu **Código do Aluno**. Renove online em **Meu Histórico** (+7 dias) ou presencialmente.';
  if (/ranking|podio/.test(text)) return 'Abra **Ranking** para conferir o pódio da escola, a classificação por turmas e seus pontos. Seu Boletim fica na **Missão Quitério**.';
  const terms = text.split(/\W+/).filter(t => t.length > 3 && !['livro','livros','indica','disponivel','quero','algo','para','hoje'].includes(t));
  const candidates = books.filter(b => b.availableCopies > 0).map(book => {
    const haystack = `${book.title} ${book.category} ${book.synopsis}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    return { book, score: terms.filter(t => haystack.includes(t)).length };
  }).filter(b => b.score > 0).sort((a,b) => b.score - a.score).slice(0,3);
  if (!candidates.length) return 'Não encontrei uma obra disponível que corresponda a esse pedido no acervo atual. Consulte o **Catálogo** ou me diga outro tema: aventura, poesia, romance ou saberes do campo.';
  return 'Encontrei estas opções **disponíveis no acervo** 📚\n\n' + candidates.map(({book}) => `- **${book.title}**, de ${book.author} — ${book.category}${book.year ? `, ${book.year}` : ''}${book.location ? ` · local: ${book.location}` : ''}. ${book.synopsis.slice(0,180)}`).join('\n\n') + '\n\nAbra o **Catálogo** para conferir a ficha e solicitar o empréstimo.';
}