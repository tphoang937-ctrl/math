import { useMemo, useState } from 'preact/hooks';
import { Demo, Plot, Polygon, Segment, Label, Slider } from '../core';
import { fmt } from '../../../lib/math/format';
import { moPhongPhuongSai } from './lib/uoc-luong';
import './thong-ke.css';

/**
 * Vì sao chia n − 1: mô phỏng 3000 mẫu cỡ n từ N(0; σ²), so trung bình của
 * Σ(x − x̄)²/n và Σ(x − x̄)²/(n − 1) với σ² thật.
 */
export default function ChechKhongChech({ n: n0 = 4, sigma = 2, hat_giong = 1 }: { n?: number; sigma?: number; hat_giong?: number }) {
  const [n, setN] = useState(n0);
  const r = useMemo(() => moPhongPhuongSai({ sigma, n, soLan: 3000, seed: hat_giong }), [n]);
  const s2 = sigma * sigma;
  const max = s2 * 1.4;
  const cot = (x: number, v: number, tone: 'xau' | 'tot') => (
    <Polygon points={[[x - 0.35, 0], [x + 0.35, 0], [x + 0.35, v], [x - 0.35, v]]} tone={tone} opacity={0.6} />
  );
  return (
    <Demo
      title="Ước lượng chệch và không chệch của phương sai"
      controls={<Slider label="Cỡ mẫu n" value={n} min={2} max={30} step={1} onChange={(v) => setN(Math.round(v))} />}
      readout={
        <>
          <p class="tk-so">
            Trung bình qua 3000 mẫu — <span class="tk-xau">chia n: {fmt(r.chiaN, 3)}</span>; <span class="tk-tot">chia n − 1: {fmt(r.chiaN1, 3)}</span>; giá trị thật σ² = {fmt(s2)}.
          </p>
          <p class="tk-so">Lý thuyết: E[Σ(x − x̄)²/n] = (n − 1)/n · σ² = {fmt(((n - 1) / n) * s2, 3)}.</p>
        </>
      }
      note="Cột đỏ: chia cho n luôn thấp hơn σ² (đường xanh) một lượng σ²/n, rõ nhất khi n nhỏ. Cột xanh: chia cho n − 1 cho trung bình đúng bằng σ² (sai khác chỉ do mô phỏng). Kéo n lớn: hai cách gần nhau."
    >
      <Plot x={[0, 3]} y={[0, max]} width={420} height={220} label="So sánh hai cách chia" xLabel="" yLabel="" grid={false}>
        {cot(1, r.chiaN, 'xau')}
        {cot(2, r.chiaN1, 'tot')}
        <Segment from={[0.3, s2]} to={[2.7, s2]} tone="chinh" dashed />
        <Label x={1} y={r.chiaN + max * 0.04} text="chia n" anchor="middle" />
        <Label x={2} y={r.chiaN1 + max * 0.04} text="chia n − 1" anchor="middle" />
        <Label x={2.72} y={s2} text="σ²" />
      </Plot>
    </Demo>
  );
}
