import { useEffect, useState } from 'preact/hooks';

const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

/**
 * Đồng hồ cho chế độ luyện đề trọn vẹn.
 * Có `minutes` (thời gian ghi trên đề): đếm ngược. Đề không ghi thời gian: đếm xuôi,
 * người học có thể tự đặt số phút để chuyển sang đếm ngược.
 */
export default function ExamTimer({ minutes }: { minutes?: number }) {
  const [custom, setCustom] = useState<number | undefined>(undefined);
  const limit = minutes ?? custom;
  const countdown = limit !== undefined && limit > 0;
  const total = countdown ? limit * 60 : 0;
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const left = Math.max(0, total - elapsed);
  const done = countdown && left === 0;

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [running]);
  useEffect(() => {
    if (done) setRunning(false);
  }, [done]);

  return (
    <div class={`dong-ho${done ? ' het-gio' : ''}`}>
      <span class="so" role="timer" aria-live="off">
        {fmt(countdown ? left : elapsed)}
      </span>
      <button type="button" onClick={() => setRunning(!running)} disabled={done}>
        {running ? 'Tạm dừng' : elapsed === 0 ? 'Bắt đầu làm bài' : 'Tiếp tục'}
      </button>
      <button
        type="button"
        onClick={() => {
          setRunning(false);
          setElapsed(0);
        }}
      >
        Đặt lại
      </button>
      {minutes === undefined && (
        <label class="tu-dat">
          Tự đặt thời gian (phút){' '}
          <input
            type="number"
            min={1}
            max={600}
            inputMode="numeric"
            placeholder="đếm xuôi"
            value={custom ?? ''}
            onInput={(e) => {
              const v = parseInt((e.target as HTMLInputElement).value, 10);
              setCustom(Number.isFinite(v) && v > 0 ? v : undefined);
              setRunning(false);
              setElapsed(0);
            }}
          />
        </label>
      )}
      {done && <strong>Hết giờ!</strong>}
    </div>
  );
}
