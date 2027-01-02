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
describe('Link direto para a janela do autor', () => {
  beforeEach(() => localStorage.setItem('cecmq_authors_database_v2', JSON.stringify(authors)));
  afterEach(() => localStorage.clear());

  it('encontra o autor pelo nome exato, sem exigir acentos ou caixa', async () => {
    const { findAuthorByName } = await import('@/features/authors/authorFunctions');
    expect(findAuthorByName('conceicao evaristo')?.id).toBe('conceicao');
    expect(findAuthorByName('Machado de Assis')?.id).toBe('machado');
  });

  it('retorna null para autor inexistente, sem erro', async () => {
    const { findAuthorByName } = await import('@/features/authors/authorFunctions');
    expect(findAuthorByName('Autor Que Não Existe')).toBeNull();
    expect(findAuthorByName('')).toBeNull();
  });

  it('monta a janela do autor do acervo sem ficha, só com dados do catálogo', async () => {
    const { buildCatalogAuthor } = await import('@/features/authors/authorFunctions');
    const books = [
      { id: '1', title: 'Antologia poética', author: 'Cecília Meireles', category: 'Poesia' },
      { id: '2', title: 'Outro Livro', author: 'Outra Pessoa', category: 'Romance' },
    ] as never[];
    const author = buildCatalogAuthor('Cecília Meireles', books);
    expect(author?.name).toBe('Cecília Meireles');
    expect(author?.bio).toContain('Antologia poética');
    expect(author?.bio).not.toContain('Outro Livro');
    expect(buildCatalogAuthor('Sem Livros', books)).toBeNull();
  });
});

describe('Ouvir Bio sempre presente na janela do autor', () => {
  afterEach(() => localStorage.clear());

  it('com biografia detalhada, fala a própria biografia', async () => {
    const { authorBioSpeechText } = await import('@/features/authors/authorFunctions');
    const author = { name: 'Autor Com Bio', bio: '  Nasceu e escreveu muito.  ' } as never;
    expect(authorBioSpeechText(author, [])).toBe('Nasceu e escreveu muito.');
  });

  it('ficha sem biografia monta o texto com dados reais do acervo', async () => {
    const { authorBioSpeechText } = await import('@/features/authors/authorFunctions');
    const author = {
      name: 'Ariano Suassuna',
      period: '1927 – 2014',
      role: 'Dramaturgo e Romancista',
      bio: '',
    } as never;
    const books = [
      {
        id: '1',
        title: 'A história do amor de Fernando e Isaura',
        author: 'Ariano Suassuna',
        category: 'Romance',
        location: 'Estante 01 - Prateleira A',
        availableCopies: 2,
      },
    ] as never[];
    const text = authorBioSpeechText(author, books);
    expect(text).toContain('Ariano Suassuna');
    expect(text).toContain('1927 – 2014');
    expect(text).toContain('A história do amor de Fernando e Isaura');
    expect(text).toContain('Estante 01 - Prateleira A');
    expect(text).toContain('Biografia detalhada em catalogação');
  });

  it('sem biografia e sem obras, ainda há frase real com o nome (nunca botão morto)', async () => {
    const { authorBioSpeechText } = await import('@/features/authors/authorFunctions');
    const text = authorBioSpeechText({ name: 'Machado de Assis', bio: '' } as never, []);
    expect(text).toContain('Machado de Assis');
    expect(text.length).toBeGreaterThan(20);
  });

  it('a janela mostra Ouvir Bio com e sem biografia detalhada, e clica falando o texto certo', async () => {
    const React = await import('react');
    const { render, screen, fireEvent, waitFor } = await import('@testing-library/react');
    const { AuthorDetailDialog } = await import('@/features/authors/AuthorDetailDialog');
    const spoken: string[] = [];
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (async (_url: string, init?: RequestInit) => {
      spoken.push(JSON.parse(String(init?.body)).text);
      return { ok: false, status: 503, blob: async () => new Blob([]) } as Response;
    }) as typeof fetch;
    try {
      const semBio = {
        id: 'ariano',
        name: 'Ariano Suassuna',
        period: '1927 – 2014',
        role: 'Dramaturgo e Romancista',
        bio: '',
        featuredQuote: '',
        additionalQuotes: [],
        active: true,
      } as never;
      const first = render(React.createElement(AuthorDetailDialog, { author: semBio, onClose: () => {} }));
      const button = await screen.findByRole('button', { name: /Ouvir Bio/ });
      fireEvent.click(button);
      await waitFor(() => expect(spoken.length).toBeGreaterThan(0));
      expect(spoken[0]).toContain('Ariano Suassuna');
      expect(spoken[0]).toContain('Biografia detalhada em catalogação');
      first.unmount();

      const comBio = {
        id: 'com-bio',
        name: 'Autor Com Bio',
        bio: 'Biografia detalhada deste autor.',
        featuredQuote: '',
        additionalQuotes: [],
        active: true,
      } as never;
      render(React.createElement(AuthorDetailDialog, { author: comBio, onClose: () => {} }));
      expect(await screen.findByRole('button', { name: /Ouvir Bio/ })).toBeTruthy();
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
