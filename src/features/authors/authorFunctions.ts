// @ts-nocheck
import {
  Author,
  AuthorQuote,
  getStoredAuthors,
  normalizeText,
  findBooksForAuthor
} from './authorsDatabase';
import { Book } from '../../app/types';

export type { Author, AuthorQuote };

/** Remove acentos e normaliza o texto para buscas em português */
export function normalizeAuthorText(value: string = ''): string {
  return normalizeText(value);
}

/** Busca somente o nome: todos os termos devem corresponder ao mesmo autor. */
export function matchesAuthorName(name: string, search: string): boolean {
  const normalizedName = normalizeAuthorText(name).replace(/\s+/g, ' ');
  const terms = normalizeAuthorText(search).split(/\s+/).filter(Boolean);
  return terms.every(term => normalizedName.includes(term));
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
