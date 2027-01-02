import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { QuiterioChat } from '@/app/components/QuiterioChat';

const mocks = vi.hoisted(() => ({
  conversar: vi.fn(), speak: vi.fn(), finishTurn: vi.fn(), stop: vi.fn(),
}));
vi.mock('@tanstack/react-start', () => ({ useServerFn: () => mocks.conversar }));
vi.mock('@/lib/quiterio.functions', () => ({ conversarComQuiterio: mocks.conversar }));
vi.mock('@/components/quiterio/QuiterioAvatar', () => ({ QuiterioAvatar: () => null }));
vi.mock('@/components/quiterio/Waveform', () => ({ Waveform: () => null }));
vi.mock('@/hooks/use-quiterio-voice', () => ({ useQuiterioVoice: () => ({
  speaking: false, preparing: false, listening: false, muted: false, supported: false,
  speak: mocks.speak, finishTurn: mocks.finishTurn, stop: mocks.stop,
  stopSpeech: vi.fn(), beginTurn: vi.fn(), unlockAudio: vi.fn().mockResolvedValue(undefined),
}) }));

beforeEach(() => { vi.clearAllMocks(); });
afterEach(cleanup);

describe('Imported Quitério conversation', () => {
  it('keeps a failed question and retries it without repeating it in the history or speaking the error', async () => {
    mocks.conversar.mockResolvedValueOnce({ status: 'error', reply: 'O serviço está ocupado.', code: 'rate_limited' })
      .mockResolvedValueOnce({ status: 'ok', reply: 'A Missão Quitério tem cinco fases.', source: 'local' });
    render(<QuiterioChat books={[]} />);
    fireEvent.click(screen.getByRole('button', { name: 'Abrir Quitério — assistente de leitura' }));
    fireEvent.change(screen.getByRole('textbox', { name: 'Pergunte ao Quitério' }), { target: { value: 'Quantas fases tem o jogo?' } });
    fireEvent.click(screen.getByRole('button', { name: 'Enviar pergunta' }));
    const retry = await screen.findByRole('button', { name: 'Tentar pergunta novamente' });
    expect(screen.getByRole('textbox', { name: 'Pergunte ao Quitério' })).toHaveValue('Quantas fases tem o jogo?');
    expect(mocks.speak).not.toHaveBeenCalled();
    expect(mocks.finishTurn).toHaveBeenCalled();
    fireEvent.click(retry);
    await screen.findByText('A Missão Quitério tem cinco fases.');
    const payload = mocks.conversar.mock.calls[1]?.[0];
    expect(payload.data.messages.filter((m: { role: string }) => m.role === 'user')).toEqual([{ role: 'user', content: 'Quantas fases tem o jogo?' }]);
    expect(payload.data.messages.some((m: { content: string }) => m.content === 'O serviço está ocupado.')).toBe(false);
    expect(mocks.speak).toHaveBeenCalledWith('A Missão Quitério tem cinco fases.');
  });

  it('cancels a pending answer when closed and ignores the late result', async () => {
    let resolve: ((value: { status: 'ok'; reply: string; source: 'local' }) => void) | undefined;
    mocks.conversar.mockImplementationOnce(() => new Promise(done => { resolve = done; }));
    render(<QuiterioChat books={[]} />);
    fireEvent.click(screen.getByRole('button', { name: 'Abrir Quitério — assistente de leitura' }));
    fireEvent.change(screen.getByRole('textbox', { name: 'Pergunte ao Quitério' }), { target: { value: 'Tem aventura?' } });
    fireEvent.click(screen.getByRole('button', { name: 'Enviar pergunta' }));
    const signal: AbortSignal = mocks.conversar.mock.calls[0]?.[0].signal;
    fireEvent.click(screen.getByRole('button', { name: 'Fechar Quitério' }));
    expect(signal.aborted).toBe(true);
    resolve?.({ status: 'ok', reply: 'Resposta atrasada.', source: 'local' });
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(mocks.speak).not.toHaveBeenCalled();
  });
});