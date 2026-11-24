import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const DEFAULT_FISH_VOICE_ID = "7f2c0deba7a644589858aae134dcb200";

// Proxy seguro para o Fish Audio: a chave fica no servidor e o navegador chama a mesma origem.
export const Route = createFileRoute("/api/tts")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const key = process.env['UDC_FISH_AUDIO_API_KEY'];
        const gatewayKey = process.env['LOVABLE_API_KEY'];
        const voice = process.env["FISH_VOICE_ID"]?.trim() || DEFAULT_FISH_VOICE_ID;
        if (!key || !gatewayKey) return Response.json({ message: "Fish Audio não configurado." }, { status: 503 });
        let text = "";
        try {
          text = z.object({ text: z.string().trim().min(1).max(1200) }).parse(await request.json()).text;
        } catch {
          /* vazio */
        }
        if (!text) return Response.json({ message: "Texto inválido: envie de 1 a 1200 caracteres." }, { status: 400 });
        const headers: Record<string, string> = {
          Authorization: `Bearer ${gatewayKey}`,
          'X-Connection-Api-Key': key,
          "Content-Type": "application/json",
          model: process.env["FISH_MODEL"]?.trim() || "s2.1-pro-free",
        };
        let resp: Response;
        try {
        resp = await fetch("https://connector-gateway.lovable.dev/udc_fish_audio/v1/tts", {
          method: "POST",
          headers,
          signal: request.signal,
          body: JSON.stringify({
            text,
            reference_id: voice,
            format: "mp3",
            mp3_bitrate: 128,
            latency: "balanced",
            normalize: true,
          }),
        });
        } catch {
          return Response.json({ message: "Não foi possível conectar ao Fish Audio." }, { status: 502 });
        }
        if (!resp.ok || !resp.body) {
          const detail = await resp.json().catch(() => null) as { message?: string; detail?: string } | null;
          return Response.json({ message: detail?.message || detail?.detail || `Fish Audio indisponível (${resp.status}).` }, { status: resp.ok ? 502 : resp.status, headers: { 'cache-control': 'no-store' } });
        }
        return new Response(resp.body, {
          headers: { "content-type": "audio/mpeg", "cache-control": "no-store" },
        });
      },
    },
  },
});