import { useCallback, useEffect, useRef, useState } from 'react';
import { speechChunks } from '@/lib/quiterio-speech';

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
  const mutedRef = useRef(muted);
  mutedRef.current = muted;
  const questionRef = useRef(onQuestion);
  questionRef.current = onQuestion;

  const stopListening = useCallback(() => {
    const recognition = recognitionRef.current;
    recognitionRef.current = null;
    recognition?.abort();
    streamRef.current?.getTracks().forEach(track => track.stop());
    streamRef.current = null;
    micSourceRef.current?.disconnect(); micSourceRef.current = null;
    setListening(false); setPartial(''); setAnalyser(null);
  }, []);

  const stopSpeech = useCallback(() => {
    generationRef.current += 1;
    requestRef.current?.abort(); requestRef.current = null;
    if (audioRef.current) { audioRef.current.pause(); audioRef.current.removeAttribute('src'); audioRef.current.load(); }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    settleRef.current?.(); settleRef.current = null;
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = '';
    setSpeaking(false); setPreparing(false); setAnalyser(null);
  }, []);

  const unlockAudio = useCallback(async () => {
    if (!contextRef.current) contextRef.current = new AudioContext();
    await contextRef.current.resume();
    return contextRef.current;
  }, []);

  const speak = useCallback(async (text: string) => {
    stopSpeech(); stopListening();
    if (mutedRef.current) return;
    const generation = generationRef.current;
    setNotice(''); setPreparing(true);
    try {
      for (const chunk of speechChunks(text)) {
        if (generation !== generationRef.current) return;
        const controller = new AbortController(); requestRef.current = controller;
        try {
          const response = await fetch('/api/tts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: chunk }), signal: controller.signal });
          if (!response.ok) {
            const detail = await response.json().catch(() => null) as { message?: string } | null;
            throw new Error(detail?.message || `Fish Audio indisponível (${response.status}).`);
          }
          const blob = await response.blob();
          if (generation !== generationRef.current) return;
          const context = await unlockAudio();
          let audio = audioRef.current;
          if (!audio) {
            audio = new Audio(); audioRef.current = audio;
            const source = context.createMediaElementSource(audio);
            const node = context.createAnalyser(); node.fftSize = 256;
            source.connect(node); node.connect(context.destination); analyserRef.current = node;
          }
          if (urlRef.current) URL.revokeObjectURL(urlRef.current);
          urlRef.current = URL.createObjectURL(blob); audio.src = urlRef.current;
          setVoiceSource('fish'); setAnalyser(analyserRef.current);
          await new Promise<void>((resolve, reject) => {
            settleRef.current = resolve;
            audio.onended = () => { setSpeaking(false); resolve(); };
            audio.onerror = () => reject(new Error('Não foi possível reproduzir o áudio.'));
            audio.onplaying = () => { setPreparing(false); setSpeaking(true); };
            void audio.play().catch(reject);
          });
        } catch (error) {
          if (generation !== generationRef.current || controller.signal.aborted) return;
          setNotice(`${error instanceof Error ? error.message : 'Fish Audio indisponível.'} Voz do navegador.`);
          setVoiceSource('browser'); setAnalyser(null);
          if (!('speechSynthesis' in window)) { setNotice('Este navegador não oferece síntese de voz. A resposta continua disponível em texto.'); return; }
          await new Promise<void>(resolve => {
            const utterance = new SpeechSynthesisUtterance(chunk);
            utterance.lang = 'pt-BR'; utterance.pitch = 1.15;
            const voice = window.speechSynthesis.getVoices().find(v => v.lang.startsWith('pt'));
            if (voice) utterance.voice = voice;
            settleRef.current = resolve;
            utterance.onstart = () => { setPreparing(false); setSpeaking(true); };
            utterance.onend = () => { setSpeaking(false); resolve(); };
            utterance.onerror = () => { setSpeaking(false); resolve(); };
            window.speechSynthesis.speak(utterance);
          });
        }
      }
    } finally {
      if (generation === generationRef.current) {
        setSpeaking(false); setPreparing(false); setAnalyser(null); requestRef.current = null; settleRef.current = null;
        if (urlRef.current) URL.revokeObjectURL(urlRef.current);
        urlRef.current = '';
      }
    }
  }, [stopSpeech, stopListening, unlockAudio]);

  const startListening = useCallback(async () => {
    stopSpeech(); stopListening(); setNotice('');
    const generation = generationRef.current;
    const speechWindow = window as SpeechWindow;
    const Constructor = speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;
    if (!Constructor) { setNotice('Reconhecimento de voz indisponível. Use Chrome ou Edge, ou escreva sua pergunta.'); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (generation !== generationRef.current) { stream.getTracks().forEach(t => t.stop()); return; }
      streamRef.current = stream;
      const context = await unlockAudio();
      const source = context.createMediaStreamSource(stream); micSourceRef.current = source;
      const node = context.createAnalyser(); node.fftSize = 256; source.connect(node); setAnalyser(node);
      const recognition = new Constructor(); recognitionRef.current = recognition;
      recognition.lang = 'pt-BR'; recognition.continuous = false; recognition.interimResults = true;
      recognition.onresult = event => {
        if (recognitionRef.current !== recognition) return;
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i]; if (!result) continue;
          const text = result[0].transcript.trim(); setPartial(text);
          if (result.isFinal && text) { stopListening(); questionRef.current(text); break; }
        }
      };
      recognition.onerror = event => {
        if (recognitionRef.current !== recognition) return;
        setNotice(event.error === 'not-allowed' || event.error === 'service-not-allowed' ? 'Permita o microfone no navegador para falar com Quitério.' : event.error === 'no-speech' ? 'Não ouvi sua pergunta. Toque no microfone para tentar novamente.' : `Reconhecimento de voz: ${event.error}.`);
        stopListening();
      };
      recognition.onend = () => { if (recognitionRef.current === recognition) stopListening(); };
      recognition.start(); setListening(true);
    } catch {
      stopListening(); setNotice('Não foi possível acessar o microfone. Verifique a permissão do navegador.');
    }
  }, [stopSpeech, stopListening, unlockAudio]);

  const stop = useCallback(() => { stopSpeech(); stopListening(); }, [stopSpeech, stopListening]);
  const toggleMuted = () => { mutedRef.current = !mutedRef.current; setMuted(mutedRef.current); if (mutedRef.current) stopSpeech(); };
  useEffect(() => {
    const w = window as SpeechWindow; setSupported(Boolean(w.SpeechRecognition || w.webkitSpeechRecognition));
    return () => { stop(); void contextRef.current?.close(); };
  }, [stop]);
  return { muted, speaking, preparing, listening, supported, partial, notice, voiceSource, analyser, speak, stop, stopSpeech, startListening, stopListening, toggleMuted, unlockAudio };
}