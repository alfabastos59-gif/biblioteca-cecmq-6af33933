import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useQuiterioVoice } from '@/hooks/use-quiterio-voice';

afterEach(() => { vi.unstubAllGlobals(); });
describe('Quitério microphone lifecycle', () => {
  it('submits recognized Portuguese speech and releases the microphone', async () => {
    const stop = vi.fn();
    const abort = vi.fn();
    const question = vi.fn();
    let recognition: FakeRecognition | undefined;
    class FakeRecognition {
      lang = ''; continuous = false; interimResults = false;
      onresult: ((event: { resultIndex: number; results: { isFinal: boolean; 0: { transcript: string } }[] }) => void) | null = null;
      onerror = null; onend = null;
      start() { recognition = this; }
      abort = abort;
    }
    vi.stubGlobal('SpeechRecognition', FakeRecognition);
    vi.stubGlobal('AudioContext', class {
      resume = vi.fn().mockResolvedValue(undefined);
      close = vi.fn().mockResolvedValue(undefined);
      createMediaStreamSource = () => ({ connect: vi.fn(), disconnect: vi.fn() });
      createAnalyser = () => ({ fftSize: 0 });
    });
    vi.stubGlobal('navigator', { mediaDevices: { getUserMedia: vi.fn().mockResolvedValue({ getTracks: () => [{ stop }] }) } });
    const { result, unmount } = renderHook(() => useQuiterioVoice(question));
    await act(async () => { await result.current.startListening(); });
    expect(recognition?.lang).toBe('pt-BR');
    expect(result.current.listening).toBe(true);
    act(() => { recognition?.onresult?.({ resultIndex: 0, results: [{ isFinal: true, 0: { transcript: 'Quitério, Tem Dom Quixote disponível?' } }] }); });
    await waitFor(() => expect(question).toHaveBeenCalledWith('Tem Dom Quixote disponível?'));
    expect(stop).toHaveBeenCalledOnce();
    expect(abort).toHaveBeenCalledOnce();
    expect(result.current.listening).toBe(false);
    unmount();
  });
  it('releases a late microphone permission result after the conversation closes', async () => {
    const stopTrack = vi.fn();
    let allow: ((value: { getTracks: () => { stop: typeof stopTrack }[] }) => void) | undefined;
    vi.stubGlobal('SpeechRecognition', class { start() {} abort() {} });
    vi.stubGlobal('navigator', { mediaDevices: { getUserMedia: () => new Promise(resolve => { allow = resolve; }) } });
    const { result, unmount } = renderHook(() => useQuiterioVoice(vi.fn()));
    let pending: Promise<void> | undefined;
    act(() => { pending = result.current.startListening(); });
    act(() => result.current.stop());
    await act(async () => { allow?.({ getTracks: () => [{ stop: stopTrack }] }); await pending; });
    expect(stopTrack).toHaveBeenCalledOnce();
    expect(result.current.listening).toBe(false);
    unmount();
  });
  it('falls back to native Portuguese speech when Fish Audio fails and cancels on close', async () => {
    const cancel = vi.fn();
    let utterance: { lang: string; onstart: (() => void) | null } | undefined;
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 503 }));
    vi.stubGlobal('SpeechSynthesisUtterance', class {
      lang = ''; pitch = 1; onstart = null; onend = null; onerror = null;
      constructor(public text: string) {}
    });
    vi.stubGlobal('speechSynthesis', { cancel, getVoices: () => [], speak: (u: typeof utterance) => { utterance = u; u?.onstart?.(); } });
    const { result, unmount } = renderHook(() => useQuiterioVoice(vi.fn()));
    let speech: Promise<void> | undefined;
    await act(async () => { speech = result.current.speak('Uma aventura na biblioteca.'); });
    expect(utterance?.lang).toBe('pt-BR');
    expect(result.current.voiceSource).toBe('browser');
    expect(result.current.speaking).toBe(true);
    await act(async () => { result.current.stop(); await speech; });
    expect(cancel).toHaveBeenCalled();
    expect(result.current.speaking).toBe(false);
    unmount();
  });
});