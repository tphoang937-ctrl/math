import { useEffect, useRef, useState } from 'preact/hooks';
import { answersMatch, parseAnswer } from '../../lib/expr';
import { recordExercise } from '../../lib/progress';
import { BanPhimKyHieu, BO_KY_HIEU } from '../tuong-tac/core/BanPhimKyHieu';

/** hàng nút ký hiệu dưới ô đáp số: 'dap-so' (mặc định: / − √ π ^ ngoặc), 'phan-so' (/ −), 'khong' */
export type KyHieuDapSo = 'dap-so' | 'phan-so' | 'khong';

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
export default function AnswerCheck({ values, tol = 1e-6, unit, ky_hieu = 'dap-so' }: { values: string[]; tol?: number; unit?: string; ky_hieu?: KyHieuDapSo }) {
  const ref = useRef<HTMLDivElement>(null);
  const oNhap = useRef<HTMLInputElement>(null);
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
            ref={oNhap}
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
      {ky_hieu !== 'khong' && <BanPhimKyHieu ky_hieu={ky_hieu === 'phan-so' ? BO_KY_HIEU.phanSo : BO_KY_HIEU.dapSo} o_nhap={oNhap} nhan="Chèn ký hiệu vào đáp số" />}
      {res && (
        <p id={`${exId}-kq`} class={res === 'dung' ? 'tt-ok' : 'tt-bad'} role="status">
          {res === 'dung' ? 'Chính xác!' : res === 'sai' ? 'Chưa đúng, thử lại hoặc xem lời giải.' : 'Không đọc được đáp số.'}
        </p>
      )}
    </div>
  );
}
