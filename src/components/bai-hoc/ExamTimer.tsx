import { useEffect, useState } from 'preact/hooks';

/** Đồng hồ đếm ngược cho chế độ luyện đề trọn vẹn. */
export default function ExamTimer({ minutes }: { minutes: number }) {
  const total = minutes * 60;
  const [left, setLeft] = useState(total);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [running]);
  useEffect(() => {
    if (left === 0) setRunning(false);
  }, [left]);
  const mm = String(Math.floor(left / 60)).padStart(2, '0');
  const ss = String(left % 60).padStart(2, '0');
  return (
    <div class={`dong-ho${left === 0 ? ' het-gio' : ''}`} role="timer" aria-live="off">
      <span class="so">
        {mm}:{ss}
      </span>
      <button type="button" onClick={() => setRunning(!running)}>
        {running ? 'Tạm dừng' : left === total ? 'Bắt đầu làm bài' : 'Tiếp tục'}
      </button>
      <button
        type="button"
        onClick={() => {
          setRunning(false);
          setLeft(total);
        }}
      >
        Đặt lại
      </button>
      {left === 0 && <strong>Hết giờ!</strong>}
    </div>
  );
}
