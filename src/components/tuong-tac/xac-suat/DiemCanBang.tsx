import { useState } from 'preact/hooks';
import { Demo, Plot, Polygon, Segment, Label, Select, Slider } from '../core';
import { fmt } from '../../../lib/math/format';
import { chuanHoa, kyVong, phuongSai, type BangPhanPhoi } from './lib/roi-rac';
import Cot from './Cot';
import './xac-suat.css';

type Mau = 'tu-chinh' | 'du-an-x' | 'du-an-y' | 'xuc-xac';

const MAU: { value: Mau; label: string }[] = [
  { value: 'tu-chinh', label: 'Tự chỉnh trọng số trên 0, 1, …, 5' },
  { value: 'du-an-x', label: 'Lãi dự án X (nghìn đồng trên 1 triệu đồng vốn)' },
  { value: 'du-an-y', label: 'Lãi dự án Y (nghìn đồng trên 1 triệu đồng vốn)' },
  { value: 'xuc-xac', label: 'Số chấm của một con xúc xắc' },
];

const CO_DINH: Record<Exclude<Mau, 'tu-chinh'>, BangPhanPhoi> = {
  'du-an-x': { x: [-200, -100, 100, 300], p: [0.2, 0.1, 0.2, 0.5] },
  'du-an-y': { x: [-200, -100, 200, 400], p: [0.3, 0.2, 0.1, 0.4] },
  'xuc-xac': { x: [1, 2, 3, 4, 5, 6], p: Array(6).fill(1 / 6) },
};

/**
 * Kỳ vọng là điểm cân bằng: đặt khối lượng P(X = xᵢ) tại xᵢ trên một thanh cứng,
 * thanh nằm thăng bằng khi kê tại E(X). Độ lệch chuẩn đo độ trải của khối lượng quanh điểm đó.
 */
export default function DiemCanBang({ mau = 'tu-chinh' }: { mau?: Mau }) {
  const [m, setM] = useState<Mau>(mau);
  const [w, setW] = useState([1, 2, 3, 3, 2, 1]);
  const b: BangPhanPhoi = m === 'tu-chinh' ? { x: [0, 1, 2, 3, 4, 5], p: chuanHoa(w) } : CO_DINH[m];
  const E = kyVong(b);
  const D = phuongSai(b);
  const s = Math.sqrt(D);
  const lo = Math.min(b.x[0], E - s);
  const hi = Math.max(b.x[b.x.length - 1], E + s);
  const pad = (hi - lo) * 0.08 || 1;
  const rong = Math.min(...b.x.slice(1).map((v, i) => v - b.x[i])) * 0.7;
  const yMax = Math.max(...b.p) * 1.25;
  const tam = yMax * 0.12;
  const dv = m.startsWith('du-an') ? ' nghìn' : '';

  return (
    <Demo
      title="Kỳ vọng là điểm cân bằng"
      controls={
        <>
          <Select label="Phân phối" value={m} options={MAU} onChange={(v) => setM(v)} />
          {m === 'tu-chinh' &&
            w.map((v, k) => (
              <Slider
                key={k}
                label={`Trọng số tại ${k}`}
                value={v}
                min={0}
                max={20}
                step={0.5}
                onChange={(u) => setW(w.map((q, j) => (j === k ? u : q)))}
              />
            ))}
        </>
      }
      readout={
        <>
          <p>
            <strong>
              E(X) = {fmt(E, 4)}
              {dv}
            </strong>
            ; D(X) = {fmt(D, 4)}; σ(X) = √D(X) = {fmt(s, 4)}
            {dv}
          </p>
          <p>E(X) = Σ xᵢpᵢ = {b.x.map((v, i) => `${fmt(v)}·${fmt(b.p[i], 3)}`).join(' + ')}</p>
        </>
      }
      note="Tam giác đỏ là điểm kê E(X); dải xanh là [E(X) − σ; E(X) + σ]. Dồn trọng số ra hai đầu: kỳ vọng có thể đứng yên nhưng σ tăng. So sánh dự án X và Y: kỳ vọng lãi và độ rủi ro (σ) khác nhau thế nào?"
    >
      <Plot x={[lo - pad, hi + pad]} y={[-tam * 1.3, yMax]} height={300} label="Các cột xác suất đặt trên thanh, kê tại kỳ vọng" xLabel="x">
        <Polygon tone="tot" opacity={0.15} points={[[E - s, 0], [E + s, 0], [E + s, yMax], [E - s, yMax]]} />
        <Cot x={b.x} p={b.p} rong={rong} to={() => 'phu'} />
        <Segment from={[lo - pad / 2, 0]} to={[hi + pad / 2, 0]} tone="chinh" width={4} />
        <Polygon tone="xau" opacity={0.9} points={[[E, 0], [E - pad / 2, -tam], [E + pad / 2, -tam]]} />
        <Label x={E} y={yMax * 0.94} text={`E(X) = ${fmt(E, 3)}`} tone="xau" anchor="middle" />
        <Segment from={[E, 0]} to={[E, yMax * 0.88]} tone="xau" dashed />
      </Plot>
    </Demo>
  );
}
