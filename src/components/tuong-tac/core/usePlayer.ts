import { useEffect, useRef, useState } from 'preact/hooks';

export interface PlayerState {
  playing: boolean;
  /** tiến độ 0 → 1 */
  t: number;
  play: () => void;
  pause: () => void;
  reset: () => void;
  /** nhảy tới bước kế tiếp nếu dùng `steps` */
  next: () => void;
  prev: () => void;
  setT: (t: number) => void;
  /** chỉ số bước hiện tại (khi có `steps`) */
  step: number;
}

/**
 * Hoạt ảnh theo thời gian hoặc theo từng bước.
 *  - duration: thời gian chạy hết 0 → 1 (ms)
 *  - steps: nếu có, t được lượng tử hoá thành steps bước rời rạc (0..steps-1)
 * Tôn trọng prefers-reduced-motion: khi đó play() nhảy thẳng tới cuối.
 */
export function usePlayer({ duration = 4000, steps }: { duration?: number; steps?: number } = {}): PlayerState {
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const raf = useRef<number>(0);
  const start = useRef<{ time: number; t0: number } | null>(null);

  useEffect(() => {
    if (!playing) return;
    const reduced =
      typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setT(1);
      setPlaying(false);
      return;
    }
    const tick = (now: number) => {
      if (!start.current) start.current = { time: now, t0: t >= 1 ? 0 : t };
      const nt = Math.min(1, start.current.t0 + (now - start.current.time) / duration);
      setT(nt);
      if (nt < 1) raf.current = requestAnimationFrame(tick);
      else setPlaying(false);
    };
    raf.current = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf.current);
      start.current = null;
    };
  }, [playing]);

  const n = steps ?? 0;
  const step = n ? Math.min(n - 1, Math.floor(t * n)) : 0;
  const goStep = (k: number) => setT(n ? Math.min(n - 1, Math.max(0, k)) / n + 1e-9 : t);

  return {
    playing,
    t,
    step,
    play: () => setPlaying(true),
    pause: () => setPlaying(false),
    reset: () => {
      setPlaying(false);
      setT(0);
    },
    next: () => goStep(step + 1),
    prev: () => goStep(step - 1),
    setT,
  };
}
