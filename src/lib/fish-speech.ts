import { speechChunks } from './quiterio-speech';

/**
 * Voz do Quitério (Fish Audio) para textos fixos da interface, como a
 * biografia do autor. Reaproveita a mesma rota de servidor do agente
 * (`/api/tts`, chave só no servidor) e, se ela falhar ou não estiver
 * configurada, cai para a voz do navegador — nunca fica mudo.
 *
 * Biografia é texto fixo: o áudio de cada trecho fica em cache na memória
 * do navegador durante a sessão, então ouvir de novo o mesmo autor não
 * gera (nem cobra) a voz outra vez.
 */

export type FishSpeechPhase = 'loading' | 'playing';
export type FishSpeechOutcome = 'fish' | 'browser' | 'stopped' | 'unavailable';

export interface FishSpeechCallbacks {
  onState?: (phase: FishSpeechPhase) => void;
  /** Chamado uma vez quando a Fish falha e a voz do navegador assume. */
  onFallback?: () => void;
}

type AudioLike = {
  src: string;
  play: () => Promise<void>;
  pause: () => void;
  onplaying: (() => void) | null;
  onended: (() => void) | null;
  onerror: (() => void) | null;
};

export interface FishSpeechDeps {
  fetchFn?: typeof fetch;
  createAudio?: () => AudioLike;
  /** `null` força "sem voz do navegador" (testes); omitido usa a do navegador. */
  synth?: SpeechSynthesis | null;
  createUrl?: (blob: Blob) => string;
  revokeUrl?: (url: string) => void;
  cache?: Map<string, Blob>;
}

const CACHE_LIMIT = 24;
const sharedCache = new Map<string, Blob>();

export class FishSpeechPlayer {
  private readonly deps: FishSpeechDeps;
  private readonly cache: Map<string, Blob>;
  private generation = 0;
  private controller: AbortController | null = null;
  private audio: AudioLike | null = null;
  private url = '';
  private settle: (() => void) | null = null;

  constructor(deps: FishSpeechDeps = {}) {
    this.deps = deps;
    this.cache = deps.cache ?? sharedCache;
  }

  private synth(): SpeechSynthesis | null {
    if ('synth' in this.deps) return this.deps.synth ?? null;
    return typeof window !== 'undefined' && 'speechSynthesis' in window
      ? window.speechSynthesis
      : null;
  }

  /** Para a fala atual (Fish ou navegador) e cancela pedidos em andamento. */
  stop(): void {
    this.generation++;
    this.controller?.abort();
    this.controller = null;
    if (this.audio) {
      this.audio.pause();
      this.audio.onplaying = null;
      this.audio.onended = null;
      this.audio.onerror = null;
    }
    if (this.url) (this.deps.revokeUrl ?? URL.revokeObjectURL)(this.url);
    this.url = '';
    this.synth()?.cancel();
    this.settle?.();
    this.settle = null;
  }

  private async fetchChunk(chunk: string, signal: AbortSignal): Promise<Blob> {
    const cached = this.cache.get(chunk);
    if (cached) return cached;
    const fetchFn = this.deps.fetchFn ?? fetch;
    const response = await fetchFn('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: chunk }),
      signal,
    });
    if (!response.ok || response.status === 204) {
      throw new Error('Fish Audio indisponível.');
    }
    const blob = await response.blob();
    if (!blob || blob.size === 0) throw new Error('Fish Audio devolveu áudio vazio.');
    this.cache.set(chunk, blob);
    while (this.cache.size > CACHE_LIMIT) {
      const oldest = this.cache.keys().next().value;
      if (oldest === undefined) break;
      this.cache.delete(oldest);
    }
    return blob;
  }

  private playBlob(blob: Blob, generation: number, callbacks: FishSpeechCallbacks): Promise<void> {
    const createAudio = this.deps.createAudio ?? (() => new Audio() as AudioLike);
    if (!this.audio) this.audio = createAudio();
    const audio = this.audio;
    this.url = (this.deps.createUrl ?? URL.createObjectURL)(blob);
    audio.src = this.url;
    return new Promise<void>((resolve, reject) => {
      this.settle = resolve;
      audio.onplaying = () => {
        if (generation === this.generation) callbacks.onState?.('playing');
      };
      audio.onended = () => resolve();
      audio.onerror = () => reject(new Error('Não foi possível reproduzir o áudio.'));
      audio.play().catch(reject);
    }).finally(() => {
      audio.onplaying = null;
      audio.onended = null;
      audio.onerror = null;
      if (this.url) (this.deps.revokeUrl ?? URL.revokeObjectURL)(this.url);
      this.url = '';
    });
  }

  private async speakWithBrowser(
    text: string,
    generation: number,
    callbacks: FishSpeechCallbacks,
  ): Promise<FishSpeechOutcome> {
    const synth = this.synth();
    if (!synth || typeof SpeechSynthesisUtterance === 'undefined') return 'unavailable';
    callbacks.onFallback?.();
    await new Promise<void>((resolve) => {
      this.settle = resolve;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'pt-BR';
      utterance.rate = 0.95;
      const voice = synth.getVoices().find((v) => v.lang.startsWith('pt'));
      if (voice) utterance.voice = voice;
      utterance.onstart = () => {
        if (generation === this.generation) callbacks.onState?.('playing');
      };
      utterance.onend = () => resolve();
      utterance.onerror = () => resolve();
      synth.speak(utterance);
    });
    return generation === this.generation ? 'browser' : 'stopped';
  }

  /**
   * Fala o texto inteiro com a voz Fish, em trechos de até 1200 caracteres
   * (limite da rota), buscando o próximo trecho enquanto o atual toca.
   * Se a Fish falhar em qualquer ponto, o restante é falado pela voz do
   * navegador, sem repetir o que já foi ouvido.
   */
  async speak(text: string, callbacks: FishSpeechCallbacks = {}): Promise<FishSpeechOutcome> {
    this.stop();
    const generation = this.generation;
    const chunks = speechChunks(text);
    if (chunks.length === 0) return 'unavailable';
    // Cria o elemento de áudio já no clique, como o hook do Quitério faz.
    if (!this.audio) {
      const createAudio = this.deps.createAudio ?? (() => new Audio() as AudioLike);
      this.audio = createAudio();
    }
    callbacks.onState?.('loading');
    const controller = new AbortController();
    this.controller = controller;

    type Settled = { blob: Blob } | { error: unknown };
    const wrap = (promise: Promise<Blob>): Promise<Settled> =>
      promise.then(
        (blob) => ({ blob }),
        (error) => ({ error }),
      );

    let pending = wrap(this.fetchChunk(chunks[0], controller.signal));
    for (let i = 0; i < chunks.length; i++) {
      const result = await pending;
      if (generation !== this.generation) return 'stopped';
      if ('error' in result) {
        controller.abort();
        return this.speakWithBrowser(chunks.slice(i).join(' '), generation, callbacks);
      }
      // Busca o próximo trecho em paralelo com a reprodução deste.
      if (i + 1 < chunks.length) {
        pending = wrap(this.fetchChunk(chunks[i + 1], controller.signal));
      }
      try {
        await this.playBlob(result.blob, generation, callbacks);
      } catch {
        if (generation !== this.generation) return 'stopped';
        controller.abort();
        return this.speakWithBrowser(chunks.slice(i).join(' '), generation, callbacks);
      }
      if (generation !== this.generation) return 'stopped';
    }
    return 'fish';
  }
}
