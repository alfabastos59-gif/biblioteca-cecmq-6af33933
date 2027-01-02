import { cleanReply } from "./assistant-response";
import { respostaCurta } from "./conversa-direta";

/**
 * Conselhos de limpeza/organização que versões anteriores anexavam ao fim de
 * quase toda resposta. Eliel pediu a retirada (2027-01-02): o agente não dá
 * mais esses conselhos. A lista fica só para REMOVER os já anexados do
 * histórico (para o modelo não ecoá-los) e de qualquer resposta gerada.
 */
const CONSELHOS_LEGADOS = [
  "Conselho: jogue papéis e embalagens nas lixeiras e separe os recicláveis quando houver coleta seletiva.",
  "Conselho: mantenha mochila, cadernos e garrafa em ordem, sem papéis no chão nem restos de lanche nas mesas.",
  "Conselho: não rabisque carteiras, paredes ou portas e avise a equipe se derramar líquido ou quebrar algo.",
  "Conselho: cuide da higiene dos banheiros e mantenha pátios, refeitório e corredores livres de sujeira.",
] as const;

/** Remove conselhos legados já anexados (histórico/resposta gerada). */
export function removerConselhos(text: string): string {
  const semLegados = CONSELHOS_LEGADOS.reduce(
    (reply, item) => reply.replaceAll(item, ""),
    text,
  );
  // Também corta qualquer frase nova começando com "Conselho:" que o modelo
  // possa gerar por conta própria.
  return semLegados
    .replace(/(^|\s)Conselho:[^.!?…]*[.!?…]?/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Finaliza a resposta exibida/falada: limpa, encurta para a voz e garante
 * pontuação final — sem anexar conselho nenhum.
 */
export function finalizarResposta(text: string): string {
  const resposta = respostaCurta(cleanReply(removerConselhos(text)));
  return resposta && !/[.!?…]$/.test(resposta) ? `${resposta}.` : resposta;
}
