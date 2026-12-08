import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { filterAuthors, matchesAuthorName } from '@/features/authors/authorFunctions';

const authors = [
  { id: 'machado', name: 'Machado de Assis', featuredQuote: 'Uma frase.', active: true },
  { id: 'clarice', name: 'Clarice Lispector', featuredQuote: 'Machado de Assis', bio: 'Estudou Machado.', active: true },
  { id: 'conceicao', name: 'Conceição Evaristo', featuredQuote: 'Outra frase.', active: true },
];

describe('Pesquisa pelo nome do autor', () => {
  beforeEach(() => localStorage.setItem('cecmq_authors_database_v2', JSON.stringify(authors)));
  afterEach(() => localStorage.clear());

  it('não retorna autores que só mencionam o nome pesquisado em frases ou biografia', () => {
    expect(filterAuthors({ search: 'Machado', nationality: 'Todas' }).map(author => author.id)).toEqual(['machado']);
  });
  it('encontra o nome sem exigir acentos ou letras maiúsculas', () => {
    expect(filterAuthors({ search: 'CONCEICAO', nationality: 'Todas' }).map(author => author.id)).toEqual(['conceicao']);
  });
  it('aceita espaços extras e exige todos os termos no mesmo nome', () => {
    expect(matchesAuthorName('Machado de Assis', '  Machado   Assis  ')).toBe(true);
    expect(matchesAuthorName('Machado de Assis', 'Machado Clarice')).toBe(false);
  });
  it('não retorna nomes quando a palavra pesquisada não corresponde a nenhum autor', () => {
    expect(filterAuthors({ search: 'inexistente', nationality: 'Todas' })).toEqual([]);
  });
});