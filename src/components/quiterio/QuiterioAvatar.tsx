import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import quiterioVideo from "@/assets/quiterio_square.mp4.asset.json";

export type QuiterioState = "standby" | "listening" | "processing" | "speaking";

interface QuiterioAvatarProps {
  state: QuiterioState;
  analyser?: AnalyserNode | null;
  className?: string;
  videoSrc?: string;
}

export function QuiterioAvatar({
  state,
  analyser = null,
  className = "h-64 w-64 md:h-80 md:w-80",
  videoSrc = quiterioVideo.url,
}: QuiterioAvatarProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (state !== "speaking") {
      video.pause();
      video.currentTime = 0;
      video.playbackRate = 1;
      if (ringRef.current) ringRef.current.style.transform = "scale(1)";
      return;
    }

    // Sem analisador (voz reserva do navegador): reproduz o vídeo continuamente enquanto fala.
    if (!analyser) {
      video.playbackRate = 1;
      video.play().catch(() => {});
      return;
    }

    // Com analisador de áudio (Fish Audio): sincroniza a reprodução e cadência da boca com o volume da fala.
    const buf = new Uint8Array(analyser.frequencyBinCount);
    let raf = 0;
    let silenceFrames = 0;

    const syncLoop = () => {
      analyser.getByteFrequencyData(buf);
      let sum = 0;
      const voiceBins = Math.min(buf.length, 32);
      for (let i = 1; i < voiceBins; i++) sum += buf[i] ?? 0;
      const energy = sum / ((voiceBins - 1) * 255);

      if (energy > 0.05) {
        silenceFrames = 0;
        const rate = Math.min(1.4, Math.max(0.85, 0.85 + energy * 1.1));
        video.playbackRate = rate;
        if (video.paused) video.play().catch(() => {});
      } else {
        silenceFrames += 1;
        if (silenceFrames > 8 && !video.paused) {
          video.pause();
        }
      }

      if (ringRef.current) {
        const scale = 1 + Math.min(0.06, energy * 0.14);
        ringRef.current.style.transform = `scale(${scale.toFixed(3)})`;
      }

      raf = requestAnimationFrame(syncLoop);
    };

    raf = requestAnimationFrame(syncLoop);
    return () => {
      cancelAnimationFrame(raf);
      video.pause();
      video.playbackRate = 1;
      if (ringRef.current) ringRef.current.style.transform = "scale(1)";
    };
  }, [state, analyser]);

  return (
    <div className={`relative flex items-center justify-center select-none ${className}`}>
      {/* Halo suave em espera */}
      {state === "standby" && (
        <motion.div
          aria-hidden
          className="absolute -inset-2 rounded-full border-2 border-accent/35"
          animate={reducedMotion ? {} : { scale: [1, 1.03, 1], opacity: [0.35, 0.6, 0.35] }}
          transition={{ repeat: Infinity, duration: 3.6, ease: "easeInOut" }}
        />
      )}

      {/* Halo de escuta */}
      {state === "listening" && (
        <>
          <motion.div
            aria-hidden
            className="absolute -inset-3 rounded-full border-4 border-primary/75"
            animate={reducedMotion ? {} : { scale: [1, 1.09, 1], opacity: [0.9, 0.25, 0.9] }}
            transition={{ repeat: Infinity, duration: 1.4, ease: "easeInOut" }}
          />
          <motion.div
            aria-hidden
            className="absolute -inset-6 rounded-full border-2 border-primary/40"
            animate={reducedMotion ? {} : { scale: [0.96, 1.12, 0.96], opacity: [0.55, 0.1, 0.55] }}
            transition={{ repeat: Infinity, duration: 1.4, ease: "easeInOut", delay: 0.25 }}
          />
        </>
      )}

      {/* Halo de fala sincronizado com o áudio */}
      {state === "speaking" && (
        <div
          ref={ringRef}
          aria-hidden
          className="absolute -inset-3 rounded-full border-4 border-accent/90 shadow-[0_0_24px_var(--color-accent)] transition-transform duration-75"
        />
      )}

      {/* Sombra de chão */}
      <motion.div
        aria-hidden
        animate={reducedMotion ? {} : {
          scaleX: state === "speaking" ? [1, 0.88, 1] : state === "listening" ? [1, 0.94, 1] : [1, 0.96, 1],
          opacity: state === "speaking" ? [0.6, 0.35, 0.6] : [0.45, 0.35, 0.45],
        }}
        transition={{
          repeat: Infinity,
          ease: "easeInOut",
          duration: state === "speaking" ? 0.8 : state === "listening" ? 1.4 : 3.2,
        }}
        className="absolute -bottom-3 left-1/2 h-4 w-3/4 -translate-x-1/2 rounded-full bg-foreground/20 blur-md"
      />

      {/* Moldura redonda do Quitério com animação distinta por estado */}
      <motion.div
        animate={
          reducedMotion ? {} : state === "speaking"
            ? { y: [0, -5, 0], scale: [1, 1.025, 1], rotate: [0, -1, 1, 0] }
            : state === "listening"
              ? { y: [0, -3, 0], scale: [1, 1.03, 1], rotate: [0, 2.5, 0] }
              : { y: [0, -3, 0], scale: [1, 1.01, 1], rotate: 0 }
        }
        transition={{
          repeat: Infinity,
          ease: "easeInOut",
          duration: state === "speaking" ? 0.85 : state === "listening" ? 1.5 : 3.4,
        }}
        className="relative aspect-square h-full w-full overflow-hidden rounded-full border-4 border-accent bg-secondary shadow-2xl ring-4 ring-accent/30"
      >
        <video
          ref={videoRef}
          src={videoSrc}
          loop
          muted
          playsInline
          preload="auto"
          className="h-full w-full object-cover"
          aria-label="Quitério, o gatinho animado da biblioteca"
        />
      </motion.div>

      {/* Indicador de processamento */}
      {state === "processing" && (
        <div
          aria-hidden
          className="absolute -top-2 right-2 flex gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 shadow-lg"
        >
          {[0, 1, 2].map((n) => (
            <span
              key={n}
              className="quiterio-dot h-2 w-2 rounded-full bg-primary"
              style={{ animationDelay: `${n * 0.2}s` }}
            />
          ))}
        </div>
      )}
    </div>
  );
}