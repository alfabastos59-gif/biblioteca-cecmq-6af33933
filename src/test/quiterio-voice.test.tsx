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
    act(() => { recognition?.onresult?.({ resultIndex: 0, results: [{ isFinal: true, 0: { transcript: 'Tem Dom Quixote disponível?' } }] }); });
    await waitFor(() => expect(question).toHaveBeenCalledWith('Tem Dom Quixote disponível?'));
    expect(stop).toHaveBeenCalledOnce();
    expect(abort).toHaveBeenCalledOnce();
    expect(result.current.listening).toBe(false);
    unmount();
  });
});