import { createServerFn } from '@tanstack/react-start';
import { failedResponse, type AssistantResult } from './assistant-response';
import { checkApiLimit } from './api-guard';
import {
  criarGerarGemini,
  criarLimitadorUso,
  responderViaGateway,
  selecionarProvedor,
  type GerarResposta,
} from './quiterio-gateway';
import { immediateReply, localThematicReply, quiterioInput, quiterioInstructions } from './quiterio-response';

// Protege a cota gratuita: no máximo 12 chamadas de IA por minuto nesta
// instância do servidor (o teto gratuito do Gemini é por minuto e por dia).
const limitadorCotaGratuita = criarLimitadorUso(12, 60_000);

// Public assistant: accepts public catalogue fields only; no student/session/database access.
export const conversarComQuiterio = createServerFn({ method: 'POST' })
  .inputValidator((data: unknown) => quiterioInput.parse(data))
  .handler(async ({ data }): Promise<AssistantResult> => {
    // Tema da casa responde local, custo zero, sem passar pelo freio pago.
    const immediate = immediateReply(data.messages, data.books);
    if (immediate) return { status: 'ok', reply: immediate, source: 'local' };

    // Freio da rota paga: mesma origem + limite por endereço.
    try {
      const { getRequest } = await import('@tanstack/react-start/server');
      const request = getRequest();
      if (request && checkApiLimit(request, 'chat')) {
        const local = localThematicReply(data.messages, data.books);
        return local ? { status: 'ok', reply: local, source: 'local' } : failedResponse('rate_limited');
      }
    } catch {
      // Sem contexto de requisição (ex.: teste), segue sem o freio por endereço;
      // o limitador de cota abaixo continua valendo.
    }

    // Chave própria gratuita (GEMINI_API_KEY nos Secrets deste projeto) tem
    // prioridade; sem ela, o gateway Lovable continua como reserva, agora no
    // modelo leve (QUITERIO_AI_MODEL troca sem novo deploy).
    const provedor = selecionarProvedor({
      GEMINI_API_KEY: process.env['GEMINI_API_KEY'],
      QUITERIO_AI_MODEL: process.env['QUITERIO_AI_MODEL'],
    });
    const gerar: GerarResposta =
      provedor.tipo === 'gemini'
        ? criarGerarGemini(provedor.chave)
        : ((await import('@lovable.dev/ai-gateway')).generateResponse as unknown as GerarResposta);

    return responderViaGateway({
      gerar,
      messages: data.messages,
      instructions: quiterioInstructions(data.messages, data.books),
      respostaAnterior: data.messages.filter((m) => m.role === 'assistant').at(-1)?.content ?? '',
      modelo: provedor.modelo,
      antesDeChamar:
        provedor.tipo === 'gemini'
          ? () => (limitadorCotaGratuita.tentar() ? undefined : 'rate_limited')
          : undefined,
      fallbackLocal: async () => localThematicReply(data.messages, data.books),
    });
  });
