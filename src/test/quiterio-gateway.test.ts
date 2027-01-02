import { describe, expect, it, vi } from 'vitest';
import { cleanReply } from '@/lib/assistant-response';
import { checkApiLimit, resetApiGuardForTests } from '@/lib/api-guard';
import {
  criarGerarGemini,
  criarLimitadorUso,
  responderViaGateway,
  selecionarProvedor,
  type GerarResposta,
} from '@/lib/quiterio-gateway';
import { acervoFiltrado, immediateReply, quiterioInstructions } from '@/lib/quiterio-response';

const perguntaGeral = [{ role: 'user' as const, content: 'Quem foi o Barão de Itararé?' }];

describe('Quitério embutido — provedor e economia', () => {
  it('sem GEMINI_API_KEY usa o gateway Lovable no modelo leve', () => {
    expect(selecionarProvedor({})).toEqual({ tipo: 'lovable', modelo: 'openai/gpt-6-luna' });
  });

  it('com GEMINI_API_KEY usa o Gemini gratuito; QUITERIO_AI_MODEL troca o modelo', () => {
    expect(selecionarProvedor({ GEMINI_API_KEY: 'chave-teste' })).toEqual({
      tipo: 'gemini',
      chave: 'chave-teste',
      modelo: 'gemini-3.5-flash-lite',
    });
    expect(selecionarProvedor({ QUITERIO_AI_MODEL: 'outro/modelo' }).modelo).toBe('outro/modelo');
  });

  it('Gemini: chave só no cabeçalho, teto de 450 tokens, 429 vira quota_exceeded', async () => {
    const fetchOk = vi.fn(async () =>
      Response.json({ choices: [{ message: { content: 'Resposta.' } }] }),
    );
    const gerar = criarGerarGemini('chave-secreta-teste', fetchOk as unknown as typeof fetch);
    await gerar(
      { model: 'gemini-3.5-flash-lite', instructions: 'persona', input: perguntaGeral, max_output_tokens: 450 },
      { signal: new AbortController().signal, maxRetries: 1 },
    );
    const [, init] = fetchOk.mock.calls[0] as unknown as [string, RequestInit];
    expect((init.headers as Record<string, string>)['Authorization']).toBe('Bearer chave-secreta-teste');
    expect(String(init.body)).not.toContain('chave-secreta-teste');
    expect(JSON.parse(String(init.body)).max_tokens).toBe(450);

    const gerar429 = criarGerarGemini('x', (async () => new Response('{}', { status: 429 })) as typeof fetch);
    await expect(
      gerar429(
        { model: 'm', instructions: '', input: perguntaGeral, max_output_tokens: 450 },
        { signal: new AbortController().signal, maxRetries: 1 },
      ),
    ).rejects.toMatchObject({ code: 'quota_exceeded' });
  });

  it('limitador da cota gratuita bloqueia a 13ª chamada no minuto', () => {
    const limitador = criarLimitadorUso(12, 60_000);
    for (let i = 0; i < 12; i++) expect(limitador.tentar(1_000)).toBe(true);
    expect(limitador.tentar(1_000)).toBe(false);
    expect(limitador.tentar(61_001)).toBe(true);
  });
});

describe('Quitério embutido — erro honesto e timeout', () => {
  it('crédito acabado vira mensagem honesta, não fallback disfarçado', async () => {
    const gerar: GerarResposta = async () => {
      throw Object.assign(new Error('sem crédito'), { status: 402 });
    };
    const resultado = await responderViaGateway({
      gerar,
      messages: perguntaGeral,
      instructions: 'persona',
      fallbackLocal: async () => undefined,
    });
    expect(resultado).toMatchObject({ status: 'error', code: 'payment_required' });
    if (resultado.status === 'error') expect(resultado.reply).toContain('sem créditos');
  });

  it('gateway que pendura é cortado pelo timeout rígido', async () => {
    const gerar: GerarResposta = () => new Promise(() => {});
    const resultado = await responderViaGateway({
      gerar,
      messages: perguntaGeral,
      instructions: 'persona',
      timeoutMs: 30,
      fallbackLocal: async () => undefined,
    });
    expect(resultado).toMatchObject({ status: 'error', code: 'timeout' });
  });

  it('sucesso do modelo vira resposta de IA finalizada', async () => {
    const gerar: GerarResposta = async () => ({ output_text: 'Foi um jornalista e humorista brasileiro.' });
    const resultado = await responderViaGateway({
      gerar,
      messages: perguntaGeral,
      instructions: 'persona',
      fallbackLocal: async () => undefined,
    });
    expect(resultado).toMatchObject({ status: 'ok', source: 'ai' });
  });
});

describe('Quitério embutido — temas da casa e catálogo vivo enxuto', () => {
  it('tema da casa responde local sem IA', () => {
    const resposta = immediateReply(
      [{ role: 'user', content: 'Como funciona o empréstimo?' }],
      [],
    );
    expect(resposta).toContain('2 livros');
  });

  it('empréstimo responde completo, com renovação e sem conselho de limpeza/organização', () => {
    const resposta = immediateReply(
      [{ role: 'user', content: 'Como faço para pegar um livro emprestado?' }],
      [{ title: 'Livro de coleta', author: 'Autora', category: 'Ciências', availableCopies: 1, synopsis: 'pegar emprestado e coleta seletiva' }],
    );
    expect(resposta).toContain('Catálogo');
    expect(resposta).toContain('Código do Aluno');
    expect(resposta).toContain('2 livros');
    expect(resposta).toContain('7 a 14 dias');
    expect(resposta).toContain('Renovar +7 dias');
    expect(resposta).toContain('Meu Histórico');
    expect(resposta?.match(/2 livros/g)).toHaveLength(1);
    expect(resposta).not.toMatch(/conselho|recicla|coleta seletiva|limpeza|organiza|arruma/i);
  });

  it('perguntas típicas da biblioteca não trazem conselho de limpeza/organização', () => {
    const books = [
      { title: 'Aventura real', author: 'Autora atual', category: 'Aventura', availableCopies: 1, synopsis: 'Uma aventura no campo' },
      { title: 'Dom Casmurro', author: 'Machado de Assis', category: 'Romance', availableCopies: 2, synopsis: 'Bentinho e Capitu' },
    ];
    for (const pergunta of [
      'tem o livro Dom Casmurro?',
      'como renovo um livro?',
      'Quem foi Maria Quitéria?',
    ]) {
      const resposta = immediateReply([{ role: 'user', content: pergunta }], books);
      expect(resposta).toBeTruthy();
      expect(resposta).not.toMatch(/conselho:|recicla|coleta seletiva|limpeza|arruma/i);
    }
    expect(immediateReply([{ role: 'user', content: 'tem o livro Dom Casmurro?' }], books)).toContain('Dom Casmurro');
  });

  it('resposta da IA não ganha conselho e conselho gerado é removido', async () => {
    const gerar: GerarResposta = async () => ({
      output_text: 'Foi um jornalista e humorista brasileiro. Conselho: jogue papéis e embalagens nas lixeiras e separe os recicláveis quando houver coleta seletiva.',
    });
    const resultado = await responderViaGateway({
      gerar,
      messages: perguntaGeral,
      instructions: 'persona',
      fallbackLocal: async () => undefined,
    });
    expect(resultado).toMatchObject({ status: 'ok', source: 'ai' });
    if (resultado.status === 'ok') {
      expect(resultado.reply).toContain('jornalista');
      expect(resultado.reply).not.toMatch(/conselho|recicla|lixeira/i);
    }
    expect(quiterioInstructions(perguntaGeral, [])).toContain('sem dar conselhos de limpeza');
  });

  it('acervo no prompt é filtrado e limitado, não os 5.000 livros', () => {
    const books = Array.from({ length: 500 }, (_, i) => ({
      title: i === 499 ? 'Aventura no Sertão' : `Livro ${i}`,
      author: 'Autor',
      category: i === 499 ? 'Aventura' : 'Diversos',
      availableCopies: 1,
      synopsis: 'x'.repeat(500),
    }));
    const filtrado = acervoFiltrado(
      [{ role: 'user', content: 'Tem livro de aventura no sertão?' }],
      books,
    );
    expect(filtrado.length).toBeLessThanOrEqual(40);
    expect(filtrado[0]?.title).toBe('Aventura no Sertão');
    expect(filtrado[0]?.synopsis.length).toBeLessThanOrEqual(180);
    const instrucoes = quiterioInstructions(
      [{ role: 'user', content: 'Tem livro de aventura no sertão?' }],
      books,
    );
    expect(instrucoes).toContain('Aventura no Sertão');
    expect(instrucoes.length).toBeLessThan(20_000);
  });

  it('pergunta geral não carrega o acervo no prompt', () => {
    const instrucoes = quiterioInstructions(perguntaGeral, [
      { title: 'Livro Secreto', author: 'A', category: 'C', availableCopies: 1, synopsis: 's' },
    ]);
    expect(instrucoes).not.toContain('Livro Secreto');
    expect(instrucoes.length).toBeLessThan(1_000);
  });

  it('cleanReply vem de assistant-response (import corrigido)', () => {
    expect(cleanReply('Olá. Olá.')).toBe('Olá.');
  });
});

describe('Quitério embutido — freio das rotas pagas', () => {
  it('origem estranha é recusada e o limite por endereço vale', () => {
    resetApiGuardForTests();
    const estrangeira = new Request('https://biblioteca.example/api/tts', {
      method: 'POST',
      headers: { origin: 'https://outro.example' },
    });
    expect(checkApiLimit(estrangeira, 'tts')?.status).toBe(403);

    const mesma = () =>
      new Request('https://biblioteca.example/api/chat', {
        method: 'POST',
        headers: { origin: 'https://biblioteca.example', 'x-forwarded-for': '203.0.113.9' },
      });
    for (let i = 0; i < 12; i++) expect(checkApiLimit(mesma(), 'chat', 5_000)).toBeNull();
    expect(checkApiLimit(mesma(), 'chat', 5_000)?.status).toBe(429);
    resetApiGuardForTests();
  });
});
