import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { X, Mic, MicOff, Volume2, VolumeX, Square } from "lucide-react";
import { QuiterioAvatar } from '@/components/quiterio/QuiterioAvatar';
import { Waveform } from '@/components/quiterio/Waveform';
import { useQuiterioVoice } from '@/hooks/use-quiterio-voice';
import { Conversation, ConversationContent, ConversationScrollButton } from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import { PromptInput, PromptInputTextarea, PromptInputFooter, PromptInputSubmit } from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { QuiterioAgentMascot } from "./QuiterioAgentMascot";
import { DEFAULT_AUTHORS } from "../data/authorsData";
import { localQuiterioAnswer } from "@/lib/quiterio-local";
import type { Book } from "../types";

type Msg = { role: "user" | "assistant"; content: string };
const MODE = "gateway";
const GREETING = "Oi! Eu sou o **Quitério** 🐱, seu Guia de Leitura. Faça uma Pergunta.";

export function QuiterioChat({ books, visible = true }: { books: Book[]; visible?: boolean }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([{ role: "assistant", content: GREETING }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [source, setSource] = useState("");
  const requestRef = useRef<AbortController | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const voice = useQuiterioVoice(text => { void send(text); });
  const avatarState = voice.speaking ? 'speaking' : voice.listening ? 'listening' : loading || voice.preparing ? 'processing' : 'standby';
  useEffect(() => () => { requestRef.current?.abort(); }, []);
  useEffect(() => { if (open && !loading) textareaRef.current?.focus(); }, [open, loading]);
  useEffect(() => { if (!visible) close(); }, [visible]);
  const close = () => {
    voice.stop();
    requestRef.current?.abort(); requestRef.current = null;
    setOpen(false); setLoading(false); setInput(""); setError(""); setSource("");
    setMessages([{ role: "assistant", content: GREETING }]);
  };
  const send = async (text: string) => {
    const content = text.trim();
    if (!content || loading || requestRef.current) return;
    voice.stop();
    void voice.unlockAudio().catch(() => {});
    setError(""); setSource(""); setInput(""); setLoading(true);
    const next: Msg[] = [...messages, { role: "user", content }];
    setMessages([...next, { role: "assistant", content: "" }]);
    const controller = new AbortController(); requestRef.current = controller;
    let acc = "";
    const append = (chunk: string) => {
      if (requestRef.current !== controller) return;
      acc += chunk;
      setMessages([...next, { role: "assistant", content: acc }]);
    };
    try {
      let response: Response;
      try {
        response = await fetch("/api/public/quiterio-chat", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: next.slice(-20), mode: MODE }), signal: controller.signal,
        });
      } catch (err) {
        if (controller.signal.aborted) throw err;
        append(localQuiterioAnswer(content, books, DEFAULT_AUTHORS)); setSource("Orientação local · conexão indisponível");
        return;
      }
      if (!response.ok) {
        append(localQuiterioAnswer(content, books, DEFAULT_AUTHORS));
        setSource("Orientação local · acervo da biblioteca");
        return;
      }
      if (!response.body) throw new Error("A resposta não chegou. Tente novamente quando a conexão voltar.");
      setSource(response.headers.get("X-Quiterio-Source") || "");
      const reader = response.body.getReader(); const decoder = new TextDecoder(); let buffer = "";
      while (true) {
        const { done, value } = await reader.read();
        buffer += done ? decoder.decode() : decoder.decode(value, { stream: true });
        const lines = buffer.split("\n"); buffer = lines.pop() || "";
        for (const line of lines) {
          if (!line.startsWith("data:")) continue;
          const data = line.slice(5).trim(); if (!data || data === "[DONE]") continue;
          const event = JSON.parse(data);
          if (event.error) throw new Error(event.error.message || event.error);
          const chunk = event.choices?.[0]?.delta?.content;
          if (chunk) append(chunk);
        }
        if (done) break;
      }
      if (!acc) throw new Error("Quitério não retornou uma resposta. A consulta foi encerrada.");
    } catch (err) {
      if (!controller.signal.aborted && requestRef.current === controller) setError(err instanceof Error ? err.message : "Não foi possível falar com o Quitério.");
    } finally {
      if (requestRef.current === controller) {
        requestRef.current = null; setLoading(false);
        if (acc && !controller.signal.aborted) void voice.speak(acc);
      }
    }
  };
  if (!visible) return null;
  return <>
    {!open && (
      <Button
        onClick={() => setOpen(true)}
        variant="ghost"
        className="fixed bottom-3 left-3 z-[60] h-28 w-28 p-0 hover:bg-transparent bg-transparent border-none shadow-none cursor-pointer focus-visible:ring-0 active:scale-95 transition-transform"
        aria-label="Abrir Quitério — assistente de leitura"
      >
        <QuiterioAgentMascot size={112} mood={loading ? "talking" : "idle"} />
      </Button>
    )}
    {open && (
      <>
        {/* Backdrop overlay for focus and easy outside click */}
        <div
          className="quiterio-backdrop fixed inset-0 z-[59] backdrop-blur-[2px] transition-opacity"
          onClick={close}
          aria-hidden="true"
        />

        <section
          aria-label="Conversa com Quitério"
          className="quiterio-window fixed left-1/2 top-1/2 z-[60] flex h-[min(90dvh,740px)] w-[min(94vw,640px)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl border border-border bg-background text-foreground"
        >
          <div aria-hidden="true" className="quiterio-stripe h-2 w-full shrink-0" />
          <header className="flex shrink-0 items-center gap-3 border-b border-border bg-secondary px-4 py-3">
            <QuiterioAvatar state={avatarState} analyser={voice.speaking ? voice.analyser : null} className="h-20 w-20 shrink-0 sm:h-24 sm:w-24" />
            <div className="min-w-0 flex-1">
              <h2 className="truncate text-base sm:text-lg font-bold">Quitério</h2>
              <p aria-live="polite" className="text-xs sm:text-sm text-muted-foreground">{voice.listening ? 'Ouvindo…' : voice.speaking ? 'Falando' : voice.preparing ? 'Preparando voz…' : loading ? 'Consultando o acervo…' : 'Seu guia de leitura 🐱'}</p>
              <Waveform active={voice.speaking || voice.listening} analyser={voice.analyser} />
              {voice.voiceSource && <p className="text-xs text-muted-foreground">{voice.voiceSource === 'fish' ? 'Fish Audio' : 'Voz do navegador'}</p>}
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={close}
              aria-label="Fechar Quitério"
              title="Fechar"
              className="rounded-full hover:bg-accent"
            >
              <X className="h-5 w-5" />
            </Button>
          </header>
      <Conversation className="min-h-0 flex-1">
        <ConversationContent className="gap-4 p-3 sm:p-4">
          {messages.map((m, i) => <Message key={i} from={m.role}>
            <MessageContent className={m.role === "user" ? "group-[.is-user]:bg-primary group-[.is-user]:text-primary-foreground" : ""}>
              {m.role === "assistant" ? m.content ? <MessageResponse>{m.content}</MessageResponse> : loading ? <Shimmer>Quitério está consultando...</Shimmer> : null : <p className="whitespace-pre-wrap break-words">{m.content}</p>}
            </MessageContent>
          </Message>)}
        </ConversationContent><ConversationScrollButton />
      </Conversation>
      {source && <p className="shrink-0 px-4 pb-1 text-xs text-muted-foreground">{source}</p>}
      {error && <p role="alert" className="shrink-0 px-4 py-2 text-sm text-destructive">{error}</p>}
      {voice.notice && <p role="status" className="shrink-0 px-4 pb-2 text-xs text-muted-foreground">{voice.notice}</p>}
      {voice.partial && <p className="shrink-0 px-4 pb-2 text-sm text-foreground">{voice.partial}…</p>}
      <div className="shrink-0 border-t border-border bg-secondary p-3">
        <PromptInput onSubmit={({ text }) => send(text)}>
          <PromptInputTextarea ref={textareaRef} value={input} onChange={e => setInput(e.target.value)} maxLength={2000} placeholder="Pergunte ao Quitério..." aria-label="Pergunte ao Quitério" disabled={loading} className="min-h-[48px] max-h-[120px] text-foreground" />
          <PromptInputFooter className="justify-between">
            <div className="flex gap-1">
              <Button type="button" variant="ghost" size="icon" aria-label={voice.listening ? 'Desligar microfone' : 'Falar por voz'} title={voice.supported ? 'Microfone' : 'Reconhecimento de voz indisponível neste navegador'} aria-pressed={voice.listening} disabled={!voice.supported || loading} onClick={() => voice.listening ? voice.stopListening() : void voice.startListening()}>{voice.listening ? <MicOff /> : <Mic />}</Button>
              <Button type="button" variant="ghost" size="icon" aria-label={voice.muted ? 'Ativar voz' : 'Silenciar voz'} title={voice.muted ? 'Ativar voz' : 'Silenciar voz'} aria-pressed={!voice.muted} onClick={voice.toggleMuted}>{voice.muted ? <VolumeX /> : <Volume2 />}</Button>
              {(voice.speaking || voice.preparing) && <Button type="button" variant="ghost" size="icon" aria-label="Parar fala" title="Parar fala" onClick={voice.stopSpeech}><Square /></Button>}
            </div>
            <PromptInputSubmit aria-label={loading ? "Parar resposta" : "Enviar pergunta"} status={loading ? "streaming" : "ready"} onStop={() => requestRef.current?.abort()} disabled={!loading && !input.trim()} />
          </PromptInputFooter>
        </PromptInput>
      </div>
        </section>
      </>
    )}
  </>;
}
