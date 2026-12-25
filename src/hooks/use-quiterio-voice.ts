import { useCallback, useEffect, useRef, useState } from 'react';
import { speechChunks } from '@/lib/quiterio-speech';
import { VoiceInputGuard, canUseBrowserFallback } from '@/lib/voice-guard';
import { ECHO_COOLDOWN_MS, voiceQuestion } from '@/lib/voice-wake';
import { VoiceTurn } from '@/lib/voice-turn';
import { microphoneError } from '@/lib/microphone-errors';

type RecognitionResult = { isFinal: boolean; 0: { transcript: string } };
type Recognition = {
  lang: string; continuous: boolean; interimResults: boolean;
  onresult: ((event: { resultIndex: number; results: ArrayLike<RecognitionResult> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null; start(): void; abort(): void;
};
type SpeechWindow = Window & { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };

export function useQuiterioVoice(onQuestion: (text: string) => void) {
  const [muted, setMuted] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const [listening, setListening] = useState(false);
  const [micEnabled, setMicEnabled] = useState(false);
  const [supported, setSupported] = useState(false);
  const [partial, setPartial] = useState('');
  const [notice, setNotice] = useState('');
  const [voiceSource, setVoiceSource] = useState<'fish' | 'browser' | null>(null);
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
  const contextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const urlRef = useRef('');
  const requestRef = useRef<AbortController | null>(null);
  const recognitionRef = useRef<Recognition | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const micSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const settleRef = useRef<(() => void) | null>(null);
  const generationRef = useRef(0);
  const captureRef = useRef(0);
  const enabledRef = useRef(false);
  const disposedRef = useRef(false);
  const restartRef = useRef<(() => void) | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const turnRef = useRef<VoiceTurn | null>(null);
  const guardRef = useRef(new VoiceInputGuard());
  const mutedRef = useRef(muted);
  mutedRef.current = muted;
  const questionRef = useRef(onQuestion);
  questionRef.current = onQuestion;

  const pauseListening = useCallback(() => {
    captureRef.current++;
    turnRef.current?.cancel(); turnRef.current = null;
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
    const recognition = recognitionRef.current;
    recognitionRef.current = null;
    recognition?.abort();
    streamRef.current?.getTracks().forEach(track => track.stop());
    streamRef.current = null;
    micSourceRef.current?.disconnect(); micSourceRef.current = null;
    setListening(false); setPartial(''); setAnalyser(null);
  }, []);

  const stopListening = useCallback(() => {
    enabledRef.current = false; setMicEnabled(false);
    pauseListening();
  }, [pauseListening]);

  const scheduleListening = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (enabledRef.current && !disposedRef.current && !document.hidden) {
      timerRef.current = setTimeout(() => restartRef.current?.(), Math.max(ECHO_COOLDOWN_MS, guardRef.current.waitMs(Date.now())));
    }
  }, []);

  const finishTurn = useCallback(() => {
    guardRef.current.endTurn(Date.now()); scheduleListening();
  }, [scheduleListening]);

  const stopSpeech = useCallback(() => {
    generationRef.current++;
    requestRef.current?.abort(); requestRef.current = null;
    const audio = audioRef.current;
    if (audio) { audio.pause(); audio.onplaying = null; audio.onended = null; audio.onerror = null; audio.removeAttribute('src'); audio.load(); }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    settleRef.current?.(); settleRef.current = null;
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = '';
    setSpeaking(false); setPreparing(false); setAnalyser(null);
    finishTurn();
  }, [finishTurn]);

  const unlockAudio = useCallback(async () => {
    if (!contextRef.current) contextRef.current = new AudioContext();
    await contextRef.current.resume();
    return contextRef.current;
  }, []);

  const beginTurn = useCallback(() => {
    stopSpeech(); pauseListening(); guardRef.current.startTurn();
  }, [stopSpeech, pauseListening]);

  const speak = useCallback(async (text: string) => {
    beginTurn();
    if (mutedRef.current) { finishTurn(); return; }
    const generation = generationRef.current;
    setNotice(''); setPreparing(true);
    try {
      for (const chunk of speechChunks(text)) {
        if (generation !== generationRef.current) return;
        const controller = new AbortController(); requestRef.current = controller;
        let started = false;
        try {
          const response = await fetch('/api/tts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: chunk }), signal: controller.signal });
          if (!response.ok || response.status === 204) throw new Error('Fish Audio indisponível.');
          const context = await unlockAudio();
          if (generation !== generationRef.current) return;
          let audio = audioRef.current;
          if (!audio) {
            audio = new Audio(); audioRef.current = audio;
            const source = context.createMediaElementSource(audio);
            const node = context.createAnalyser(); node.fftSize = 512; node.smoothingTimeConstant = 0.25;
            source.connect(node); node.connect(context.destination); analyserRef.current = node;
          }
          const player = audio;
          const canStream = typeof MediaSource !== 'undefined' && MediaSource.isTypeSupported('audio/mpeg') && response.body;
          let feed: Promise<void> | null = null;
          if (canStream && response.body) {
            // Stream the POST response without putting conversation text in URLs.
            const media = new MediaSource();
            urlRef.current = URL.createObjectURL(media); player.src = urlRef.current;
            const reader = response.body.getReader();
            feed = new Promise<void>((resolve, reject) => {
              controller.signal.addEventListener('abort', () => { void reader.cancel(); resolve(); }, { once: true });
              media.addEventListener('sourceopen', () => {
                void (async () => {
                  const buffer = media.addSourceBuffer('audio/mpeg');
                  while (!controller.signal.aborted) {
                    const { value, done } = await reader.read();
                    if (done) break;
                    if (!value) continue;
                    await new Promise<void>((ok, fail) => {
                      const cleanup = () => { buffer.removeEventListener('updateend', updated); buffer.removeEventListener('error', failed); controller.signal.removeEventListener('abort', cancelled); };
                      const updated = () => { cleanup(); ok(); };
                      const failed = () => { cleanup(); fail(new Error('Áudio indisponível.')); };
                      const cancelled = () => { cleanup(); ok(); };
                      buffer.addEventListener('updateend', updated, { once: true });
                      buffer.addEventListener('error', failed, { once: true });
                      controller.signal.addEventListener('abort', cancelled, { once: true });
                      try { buffer.appendBuffer(new Uint8Array(value).buffer); } catch (e) { cleanup(); fail(e); }
                    });
                  }
                  if (!controller.signal.aborted && media.readyState === 'open') media.endOfStream();
                  resolve();
                })().catch(reject);
              }, { once: true });
            });
          } else {
            const blob = await response.blob();
            if (generation !== generationRef.current) return;
            urlRef.current = URL.createObjectURL(blob); player.src = urlRef.current;
          }
          const playback = new Promise<void>((resolve, reject) => {
            settleRef.current = resolve;
            player.onended = () => resolve();
            player.onerror = () => reject(new Error('Não foi possível reproduzir o áudio.'));
            player.onplaying = () => {
              if (generation !== generationRef.current) return;
              started = true; guardRef.current.markSpoken(chunk, Date.now());
              setVoiceSource('fish'); setAnalyser(analyserRef.current); setPreparing(false); setSpeaking(true);
            };
            void player.play().catch(reject);
          });
          await Promise.all([playback, ...(feed ? [feed] : [])]);
        } catch {
          const audio = audioRef.current;
          if (audio) { audio.pause(); audio.onplaying = null; audio.onended = null; audio.onerror = null; }
          const canFallback = canUseBrowserFallback(controller.signal.aborted, mutedRef.current, started);
          controller.abort();
          if (!canFallback || generation !== generationRef.current) return;
          setNotice('Usando a voz do navegador.'); setVoiceSource('browser'); setAnalyser(null);
          if (!('speechSynthesis' in window)) { setNotice('Voz indisponível neste navegador. A resposta está disponível em texto.'); return; }
          await new Promise<void>(resolve => {
            const utterance = new SpeechSynthesisUtterance(chunk);
            utterance.lang = 'pt-BR'; utterance.pitch = 1.15;
            const voice = window.speechSynthesis.getVoices().find(v => v.lang.startsWith('pt'));
            if (voice) utterance.voice = voice;
            settleRef.current = resolve;
            utterance.onstart = () => {
              if (generation !== generationRef.current) return;
              guardRef.current.markSpoken(chunk, Date.now()); setPreparing(false); setSpeaking(true);
            };
            utterance.onend = utterance.onerror = () => resolve();
            window.speechSynthesis.speak(utterance);
          });
        } finally {
          const audio = audioRef.current;
          if (audio) { audio.onplaying = null; audio.onended = null; audio.onerror = null; }
          if (urlRef.current && generation === generationRef.current) { URL.revokeObjectURL(urlRef.current); urlRef.current = ''; }
        }
      }
    } finally {
      if (generation === generationRef.current) {
        setSpeaking(false); setPreparing(false); setAnalyser(null); requestRef.current = null; settleRef.current = null;
        finishTurn();
      }
    }
  }, [beginTurn, finishTurn, unlockAudio]);

  const listen = useCallback(async () => {
    if (!enabledRef.current || disposedRef.current || document.hidden || recognitionRef.current) return;
    if (!guardRef.current.canListen(Date.now())) { scheduleListening(); return; }
    pauseListening(); setNotice('');
    const capture = captureRef.current;
    const speechWindow = window as SpeechWindow;
    const Constructor = speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;
    if (!Constructor) { stopListening(); setNotice('Reconhecimento de voz indisponível.'); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      if (capture !== captureRef.current || !enabledRef.current || disposedRef.current) { stream.getTracks().forEach(t => t.stop()); return; }
      streamRef.current = stream;
      const context = await unlockAudio();
      if (capture !== captureRef.current || !enabledRef.current || disposedRef.current) { stream.getTracks().forEach(t => t.stop()); return; }
      const source = context.createMediaStreamSource(stream); micSourceRef.current = source;
      const node = context.createAnalyser(); node.fftSize = 512; source.connect(node); setAnalyser(node);
      const recognition = new Constructor(); recognitionRef.current = recognition;
      recognition.lang = 'pt-BR'; recognition.continuous = false; recognition.interimResults = true;
      const turn = new VoiceTurn(text => {
        if (recognitionRef.current !== recognition || !enabledRef.current || disposedRef.current || !guardRef.current.canListen(Date.now())) return;
        const question = voiceQuestion(text);
        if (question && guardRef.current.acceptQuestion(question, Date.now())) {
          pauseListening(); questionRef.current(question);
        }
      });
      turnRef.current = turn;
      recognition.onresult = event => {
        if (recognitionRef.current !== recognition || !guardRef.current.canListen(Date.now())) return;
        const parts: string[] = [];
        let final = true;
        for (let i = 0; i < event.results.length; i++) {
          const result = event.results[i]; if (!result) continue;
          parts.push(result[0].transcript);
          if (!result.isFinal) final = false;
        }
        const text = parts.join(' ').trim(); setPartial(text); turn.update(text, final);
      };
      recognition.onerror = event => {
        if (recognitionRef.current !== recognition) return;
        const message = microphoneError(event.error);
        if (message) { stopListening(); setNotice(message); }
        else { pauseListening(); scheduleListening(); }
      };
      recognition.onend = () => {
        if (recognitionRef.current !== recognition) return;
        turn.finish();
        if (recognitionRef.current === recognition) { pauseListening(); scheduleListening(); }
      };
      recognition.start(); setListening(true);
    } catch {
      if (capture !== captureRef.current || disposedRef.current) return;
      stopListening(); setNotice('Não foi possível acessar o microfone. Verifique a permissão do navegador.');
    }
  }, [pauseListening, scheduleListening, stopListening, unlockAudio]);
  restartRef.current = () => { void listen(); };

  const startListening = useCallback(async () => {
    stopSpeech(); enabledRef.current = true; setMicEnabled(true);
    // A direct user tap can start listening immediately; speaker feedback remains guarded.
    guardRef.current.endTurn(Date.now() - ECHO_COOLDOWN_MS);
    await listen();
  }, [stopSpeech, listen]);
  const stop = useCallback(() => { stopListening(); stopSpeech(); setNotice(''); setVoiceSource(null); }, [stopSpeech, stopListening]);
  const toggleMuted = () => { mutedRef.current = !mutedRef.current; setMuted(mutedRef.current); if (mutedRef.current) stopSpeech(); };
  useEffect(() => {
    disposedRef.current = false;
    const w = window as SpeechWindow; setSupported(Boolean(w.SpeechRecognition || w.webkitSpeechRecognition));
    const visibility = () => { if (document.hidden) pauseListening(); else scheduleListening(); };
    document.addEventListener('visibilitychange', visibility);
    return () => {
      disposedRef.current = true; stop(); document.removeEventListener('visibilitychange', visibility);
      void contextRef.current?.close(); contextRef.current = null;
    };
  }, [stop, pauseListening, scheduleListening]);
  return { muted, speaking, preparing, listening, micEnabled, supported, partial, notice, voiceSource, analyser, audioElement: audioRef.current, speak, stop, stopSpeech, startListening, stopListening, toggleMuted, unlockAudio, beginTurn, finishTurn };
}
