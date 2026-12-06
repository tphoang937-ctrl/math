import { useEffect, useRef, useState } from 'preact/hooks';
import { answersMatch, parseAnswer } from '../../lib/expr';
import { recordExercise } from '../../lib/progress';

/** id bài tập lấy từ phần tử [data-bai-tap] gần nhất (do <BaiTap>/<CauThi> đặt). */
export function useExerciseId(ref: { current: HTMLElement | null }) {
  const [id, setId] = useState<string | null>(null);
  useEffect(() => {
    setId(ref.current?.closest<HTMLElement>('[data-bai-tap]')?.dataset.baiTap ?? null);
  }, []);
  return id;
}

/**
 * Ô nhập đáp số, chấm tự động. Chấp nhận phân số, dấu phẩy thập phân, sqrt, pi.
 * `values`: một hoặc nhiều đáp số đúng (biểu thức), `tol`: dung sai tương đối.
 */
export default function AnswerCheck({ values, tol = 1e-6, unit }: { values: string[]; tol?: number; unit?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const exId = useExerciseId(ref);
  const [txt, setTxt] = useState('');
  const [res, setRes] = useState<'dung' | 'sai' | 'loi' | null>(null);
  const expected = values.map(parseAnswer);

  const submit = (e: Event) => {
    e.preventDefault();
    const v = parseAnswer(txt);
    if (Number.isNaN(v)) {
      setRes('loi');
      return;
    }
    const ok = expected.some((x) => answersMatch(v, x, tol));
    setRes(ok ? 'dung' : 'sai');
    if (exId) recordExercise(exId, ok ? 'dung' : 'sai');
  };

  return (
    <div ref={ref} class="dap-so" data-cham-tu-dong>
      <form onSubmit={submit}>
        <label>
          Đáp số:{' '}
          <input
            value={txt}
            onInput={(e) => setTxt((e.target as HTMLInputElement).value)}
            placeholder="ví dụ 1/2, 0,5, sqrt(2)"
            inputMode="decimal"
            aria-describedby={res ? `${exId}-kq` : undefined}
          />
          {unit && <span> {unit}</span>}
        </label>
        <button type="submit">Kiểm tra</button>
      </form>
      {res && (
        <p id={`${exId}-kq`} class={res === 'dung' ? 'tt-ok' : 'tt-bad'} role="status">
          {res === 'dung' ? 'Chính xác!' : res === 'sai' ? 'Chưa đúng, thử lại hoặc xem lời giải.' : 'Không đọc được đáp số.'}
        </p>
      )}
    </div>
  );
}
