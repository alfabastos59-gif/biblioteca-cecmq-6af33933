import { createServerFn } from '@tanstack/react-start';
import { cleanReply, failedResponse, type AssistantResult } from './assistant-response';
import { respostaComConselho } from './conselhos-escola';
import { compactMessages, immediateReply, localThematicReply, quiterioInput, quiterioInstructions } from './quiterio-response';

// Public assistant: accepts public catalogue fields only; no student/session/database access.
export const conversarComQuiterio = createServerFn({ method: 'POST' })
  .inputValidator((data: unknown) => quiterioInput.parse(data))
  .handler(async ({ data }): Promise<AssistantResult> => {
    const immediate = immediateReply(data.messages, data.books);
    if (immediate) return { status: 'ok', reply: immediate, source: 'local' };
    const previous = data.messages.filter(m => m.role === 'assistant').at(-1)?.content ?? '';
    let failure = 'invalid_response';
    try {
      const { streamResponse, GatewayError } = await import('@lovable.dev/ai-gateway');
      let reply = '';
      let completed = false;
      let filtered = false;
      try {
        const stream = await streamResponse({ model: 'openai/gpt-6-astra', instructions: quiterioInstructions(data.messages, data.books), input: compactMessages(data.messages) });
        for await (const event of stream) {
          if (event.type === 'response.output_text.delta') reply += event.delta;
          if (event.type === 'response.completed') completed = true;
          if (event.type === 'response.refusal.delta') failure = 'refusal';
          if (event.type === 'response.incomplete' && event.response.incomplete_details?.reason === 'content_filter') filtered = true;
        }
      } catch (error) {
        if (error instanceof GatewayError) {
          filtered = error.remote?.code === 'content_filter';
          failure = error.code;
          console.warn('[Quitério] Serviço de respostas indisponível:', error.code);
        } else { failure = 'network_error'; }
      }
      if (filtered || failure === 'refusal') return failedResponse('refusal');
      if (completed && reply.trim()) return { status: 'ok', reply: respostaComConselho(cleanReply(reply), previous), source: 'ai' };
    } catch {
      failure = 'network_error';
    }
    const local = localThematicReply(data.messages, data.books);
    return local ? { status: 'ok', reply: local, source: 'local' } : failedResponse(failure);
  });