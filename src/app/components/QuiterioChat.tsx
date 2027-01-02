import { useState, useRef, useEffect } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { X, Mic, MicOff, Volume2, VolumeX, Square, Send, RotateCcw } from 'lucide-react';
import { QuiterioAvatar } from '@/components/quiterio/QuiterioAvatar';
import { Waveform } from '@/components/quiterio/Waveform';
import { useQuiterioVoice } from '@/hooks/use-quiterio-voice';
import { conversarComQuiterio } from '@/lib/quiterio.functions';
import { cleanReply } from '@/lib/assistant-response';
import { DEFAULT_AUTHORS } from '../data/authorsData';
import { localQuiterioAnswer } from '@/lib/quiterio-local';
import type { Book } from '../types';

type Msg = { role: 'user' | 'assistant'; content: string; failedQuestion?: string };
const GREETING = 'Oi! Eu sou o Quitério, o gatinho da biblioteca. Quer uma dica de livro de aventura, ficção ou um clássico?';

export function QuiterioChat({ books, visible = true }: { books: Book[]; visible?: boolean }) {
  const conversar = useServerFn(conversarComQuiterio);
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([{ role: 'assistant', content: GREETING }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const requestRef = useRef<AbortController | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const voice = useQuiterioVoice(text => { void send(text); });
  const avatarState = voice.speaking ? 'speaking' : loading || voice.preparing ? 'processing' : voice.listening ? 'listening' : 'standby';
  const close = () => {
    voice.stop(); requestRef.current?.abort(); requestRef.current = null;
    setOpen(false); setLoading(false); setInput(''); setError('');
    setMessages([{ role: 'assistant', content: GREETING }]);
  };
  useEffect(() => () => { requestRef.current?.abort(); }, []);
  useEffect(() => { if (!visible) close(); }, [visible]);
  const send = async (text: string) => {
    const content = text.trim();
    if (!content || loading || requestRef.current) return;
    voice.beginTurn(); void voice.unlockAudio().catch(() => {});
    setError(''); setInput(''); setLoading(true);
    const previous = messages.filter(message => !message.failedQuestion);
    const last = previous.at(-1);
    const next: Msg[] = last?.role === 'user' && last.content === content
      ? previous : [...previous, { role: 'user', content }];
    setMessages(next);
    const controller = new AbortController(); requestRef.current = controller;
    let answer = '';
    let failed = false;
    try {
      const result = await conversar({ data: {
        messages: next.slice(-12).map(({ role, content }) => ({ role, content: content.slice(0, 2000) })),
        books: books.slice(0, 5000).map(book => ({ title: book.title.slice(0, 500), author: book.author.slice(0, 500), category: book.category.slice(0, 200), availableCopies: Math.max(0, book.availableCopies), synopsis: (book.synopsis || '').slice(0, 1000) })),
      }, signal: controller.signal });
      answer = cleanReply(result.reply);
      failed = result.status === 'error';
    } catch {
      if (!controller.signal.aborted) answer = cleanReply(localQuiterioAnswer(content, books, DEFAULT_AUTHORS, messages.map(m => m.content).join(' ')));
    } finally {
      if (requestRef.current === controller) {
        requestRef.current = null; setLoading(false);
        if (answer && !controller.signal.aborted) {
          setMessages([...next, failed ? { role: 'assistant', content: answer, failedQuestion: content } : { role: 'assistant', content: answer }]);
          if (failed) { setInput(content); voice.finishTurn(); }
          else void voice.speak(answer);
        } else {
          voice.finishTurn();
          if (!controller.signal.aborted) { setError('Não foi possível responder agora. Tente novamente.'); setInput(content); }
        }
      }
    }
  };
  const stopResponse = () => {
    requestRef.current?.abort(); requestRef.current = null; setLoading(false); voice.stopSpeech();
  };
  const reset = () => {
    stopResponse(); voice.stop(); setMessages([{ role: 'assistant', content: GREETING }]); setInput(''); setError('');
  };
  if (!visible) return null;
  const lastUser = messages.map(m => m.role).lastIndexOf('user');
  const displayed = lastUser < 0 ? messages.slice(-1) : messages.slice(lastUser);
  return <Dialog open={open} onOpenChange={value => value ? setOpen(true) : close()}>
    {!open && <DialogTrigger asChild><Button variant="ghost" className="fixed bottom-3 left-3 z-[60] h-28 w-28 border-none bg-transparent p-0 shadow-none hover:bg-transparent active:scale-95" aria-label="Abrir Quitério — assistente de leitura">
      <QuiterioAvatar state="standby" className="h-28 w-28" />
    </Button></DialogTrigger>}
      <DialogContent aria-label="Conversa com Quitério" onOpenAutoFocus={event => { event.preventDefault(); inputRef.current?.focus(); }} className="quiterio-window neon-grid z-[60] flex h-[min(92dvh,760px)] w-[min(94vw,1100px)] max-w-none flex-col gap-0 overflow-hidden rounded-lg border border-border bg-background p-0 text-foreground md:h-[min(92dvh,580px)] [&>button:last-child]:hidden">
        <header className="flex shrink-0 items-center gap-2 border-b border-border px-4 py-3 sm:px-6 sm:py-4">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11px] uppercase text-primary">Biblioteca CECMQ</p>
            <DialogTitle className="neon-text text-base font-semibold sm:truncate sm:text-3xl">Agente Quitério</DialogTitle>
          </div>
          <span aria-live="polite" className="neon-chip inline-flex shrink-0 items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold"><span className={`h-2 w-2 rounded-full ${voice.speaking || voice.preparing || loading || voice.listening ? 'animate-pulse bg-primary' : 'bg-muted-foreground'}`} />{voice.speaking ? 'Falando' : voice.preparing || loading ? 'Pensando' : voice.listening ? 'Ouvindo' : 'Descansando'}</span>
          <Button variant="ghost" size="icon" onClick={reset} aria-label="Reiniciar conversa" title="Reiniciar conversa"><RotateCcw className="h-4 w-4" /></Button>
          <Button variant="ghost" size="icon" onClick={close} aria-label="Fechar Quitério" title="Fechar"><X className="h-5 w-5" /></Button>
        </header>
        <DialogDescription className="sr-only">Converse por texto ou voz sobre o acervo e os conhecimentos da biblioteca. Sem pesquisa na internet.</DialogDescription>
        <div className="quiterio-agent-layout min-h-0 flex-1 overflow-hidden p-3 sm:p-6">
          <section aria-label="Avatar do Quitério" className="quiterio-avatar-stage flex min-w-0 flex-col items-center justify-center">
            <QuiterioAvatar state={avatarState} analyser={voice.speaking && voice.voiceSource === 'fish' ? voice.analyser : null} audioElement={voice.audioElement} className="quiterio-main-avatar h-36 w-36 shrink-0 sm:h-64 sm:w-64 md:h-72 md:w-72" />
            <div className="mb-3 flex h-5 justify-center"><Waveform active={voice.speaking || voice.listening} analyser={voice.analyser} /></div>
            <p className="hidden text-center text-xs text-muted-foreground md:block">Seu companheiro de leitura</p>
          </section>
          <section aria-label="Mensagens do Quitério" className="neon-panel flex min-h-0 min-w-0 flex-col overflow-hidden rounded-lg">
          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3 sm:p-4">
          <div aria-live="polite" aria-busy={loading} className="space-y-3">
            {displayed.map((m, i) => <div key={i} className={`flex min-w-0 items-end gap-1 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <p className={`max-w-[92%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 text-sm leading-relaxed sm:text-base ${m.role === 'user' ? 'rounded-br-sm bg-primary text-primary-foreground' : 'neon-bubble rounded-bl-sm text-foreground'}`}>{m.content}</p>
              {m.failedQuestion && <Button variant="ghost" size="icon" className="shrink-0" aria-label="Tentar pergunta novamente" title="Tentar novamente" disabled={loading || voice.speaking || voice.preparing} onClick={() => void send(m.failedQuestion ?? '')}><RotateCcw className="h-4 w-4" /></Button>}
            </div>)}
            {loading && <p className="animate-pulse text-sm text-muted-foreground">Pensando…</p>}
          </div>
          {voice.partial && <p role="status" aria-label="Pergunta por voz" className="mt-2 break-words text-sm text-muted-foreground">{voice.partial}…</p>}
          {error && <p role="alert" className="mt-2 text-sm text-destructive">{error}</p>}
          {voice.notice && <p role="status" className="mt-2 text-xs text-muted-foreground">{voice.notice}</p>}
        </div>
        <form onSubmit={e => { e.preventDefault(); void send(input); }} className="flex shrink-0 items-center gap-1 border-t border-border bg-secondary p-2 sm:gap-2 sm:p-3">
          <Button type="button" variant="outline" size="icon" className="shrink-0" aria-label={voice.micEnabled ? 'Desativar microfone' : 'Ativar microfone'} title={voice.micEnabled ? 'Desativar microfone' : 'Ativar microfone'} aria-pressed={voice.micEnabled} disabled={!voice.supported || loading} onClick={() => voice.micEnabled ? voice.stopListening() : void voice.startListening()}>{voice.micEnabled ? <Mic /> : <MicOff />}</Button>
          <input ref={inputRef} value={input} onChange={e => setInput(e.target.value)} maxLength={2000} placeholder="Escreva para o Quitério…" aria-label="Pergunte ao Quitério" className="min-w-0 flex-1 rounded-full border border-border bg-background/60 px-4 py-2.5 text-base outline-none focus:ring-2 focus:ring-ring" />
          <Button type="button" variant="ghost" size="icon" className="shrink-0" aria-label={voice.muted ? 'Ativar voz' : 'Silenciar voz'} title={voice.muted ? 'Ativar voz' : 'Silenciar voz'} aria-pressed={!voice.muted} onClick={voice.toggleMuted}>{voice.muted ? <VolumeX /> : <Volume2 />}</Button>
          {loading || voice.speaking || voice.preparing ? <Button type="button" variant="outline" size="icon" aria-label="Parar resposta" title="Parar" onClick={stopResponse}><Square /></Button> : <Button type="submit" size="icon" disabled={!input.trim()} aria-label="Enviar pergunta" title="Enviar" className="neon-send h-11 w-11 shrink-0 rounded-full"><Send /></Button>}
        </form>
        </section>
        </div>
      </DialogContent>
  </Dialog>;
}
