import { useRef, useState } from 'preact/hooks';
import { recordExercise } from '../../lib/progress';
import { useExerciseId } from './AnswerCheck';

/** Câu trắc nghiệm một đáp án đúng. `correct` là chỉ số (từ 0) của phương án đúng. */
export default function ChoiceCheck({ options, correct }: { options: string[]; correct: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const exId = useExerciseId(ref);
  const [picked, setPicked] = useState<number | null>(null);
  const letters = 'ABCDEFGH';
  return (
    <div ref={ref} class="trac-nghiem" data-cham-tu-dong role="radiogroup" aria-label="Chọn một phương án">
      {options.map((o, i) => (
        <button
          type="button"
          key={i}
          role="radio"
          aria-checked={picked === i}
          class={picked === null ? '' : i === correct && picked === i ? 'dung' : picked === i ? 'sai' : ''}
          onClick={() => {
            setPicked(i);
            if (exId) recordExercise(exId, i === correct ? 'dung' : 'sai');
          }}
        >
          <b>{letters[i]}.</b> {o}
        </button>
      ))}
      {picked !== null && (
        <p class={picked === correct ? 'tt-ok' : 'tt-bad'} role="status">
          {picked === correct ? 'Chính xác!' : 'Chưa đúng.'}
        </p>
      )}
    </div>
  );
}
