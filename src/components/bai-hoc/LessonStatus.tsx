import { useEffect, useState } from 'preact/hooks';
import { load, setLessonStatus, subscribe, type LessonStatus as S } from '../../lib/progress';

/** Nút đánh dấu bài học: chưa học → đang học → đã học. */
export default function LessonStatus({ lessonId }: { lessonId: string }) {
  const [status, setStatus] = useState<S | null>(null);
  useEffect(() => {
    setStatus(load().lessons[lessonId]?.status ?? null);
    // mở bài lần đầu: tự chuyển sang "đang học"
    if (!load().lessons[lessonId]) setLessonStatus(lessonId, 'dang-hoc');
    return subscribe((s) => setStatus(s.lessons[lessonId]?.status ?? null));
  }, [lessonId]);
  const done = status === 'da-hoc';
  return (
    <div class="trang-thai-bai">
      <button
        type="button"
        class={done ? 'da-hoc' : ''}
        aria-pressed={done}
        onClick={() => setLessonStatus(lessonId, done ? 'dang-hoc' : 'da-hoc')}
      >
        {done ? '✓ Đã học xong' : 'Đánh dấu đã học'}
      </button>
    </div>
  );
}
