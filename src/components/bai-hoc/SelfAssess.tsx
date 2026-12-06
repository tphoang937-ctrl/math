import { useEffect, useRef, useState } from 'preact/hooks';
import { recordExercise } from '../../lib/progress';
import { useExerciseId } from './AnswerCheck';

/**
 * Tự đánh giá sau khi xem lời giải (cho bài tự luận, chứng minh).
 * Tự ẩn nếu bài tập đã có chấm tự động.
 */
export default function SelfAssess() {
  const ref = useRef<HTMLDivElement>(null);
  const exId = useExerciseId(ref);
  const [hidden, setHidden] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  useEffect(() => {
    const box = ref.current?.closest('[data-bai-tap]');
    if (box?.querySelector('[data-cham-tu-dong]')) setHidden(true);
  }, []);
  if (hidden) return <div ref={ref} hidden />;
  return (
    <div ref={ref} class="tu-danh-gia">
      <span>So với lời giải, bạn đã làm:</span>
      <button
        type="button"
        onClick={() => {
          if (exId) recordExercise(exId, 'tu-danh-gia-duoc');
          setDone('Đã ghi: làm được.');
        }}
      >
        Đúng
      </button>
      <button
        type="button"
        onClick={() => {
          if (exId) recordExercise(exId, 'tu-danh-gia-chua');
          setDone('Đã ghi: cần ôn lại.');
        }}
      >
        Chưa đúng
      </button>
      {done && <span role="status">{done}</span>}
    </div>
  );
}
