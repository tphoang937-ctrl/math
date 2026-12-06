import { useMemo, useState } from 'preact/hooks';
import { Plot, FunctionGraph, Point, Segment, DraggablePoint, Slider, Select, Demo } from '../core';
import { compileFn } from '../../../lib/expr';
import { fmt } from '../../../lib/math/format';
import { lapDon, saiSoHauNghiem } from './lib/tim-nghiem';
import { BangLap } from './BangLap';

interface PresetLap {
  id: string;
  ten: string;
  phi: string;
  x0: number;
  nghiem: number;
  /** |φ′(x*)| */
  daoHam: number;
  /** hệ số co q trên khoảng [a; b] (nếu φ là ánh xạ co trên đó) */
  q?: { a: number; b: number; q: number };
  vx: [number, number];
  vy: [number, number];
}

const PRESET: PresetLap[] = [
  { id: 'cos', ten: 'x = cos x (mạng nhện xoáy vào)', phi: 'cos(x)', x0: 1, nghiem: 0.7390851332151607, daoHam: 0.6736, q: { a: 0.5, b: 1, q: 0.8415 }, vx: [0, 1.4], vy: [0, 1.2] },
  { id: 'exp', ten: 'x = e^(−x), từ ln x + x = 0', phi: 'exp(-x)', x0: 0.5, nghiem: 0.5671432904097838, daoHam: 0.5671, q: { a: 0.5, b: 1, q: 0.6066 }, vx: [0.3, 1.1], vy: [0.3, 0.8] },
  { id: 'can4', ten: 'x = ⁴√(x + 10), từ x⁴ − x − 10 = 0 (bậc thang)', phi: 'sqrt(sqrt(x + 10))', x0: 1, nghiem: 1.8555845286409378, daoHam: 0.0391, q: { a: 1, b: 2, q: 0.0415 }, vx: [0.8, 2.2], vy: [0.8, 2.2] },
  { id: 'phan-ky', ten: 'x = x⁴ − 10, cùng phương trình nhưng phân kỳ', phi: 'x^4 - 10', x0: 1.86, nghiem: 1.8555845286409378, daoHam: 25.56, vx: [1.75, 1.95], vy: [1.75, 1.95] },
];
const MAX = 30;

/**
 * Lặp đơn xₙ₊₁ = φ(xₙ) dạng mạng nhện trên đồ thị y = φ(x) và y = x; bảng lặp kèm đánh giá hậu
 * nghiệm q/(1 − q)·|xₙ − xₙ₋₁| khi φ là ánh xạ co với hệ số q đã biết.
 */
export default function LapDiemBatDong({ preset = 'cos', buoc = 4 }: { preset?: string; buoc?: number }) {
  const [id, setId] = useState(preset);
  const P = PRESET.find((p) => p.id === id) ?? PRESET[0]!;
  const phi = useMemo(() => compileFn(P.phi), [P.phi]);
  const [x0, setX0] = useState(P.x0);
  const [k, setK] = useState(buoc);
  const xs = useMemo(() => lapDon(phi, x0, { soBuoc: k }).x, [phi, x0, k]);
  const daiHan = useMemo(() => lapDon(phi, x0, { soBuoc: 60 }), [phi, x0]);
  const hoiTu = !daiHan.phanKy && Math.abs(daiHan.x.at(-1)! - P.nghiem) < 1e-6;
  const { vx, vy } = P;
  const kep = (v: number) => Math.max(Math.min(v, 1e6), -1e6);
  const duong: [number, number][] = [[xs[0]!, vy[0]]];
  for (let n = 0; n + 1 < xs.length; n++) {
    duong.push([kep(xs[n]!), kep(xs[n + 1]!)]);
    duong.push([kep(xs[n + 1]!), kep(xs[n + 1]!)]);
  }

  return (
    <Demo
      title="Lặp đơn (điểm bất động) và sơ đồ mạng nhện"
      controls={
        <>
          <Select
            label="Hàm lặp"
            value={P.id}
            options={PRESET.map((p) => ({ value: p.id, label: p.ten }))}
            onChange={(v) => {
              const Q = PRESET.find((p) => p.id === v)!;
              setId(v);
              setX0(Q.x0);
            }}
          />
          <Slider label="Số bước" value={k} min={0} max={MAX} step={1} onChange={(v) => setK(Math.round(v))} format={(v) => String(Math.round(v))} />
          <Slider label="x₀" value={x0} min={vx[0]} max={vx[1]} onChange={setX0} format={(v) => fmt(v, 4)} />
        </>
      }
      readout={
        <>
          <p>
            Điểm bất động x* ≈ {fmt(P.nghiem, 10)}, |φ′(x*)| ≈ {fmt(P.daoHam, 4)}. Kết luận:{' '}
            <strong data-ket-qua="ket-luan">
              {hoiTu ? `hội tụ (|φ′(x*)| < 1, mỗi bước sai số nhân khoảng ${fmt(P.daoHam, 3)})` : 'phân kỳ: các bước đi ra xa điểm bất động (|φ′(x*)| > 1)'}
            </strong>
            .
          </p>
          {P.q && (
            <p>
              Trên [{fmt(P.q.a)}; {fmt(P.q.b)}] có |φ′(x)| ≤ q = {fmt(P.q.q, 4)}: đánh giá hậu nghiệm |xₙ − x*| ≤ q/(1 − q)·|xₙ − xₙ₋₁|.
            </p>
          )}
          <BangLap
            cot={P.q ? ['n', 'xₙ', '|xₙ − xₙ₋₁|', 'hậu nghiệm', 'sai số thật'] : ['n', 'xₙ', '|xₙ − xₙ₋₁|', 'sai số thật']}
            hang={xs.map((x, n) => {
              const d = n > 0 ? Math.abs(x - xs[n - 1]!) : NaN;
              const r = [String(n), fmt(x, 8), n > 0 ? fmt(d, 3) : '—'];
              if (P.q) r.push(n > 0 ? fmt(saiSoHauNghiem(P.q.q, x, xs[n - 1]!), 3) : '—');
              r.push(fmt(Math.abs(x - P.nghiem), 3));
              return r;
            })}
          />
        </>
      }
      note="Từ xₙ đi thẳng đứng tới đồ thị y = φ(x) (được xₙ₊₁ = φ(xₙ)), rồi đi ngang tới đường y = x để đặt xₙ₊₁ lên trục hoành. φ′ > 0 cho hình bậc thang, φ′ < 0 cho hình xoáy ốc."
    >
      <Plot x={vx} y={vy} label={`Mạng nhện của lặp đơn ${P.ten}`}>
        <Segment from={[Math.min(vx[0], vy[0]), Math.min(vx[0], vy[0])]} to={[Math.max(vx[1], vy[1]), Math.max(vx[1], vy[1])]} tone="nhat" dashed />
        <FunctionGraph f={phi} />
        {duong.slice(1).map((p, i) => (
          <Segment key={i} from={duong[i]!} to={p} tone="phu" width={1.6} />
        ))}
        <Point x={P.nghiem} y={P.nghiem} tone="tot" hollow />
        <DraggablePoint x={x0} y={vy[0]} label="Điểm xuất phát x₀" constrain={(x) => [Math.min(vx[1], Math.max(vx[0], x)), vy[0]]} onChange={(x) => setX0(x)} />
      </Plot>
    </Demo>
  );
}
