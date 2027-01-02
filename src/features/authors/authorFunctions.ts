// @ts-nocheck
import {
  Author,
  AuthorQuote,
  getStoredAuthors,
  normalizeText,
  findBooksForAuthor
} from './authorsDatabase';
import { Book } from '../../app/types';
import { matchesIndexedAuthor } from '@/app/utils/searchIndex';

export type { Author, AuthorQuote };

/** Remove acentos e normaliza o texto para buscas em português */
export function normalizeAuthorText(value: string = ''): string {
  return normalizeText(value);
}

/** Busca somente o nome: todos os termos devem corresponder ao mesmo autor. */
export function matchesAuthorName(name: string, search: string): boolean {
  return matchesIndexedAuthor({ id: name, name }, search);
}

/** Lista única e ordenada de nacionalidades presentes no acervo */
export function listAuthorNationalities(): string[] {
  const authors = getStoredAuthors();
  return [...new Set(authors.map((a) => a.nationality).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b, 'pt-BR')
  );
}

export interface FilterAuthorsParams {
  search: string;
  nationality: string;
  letter?: string;
  onlyFavorites?: boolean;
  onlyWithBooks?: boolean;
  booksCatalog?: Book[];
  sortBy?: 'name_asc' | 'name_desc' | 'quotes_count' | 'period';
}

/** Letra inicial (sem acento) usada no índice A–Z */
export function authorInitial(name: string = ''): string {
  const normalized = normalizeAuthorText(name);
  return (normalized.charAt(0) || 'A').toUpperCase();
}

/** Aplica busca, nacionalidade, favoritos, livros e letra inicial, ordenando os autores */
export function filterAuthors({
  search = '',
  nationality = 'Todas',
  letter = 'Todas',
  onlyFavorites = false,
  onlyWithBooks = false,
  booksCatalog = [],
  sortBy = 'name_asc'
}: FilterAuthorsParams): Author[] {
  const authors = getStoredAuthors();

  const filtered = authors.filter((a) => {
    if (a.active === false) return false;

    // Filtro por nacionalidade
    if (nationality !== 'Todas' && a.nationality !== nationality) {
      return false;
    }

    // Filtro por letra inicial
    if (letter !== 'Todas' && authorInitial(a.name) !== letter) {
      return false;
    }

    // Filtro por favoritos
    if (onlyFavorites && !a.isFavorite) {
      return false;
    }

    // Filtro por autores com livros no acervo da biblioteca
    if (onlyWithBooks) {
      const books = findBooksForAuthor(a.name, booksCatalog);
      if (books.length === 0) return false;
    }

    if (!matchesAuthorName(a.name, search)) return false;

    return true;
  });

  // Ordenação
  return filtered.sort((a, b) => {
    if (sortBy === 'name_desc') {
      return b.name.localeCompare(a.name, 'pt-BR');
    }
    if (sortBy === 'quotes_count') {
      const countA = (a.featuredQuote ? 1 : 0) + (a.additionalQuotes?.length || 0);
      const countB = (b.featuredQuote ? 1 : 0) + (b.additionalQuotes?.length || 0);
      return countB - countA;
    }
    if (sortBy === 'period') {
      return (a.period || '').localeCompare(b.period || '', 'pt-BR');
    }
    // Padrão: name_asc
    return a.name.localeCompare(b.name, 'pt-BR');
  });
}

/**
 * Localiza um autor pelo nome (link direto ?autor=Nome): primeiro a
 * correspondência exata sem acentos/caixa; se não houver, aceita a
 * correspondência por termos apenas quando ela é única. Sem autor, null.
 */
export function findAuthorByName(name: string, authors: Author[] = getStoredAuthors()): Author | null {
  const target = normalizeAuthorText(name || '');
  if (!target) return null;
  const active = authors.filter((a) => a.active !== false);
  const exact = active.find((a) => normalizeAuthorText(a.name) === target);
  if (exact) return exact;
  const partial = active.filter((a) => matchesAuthorName(a.name, name));
  return partial.length === 1 ? partial[0] : null;
}

/**
 * Autor presente no acervo mas ainda sem ficha no banco de autores:
 * monta a janela do autor só com dados reais do catálogo (obras e
 * categorias), sem inventar biografia. Retorna null se ele não tiver
 * nenhum livro no acervo.
 */
export function buildCatalogAuthor(name: string, books: Book[]): Author | null {
  const cleanName = (name || '').trim();
  if (!cleanName) return null;
  const authorBooks = findBooksForAuthor(cleanName, books || []);
  if (authorBooks.length === 0) return null;
  const titles = authorBooks.map((b) => `"${b.title}"`).join(', ');
  const categories = [...new Set(authorBooks.map((b) => b.category).filter(Boolean))].join(', ');
  return {
    id: `acervo-${normalizeAuthorText(cleanName).replace(/[^a-z0-9]+/g, '-')}`,
    name: cleanName,
    role: 'Autor(a) do acervo',
    nationality: '',
    tag: 'Acervo CECMQ',
    bio:
      `${cleanName} é autor(a) de ${titles} ` +
      `${authorBooks.length === 1 ? 'presente' : 'presentes'} no acervo da Biblioteca Maria Quitéria` +
      `${categories ? `, na(s) categoria(s) ${categories}` : ''}. ` +
      'A biografia detalhada ainda está em catalogação pela equipe da biblioteca.',
    featuredQuote: '',
    additionalQuotes: [],
    active: true,
  };
}

/**
 * Texto falado pelo "Ouvir Bio": sempre existe, para o botão aparecer na
 * janela de todo autor. Com biografia detalhada cadastrada, fala ela;
 * sem ela (ficha do banco com bio vazia), monta a apresentação só com
 * dados reais já mostrados na janela — nome, período, função, obras no
 * acervo com categoria/local/disponibilidade e o aviso de catalogação —
 * sem inventar biografia. Sem obras, frase mínima real com o nome.
 */
export function authorBioSpeechText(author: Author, books: Book[] = []): string {
  const bio = (author?.bio || '').trim();
  if (bio) return bio;
  const name = (author?.name || '').trim() || 'Autor do acervo';
  const intro = [name, author?.period, author?.role, author?.tag]
    .map((part) => (part || '').trim())
    .filter(Boolean)
    .join('. ');
  const works = (books || []).filter((book) => book?.title);
  if (works.length === 0) {
    return `${intro}. Biografia detalhada em catalogação pela equipe da Biblioteca Maria Quitéria.`;
  }
  const titles = works
    .map((book) => {
      const details = [
        book.category,
        book.location,
        typeof book.availableCopies === 'number'
          ? book.availableCopies > 0
            ? `${book.availableCopies} exemplar(es) disponível(is)`
            : 'emprestado no momento'
          : '',
      ]
        .map((part) => (part || '').toString().trim())
        .filter(Boolean)
        .join(', ');
      return details ? `"${book.title}" (${details})` : `"${book.title}"`;
    })
    .join('; ');
  return (
    `${intro}. ` +
    `${works.length === 1 ? 'Obra deste autor' : 'Obras deste autor'} na Biblioteca Maria Quitéria: ${titles}. ` +
    'Biografia detalhada em catalogação pela equipe da biblioteca.'
  );
}
