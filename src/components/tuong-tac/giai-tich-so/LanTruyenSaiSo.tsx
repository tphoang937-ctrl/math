import { useState } from 'preact/hooks';
import { Plot, Segment, Point, Label, Slider, Select, Demo } from '../core';
import { fmt } from '../../../lib/math/format';
import { khoangThat } from './lib/sai-so';

type Phep = 'cong' | 'tru' | 'nhan' | 'chia';

/** Giá trị và hai đạo hàm riêng (giải tích) của từng phép toán. */
const PHEP: Record<Phep, { ten: string; kyHieu: string; f: (x: number, y: number) => number; fx: (x: number, y: number) => number; fy: (x: number, y: number) => number }> = {
  cong: { ten: 'Tổng x + y', kyHieu: '+', f: (x, y) => x + y, fx: () => 1, fy: () => 1 },
  tru: { ten: 'Hiệu x − y', kyHieu: '−', f: (x, y) => x - y, fx: () => 1, fy: () => -1 },
  nhan: { ten: 'Tích x · y', kyHieu: '·', f: (x, y) => x * y, fx: (_x, y) => y, fy: (x) => x },
  chia: { ten: 'Thương x / y', kyHieu: '/', f: (x, y) => x / y, fx: (_x, y) => 1 / y, fy: (x, y) => -x / (y * y) },
};

/**
 * Lan truyền sai số qua một phép toán: x, y có sai số Δx, Δy; so sánh khoảng giá trị thật của
 * kết quả với ước lượng tuyến tính Δf ≈ |f'_x|Δx + |f'_y|Δy và sai số tương đối vào/ra.
 */
export default function LanTruyenSaiSo({
  phep = 'tru',
  x = 10.01,
  y = 10,
  dx = 0.005,
  dy = 0.005,
}: {
  phep?: Phep;
  x?: number;
  y?: number;
  dx?: number;
  dy?: number;
}) {
  const [p, setP] = useState<Phep>(phep);
  const [vx, setVx] = useState(x);
  const [vy, setVy] = useState(y);
  const [ex, setEx] = useState(dx);
  const [ey, setEy] = useState(dy);
  const P = PHEP[p];
  const f = P.f(vx, vy);
  const delta = Math.abs(P.fx(vx, vy)) * ex + Math.abs(P.fy(vx, vy)) * ey;
  const [lo, hi] = khoangThat(([a, b]) => P.f(a!, b!), [vx, vy], [ex, ey]);
  const dVao = Math.max(ex / Math.abs(vx), ey / Math.abs(vy));
  const dRa = f !== 0 ? delta / Math.abs(f) : Infinity;
  const khuech = dVao > 0 ? dRa / dVao : NaN;
  const m = Math.max(hi - lo, 2 * delta, 1e-9);
  const view: [number, number] = [Math.min(lo, f - delta) - 0.4 * m, Math.max(hi, f + delta) + 0.4 * m];
  const pct = (v: number) => (Number.isFinite(v) ? `${fmt(100 * v, 2)}%` : '∞');

  return (
    <Demo
      title="Sai số lan truyền qua phép tính"
      controls={
        <>
          <Select label="Phép tính" value={p} options={(Object.keys(PHEP) as Phep[]).map((k) => ({ value: k, label: PHEP[k].ten }))} onChange={setP} />
          <Slider label="x" value={vx} min={-20} max={20} step={0.01} onChange={setVx} format={(v) => fmt(v, 4)} />
          <Slider label="Δx" value={ex} min={1e-4} max={1} log onChange={setEx} format={(v) => fmt(v, 4)} />
          <Slider label="y" value={vy} min={-20} max={20} step={0.01} onChange={setVy} format={(v) => fmt(v, 4)} />
          <Slider label="Δy" value={ey} min={1e-4} max={1} log onChange={setEy} format={(v) => fmt(v, 4)} />
        </>
      }
      readout={
        <>
          <p>
            f = x {P.kyHieu} y = {fmt(f, 6)}. Ước lượng tuyến tính: Δf ≈ |∂f/∂x|·Δx + |∂f/∂y|·Δy ={' '}
            <strong data-ket-qua="delta-uoc-luong">{fmt(delta, 6)}</strong>; khoảng thật của f: [{fmt(lo, 6)}; {fmt(hi, 6)}].
          </p>
          <p>
            Sai số tương đối đầu vào lớn nhất: {pct(dVao)}; sai số tương đối của kết quả: <strong data-ket-qua="delta-tuong-doi-ra">{pct(dRa)}</strong>
            {Number.isFinite(khuech) && khuech > 5 ? ` — khuếch đại khoảng ${fmt(khuech, 0)} lần!` : '.'}
          </p>
        </>
      }
      note="Với phép cộng và trừ, sai số tuyệt đối cộng lại; với nhân và chia, sai số tương đối cộng lại. Thử phép trừ với x gần y để thấy sai số tương đối bùng lên."
    >
      <Plot x={view} y={[-1, 2]} height={180} grid={false} yLabel="" label="Khoảng giá trị thật và khoảng ước lượng của kết quả">
        <Segment from={[lo, 1]} to={[hi, 1]} tone="tot" width={8} />
        <Label x={view[0] + 0.02 * (view[1] - view[0])} y={1.45} text="khoảng thật của f" tone="tot" />
        <Segment from={[f - delta, 0]} to={[f + delta, 0]} tone="phu" width={8} />
        <Label x={view[0] + 0.02 * (view[1] - view[0])} y={0.45} text="f ± Δf (ước lượng tuyến tính)" tone="phu" />
        <Point x={f} y={1} />
        <Point x={f} y={0} />
      </Plot>
    </Demo>
  );
}
