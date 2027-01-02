import { afterEach, describe, expect, it, vi } from 'vitest';
import { FishSpeechPlayer } from '@/lib/fish-speech';

class FakeAudio {
  src = '';
  onplaying: (() => void) | null = null;
  onended: (() => void) | null = null;
  onerror: (() => void) | null = null;
  pause = vi.fn();
  play = vi.fn(async () => {
    this.onplaying?.();
  });
  finish() {
    this.onended?.();
  }
}

function makePlayer(fetchFn: ReturnType<typeof vi.fn>, synth?: unknown, autoFinish = false) {
  const audios: FakeAudio[] = [];
  const player = new FishSpeechPlayer({
    fetchFn: fetchFn as unknown as typeof fetch,
    createAudio: () => {
      const audio = new FakeAudio();
      if (autoFinish) {
        const play = audio.play;
        audio.play = vi.fn(async () => {
          await play();
          queueMicrotask(() => audio.finish());
        });
      }
      audios.push(audio);
      return audio;
    },
    synth: (synth ?? null) as SpeechSynthesis | null,
    createUrl: () => 'blob:fake',
    revokeUrl: vi.fn(),
    cache: new Map(),
  });
  return { player, audios };
}

const okAudio = () =>
  vi.fn(async () => ({
    ok: true,
    status: 200,
    blob: async () => new Blob(['audio'], { type: 'audio/mpeg' }),
  }));

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Ouvir Bio com a voz Fish do Quitério', () => {
  it('toca a biografia pela rota /api/tts e mostra carregando → tocando', async () => {
    const fetchFn = okAudio();
    const { player, audios } = makePlayer(fetchFn);
    const states: string[] = [];
    const speech = player.speak('Biografia curta do autor.', {
      onState: (phase) => states.push(phase),
    });
    await vi.waitFor(() => expect(audios[0]?.play).toHaveBeenCalledOnce());
    expect(fetchFn).toHaveBeenCalledWith(
      '/api/tts',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ text: 'Biografia curta do autor.' }),
      }),
    );
    audios[0].finish();
    await expect(speech).resolves.toBe('fish');
    expect(states).toEqual(['loading', 'playing']);
  });

  it('sem a chave/Fish indisponível, cai para a voz do navegador sem travar', async () => {
    const fetchFn = vi.fn(async () => ({ ok: false, status: 503 }));
    let utterance: { text: string; lang: string; onstart: (() => void) | null; onend: (() => void) | null } | undefined;
    vi.stubGlobal(
      'SpeechSynthesisUtterance',
      class {
        lang = '';
        rate = 1;
        voice = null;
        onstart = null;
        onend = null;
        onerror = null;
        constructor(public text: string) {}
      },
    );
    const synth = {
      cancel: vi.fn(),
      getVoices: () => [],
      speak: (u: typeof utterance) => {
        utterance = u;
        u?.onstart?.();
        u?.onend?.();
      },
    };
    const { player } = makePlayer(fetchFn, synth);
    const onFallback = vi.fn();
    await expect(player.speak('Biografia do autor.', { onFallback })).resolves.toBe('browser');
    expect(onFallback).toHaveBeenCalledOnce();
    expect(utterance?.text).toBe('Biografia do autor.');
    expect(utterance?.lang).toBe('pt-BR');
  });

  it('clicar de novo para a voz Fish em andamento', async () => {
    const fetchFn = okAudio();
    const { player, audios } = makePlayer(fetchFn);
    const speech = player.speak('Biografia longa o bastante para parar no meio.');
    await vi.waitFor(() => expect(audios[0]?.play).toHaveBeenCalledOnce());
    player.stop();
    await expect(speech).resolves.toBe('stopped');
    expect(audios[0].pause).toHaveBeenCalled();
  });

  it('biografia longa vai em trechos de até 1200 caracteres, em sequência e com cache', async () => {
    const fetchFn = okAudio();
    const { player, audios } = makePlayer(fetchFn, undefined, true);
    const sentence = 'O autor escreveu muitos livros para a biblioteca da escola. ';
    const bio = sentence.repeat(50); // ~3000 caracteres
    await expect(player.speak(bio)).resolves.toBe('fish');
    const calls = (fetchFn as unknown as { mock: { calls: [string, { body: string }][] } }).mock
      .calls;
    const chunks = calls.map((call) => JSON.parse(call[1].body).text as string);
    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks.every((chunk) => chunk.length <= 1200)).toBe(true);
    // Um play por trecho, na ordem, sem cortar o texto. Trechos idênticos
    // já nascem do cache, então pode haver mais plays que chamadas.
    const playsFirst = audios[0].play.mock.calls.length;
    expect(playsFirst).toBeGreaterThanOrEqual(chunks.length);
    expect(chunks.join(' ').replace(/\s+/g, ' ')).toContain('escreveu muitos livros');

    // Ouvir o mesmo autor de novo usa o cache: nenhuma chamada nova à Fish.
    const callsBefore = fetchFn.mock.calls.length;
    await expect(player.speak(bio)).resolves.toBe('fish');
    expect(fetchFn.mock.calls.length).toBe(callsBefore);
    expect(audios[0].play).toHaveBeenCalledTimes(playsFirst * 2);
  });

  it('parar durante o carregamento cancela sem cair para a voz do navegador', async () => {
    let rejectFetch: ((error: Error) => void) | undefined;
    const fetchFn = vi.fn(
      (_url: string, init: { signal: AbortSignal }) =>
        new Promise((_resolve, reject) => {
          rejectFetch = reject;
          init.signal.addEventListener('abort', () => reject(new Error('abortado')));
        }),
    );
    const synth = { cancel: vi.fn(), getVoices: () => [], speak: vi.fn() };
    const { player } = makePlayer(fetchFn, synth);
    const onFallback = vi.fn();
    const speech = player.speak('Biografia do autor.', { onFallback });
    player.stop();
    await expect(speech).resolves.toBe('stopped');
    expect(onFallback).not.toHaveBeenCalled();
    expect(synth.speak).not.toHaveBeenCalled();
    expect(rejectFetch).toBeDefined();
  });
});
