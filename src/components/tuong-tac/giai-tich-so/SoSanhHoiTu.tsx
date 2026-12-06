import { useMemo } from 'preact/hooks';
import { Plot, Point, Segment, Label, Demo } from '../core';
import { fmt } from '../../../lib/math/format';
import { chiaDoi, lapDon, newton, dayCung, catTuyen, bacHoiQuy } from './lib/tim-nghiem';
import { BangLap } from './BangLap';

const GOC = 2.0945514815423265;
const f = (x: number) => x ** 3 - 2 * x - 5;

type Tone = 'chinh' | 'phu' | 'tot' | 'xau' | 'nhat' | 'nhan';

/**
 * So sánh tốc độ hội tụ của năm phương pháp trên x³ − 2x − 5 = 0, nghiệm ≈ 2,0945514815:
 * đồ thị log₁₀|eₙ| theo n và bậc hội tụ ước lượng bằng hồi quy ln eₙ₊₁ theo ln eₙ.
 */
export default function SoSanhHoiTu() {
  const pp = useMemo(() => {
    const sai = (xs: number[]) => xs.map((x) => Math.abs(x - GOC));
    return [
      { key: 'chia-doi', ten: 'Chia đôi trên [2; 3]', tone: 'nhat' as Tone, e: sai(chiaDoi(f, 2, 3, { soBuoc: 45 }).buoc.map((b) => b.c)) },
      { key: 'lap-don', ten: 'Lặp đơn x = ∛(2x + 5), x₀ = 2', tone: 'phu' as Tone, e: sai(lapDon((x) => Math.cbrt(2 * x + 5), 2, { soBuoc: 30 }).x) },
      { key: 'day-cung', ten: 'Dây cung trên [2; 3]', tone: 'nhan' as Tone, e: sai(dayCung(f, 2, 3, { soBuoc: 30 }).x) },
      { key: 'cat-tuyen', ten: 'Cát tuyến, x₀ = 2, x₁ = 3', tone: 'tot' as Tone, e: sai(catTuyen(f, 2, 3, { soBuoc: 12 }).x) },
      { key: 'newton', ten: 'Newton, x₀ = 3', tone: 'xau' as Tone, e: sai(newton(f, (x) => 3 * x * x - 2, 3, { soBuoc: 8 }).buoc.map((b) => b.x)) },
    ];
  }, []);
  const lg = (e: number) => Math.max(-16, Math.log10(Math.max(e, 1e-16)));
  const soBuoc = (e: number[]) => {
    const i = e.findIndex((v) => v < 1e-10);
    return i < 0 ? '> ' + String(e.length - 1) : String(i);
  };

  return (
    <Demo
      title="So sánh tốc độ hội tụ trên x³ − 2x − 5 = 0"
      readout={
        <BangLap
          cot={['Phương pháp', 'số bước để sai số < 10⁻¹⁰', 'bậc hội tụ ước lượng']}
          hang={pp.map((m) => [m.ten, soBuoc(m.e), <span data-ket-qua={`bac-${m.key}`}>{fmt(bacHoiQuy(m.e), 2)}</span>])}
        />
      }
      note="Trục tung là log₁₀ của sai số: đường thẳng dốc xuống là hội tụ tuyến tính (bậc 1), đường cong cắm xuống ngày càng dốc là hội tụ bậc cao hơn. Bậc được ước lượng bằng hệ số góc của ln eₙ₊₁ theo ln eₙ; với chia đôi sai số không giảm đều nên chỉ có nghĩa trung bình."
    >
      <Plot x={[0, 32]} y={[-16, 1]} label="log₁₀ sai số theo số bước của năm phương pháp" xLabel="n" yLabel="log₁₀|eₙ|">
        {pp.map((m) =>
          m.e.slice(0, 33).map((e, n, arr) => (
            <g key={`${m.key}${n}`}>
              {n > 0 && <Segment from={[n - 1, lg(arr[n - 1]!)]} to={[n, lg(e)]} tone={m.tone} width={1.6} />}
              <Point x={n} y={lg(e)} r={2.6} tone={m.tone} />
            </g>
          )),
        )}
        {pp.map((m, i) => (
          <Label key={m.key} x={20} y={-0.2 - 1.1 * i} text={`● ${m.ten}`} tone={m.tone} />
        ))}
      </Plot>
    </Demo>
  );
}
