import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, BookOpen, Expand, Pause, Play, Trophy, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Book, Loan, Student, UserSession } from '@/app/types';
import { getStoredAuthors } from '@/app/data/authorsData';
import { getStudentGameData, loadScoresMap, saveScoresMap } from '@/app/utils/quiterioScores';
import { emptyProgress, findGameStudent, gameLibraryData, parseProgress, progressKey } from './library-adapter';
import { gameDocument } from './game-document';
import catAsset from '@/assets/quiterio-2d/trot.png.asset.json';

interface Props {
  books: Book[];
  loans: Loan[];
  students: Student[];
  currentSession: UserSession;
  onSelectBook?: (book: Book) => void;
  onNavigateToCatalog?: () => void;
  onNavigateToRanking?: () => void;
  onBackToHome?: () => void;
}

export function MissaoQuiterioView({ books, loans, students, currentSession, onNavigateToCatalog, onNavigateToRanking, onBackToHome }: Props) {
  const [student, setStudent] = useState<Student | null>(currentSession.student || null);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const baseline = useRef(0);
  const answers = useRef({ correct: 0, total: 0, attempts: 0 });
  const [documentSource, setDocumentSource] = useState('');
  useEffect(() => { setDocumentSource(gameDocument()); }, []);
  const data = useMemo(() => student ? gameLibraryData(books, loans, student, getStoredAuthors()) : null, [books, loans, student]);
  const send = (message: Record<string, unknown>) => frame.current?.contentWindow?.postMessage({ channel: 'quiterio-2d', ...message }, '*');

  useEffect(() => {
    if (!student || !data) return;
    const key = progressKey(student);
    let progress = emptyProgress();
    try { progress = parseProgress(JSON.parse(localStorage.getItem(key) || 'null')) || progress; } catch { /* Unavailable storage starts a fresh run. */ }
    baseline.current = progress.pts;
    answers.current = { correct: 0, total: 0, attempts: 0 };
    const receive = (event: MessageEvent) => {
      if (event.source !== frame.current?.contentWindow || event.data?.channel !== 'quiterio-2d') return;
      const message = event.data;
      if (message.type === 'ready') send({ type: 'init', data, progress });
      if (message.type === 'answer') {
        answers.current.total++;
        if (message.correct === true) answers.current.correct++;
      }
      if (message.type === 'quiz-complete') answers.current.attempts++;
      if (message.type === 'save') {
        const next = parseProgress(message.progress);
        if (!next) return;
        const delta = Math.max(0, next.pts - baseline.current);
        const studentKey = student.studentCode || student.id;
        const current = getStudentGameData(studentKey, student.name);
        const map = loadScoresMap();
        map[studentKey.trim().toLowerCase()] = {
          ...current, score: current.score + delta, points: (current.points || 0) + delta,
          correctAnswers: current.correctAnswers + answers.current.correct,
          totalAnswered: current.totalAnswered + answers.current.total,
          attemptsCount: current.attemptsCount + answers.current.attempts,
          lastUpdated: new Date().toISOString(),
        };
        saveScoresMap(map);
        window.dispatchEvent(new Event('bmq_quiterio_scores_updated'));
        baseline.current = next.pts;
        answers.current = { correct: 0, total: 0, attempts: 0 };
        try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* Game remains playable. */ }
      }
    };
    window.addEventListener('message', receive);
    return () => window.removeEventListener('message', receive);
  }, [student, data]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) { setPaused(true); send({ type: 'pause', paused: true }); }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const identify = (event: React.FormEvent) => {
    event.preventDefault();
    const found = findGameStudent(students, code);
    if (!found) { setError('Código não encontrado. Confira sua carteirinha ou fale com a bibliotecária.'); return; }
    setError(''); setStudent(found);
  };

  return (
    <section className="relative z-10 w-full bg-background text-foreground">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex min-w-0 items-center gap-2">
          <Button variant="ghost" size="icon" title="Voltar à biblioteca" aria-label="Voltar à biblioteca" onClick={onBackToHome}><ArrowLeft /></Button>
          <h1 className="text-lg font-bold sm:text-xl">Missão Quitério</h1>
        </div>
        <div className="flex flex-wrap gap-1">
          <Button variant="ghost" size="icon" title="Catálogo" aria-label="Catálogo" onClick={onNavigateToCatalog}><BookOpen /></Button>
          <Button variant="ghost" size="icon" title="Ranking" aria-label="Ranking" onClick={onNavigateToRanking}><Trophy /></Button>
          {student && <>
            <Button variant="ghost" size="icon" title={paused ? 'Continuar jogo' : 'Pausar jogo'} aria-label={paused ? 'Continuar jogo' : 'Pausar jogo'} onClick={() => { send({ type: 'pause', paused: !paused }); setPaused(!paused); frame.current?.focus(); }}>{paused ? <Play /> : <Pause />}</Button>
            <Button variant="ghost" size="icon" title={muted ? 'Ativar som' : 'Silenciar som'} aria-label={muted ? 'Ativar som' : 'Silenciar som'} onClick={() => { send({ type: 'mute', muted: !muted }); setMuted(!muted); }}>{muted ? <VolumeX /> : <Volume2 />}</Button>
            <Button variant="ghost" size="icon" title="Tela cheia" aria-label="Tela cheia" onClick={() => stage.current?.requestFullscreen?.().catch(() => {})}><Expand /></Button>
          </>}
        </div>
      </div>
      <div ref={stage} className="relative h-[max(520px,calc(100dvh-150px))] w-full bg-background sm:h-[max(560px,calc(100dvh-150px))] [&:fullscreen]:h-dvh">
        {student && documentSource ? <iframe key={student.id} ref={frame} srcDoc={documentSource} title="Missão Quitério — Gatinho de Óculos" sandbox="allow-scripts" allow="autoplay" className="block h-full w-full border-0" /> :
          <div className="flex min-h-full items-center justify-center px-5 py-10">
            <form onSubmit={identify} className="w-full max-w-sm space-y-5">
              <img src={catAsset.url} alt="Quitério, gatinho de óculos" className="mx-auto h-36 w-44 object-contain" />
              <h2 className="text-2xl font-bold">Gatinho de Óculos</h2>
              <div className="space-y-2">
                <label htmlFor="quiterio-code" className="block text-sm font-medium">Código do aluno</label>
                <input id="quiterio-code" value={code} onChange={event => setCode(event.target.value)} autoComplete="off" autoCapitalize="characters" required className="w-full rounded-md border border-input bg-secondary px-4 py-3 text-foreground outline-none focus:ring-2 focus:ring-ring" />
              </div>
              {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
              <Button type="submit" className="w-full" size="lg">Iniciar jornada <Play /></Button>
            </form>
          </div>}
        {paused && student && <div className="quiterio-backdrop absolute inset-0 flex items-center justify-center"><Button size="lg" onClick={() => { send({ type: 'pause', paused: false }); setPaused(false); frame.current?.focus(); }}><Play /> Continuar jogo</Button></div>}
      </div>
    </section>
  );
}