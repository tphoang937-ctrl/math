import { useMemo, useState } from 'preact/hooks';
import { Plot, FunctionGraph, DraggablePoint, Select, Toggle, Demo } from '../core';
import { fmt } from '../../../lib/math/format';
import { lagrange, mocDeu, saiSoCucDai } from './lib/noi-suy';
import { splineBacBa, giaTriSpline } from './lib/spline';

type Diem = [number, number];
const runge = (x: number) => 1 / (1 + 25 * x * x);
const PRESET: { id: string; ten: string; diem: Diem[]; f?: (x: number) => number; vx: [number, number]; vy: [number, number] }[] = [
  { id: 'ba-moc', ten: '3 mốc: (−1; 1), (0; 0), (1; 1)', diem: [[-1, 1], [0, 0], [1, 1]], vx: [-1.3, 1.3], vy: [-0.6, 1.6] },
  { id: 'runge', ten: '11 mốc đều của 1/(1 + 25x²)', diem: mocDeu(10, -1, 1).map((x) => [x, runge(x)] as Diem), f: runge, vx: [-1.1, 1.1], vy: [-1, 2.2] },
  { id: 'bac-thang', ten: '7 mốc dạng bậc thang', diem: [[0, 0], [1, 0], [2, 0], [3, 1], [4, 1], [5, 1], [6, 1]], vx: [-0.4, 6.4], vy: [-1, 2] },
];

/**
 * Spline bậc ba tự nhiên qua các mốc kéo được, so với đa thức nội suy cùng mốc.
 * Mômen Mᵢ = s''(xᵢ) là nghiệm hệ ba đường chéo; spline tự nhiên có M₀ = Mₙ = 0.
 */
export default function SplineBacBa({ preset = 'ba-moc' }: { preset?: string }) {
  const P0 = PRESET.find((p) => p.id === preset) ?? PRESET[0]!;
  const [id, setId] = useState(P0.id);
  const P = PRESET.find((p) => p.id === id)!;
  const [diem, setDiem] = useState<Diem[]>(P0.diem);
  const [hienDaThuc, setHienDaThuc] = useState(true);
  const xs = diem.map((d) => d[0]);
  const ys = diem.map((d) => d[1]);
  const s = useMemo(() => splineBacBa(xs, ys), [diem]);
  const S = useMemo(() => (x: number) => giaTriSpline(s, x), [s]);
  const Pn = useMemo(() => (x: number) => lagrange(xs, ys, x), [diem]);
  const coHam = P.f && diem.every((d, i) => d[0] === P.diem[i]![0] && d[1] === P.diem[i]![1]);
  const a = xs[0]!;
  const b = xs[xs.length - 1]!;
  const eS = coHam ? saiSoCucDai(P.f!, S, a, b, 4000) : NaN;
  const eP = coHam ? saiSoCucDai(P.f!, Pn, a, b, 4000) : NaN;

  /** Mốc giữ thứ tự tăng, cách nhau ít nhất 0,05; hai mốc đầu, cuối chỉ kéo theo chiều dọc. */
  const dat = (i: number, x: number, y: number) => {
    let nx = x;
    if (i === 0 || i === diem.length - 1) nx = diem[i]![0];
    else nx = Math.min(diem[i + 1]![0] - 0.05, Math.max(diem[i - 1]![0] + 0.05, x));
    const ny = Math.min(P.vy[1], Math.max(P.vy[0], y));
    setDiem(diem.map((d, j) => (j === i ? [nx, ny] : d)));
  };

  return (
    <Demo
      title="Spline bậc ba tự nhiên"
      controls={
        <>
          <Select
            label="Dữ liệu"
            value={id}
            options={PRESET.map((p) => ({ value: p.id, label: p.ten }))}
            onChange={(v) => {
              setId(v);
              setDiem(PRESET.find((p) => p.id === v)!.diem);
            }}
          />
          <Toggle label="Hiện đa thức nội suy cùng mốc" checked={hienDaThuc} onChange={setHienDaThuc} />
        </>
      }
      readout={
        <>
          <p>
            Mômen Mᵢ = s″(xᵢ): <strong data-ket-qua="mo-men">{s.M.map((m) => fmt(m, 3)).join('; ')}</strong>
          </p>
          {coHam && (
            <p>
              Sai số cực đại so với hàm gốc: spline <strong data-ket-qua="sai-so-spline">{fmt(eS, 3)}</strong>, đa thức nội suy bậc {xs.length - 1}{' '}
              <strong data-ket-qua="sai-so-da-thuc">{fmt(eP, 3)}</strong>.
            </p>
          )}
        </>
      }
      note="Đường xanh đậm là spline: trên mỗi đoạn là một đa thức bậc ba, nối với nhau trơn tới đạo hàm cấp hai. Đường đỏ là đa thức nội suy một mảnh qua cùng các mốc. Kéo một mốc: spline chỉ đổi đáng kể ở gần mốc đó, còn đa thức nội suy đổi trên cả đoạn."
    >
      <Plot x={P.vx} y={P.vy} label="Spline bậc ba tự nhiên và đa thức nội suy qua các mốc">
        {coHam && <FunctionGraph f={P.f!} tone="nhat" width={4} />}
        {hienDaThuc && (
          <g data-da-thuc="">
            <FunctionGraph f={Pn} domain={[a, b]} tone="xau" width={1.8} />
          </g>
        )}
        <FunctionGraph f={S} domain={[a, b]} tone="tot" width={3} />
        {diem.map((d, i) => (
          <DraggablePoint key={i} x={d[0]} y={d[1]} label={`Mốc thứ ${i + 1}`} onChange={(x, y) => dat(i, x, y)} />
        ))}
      </Plot>
    </Demo>
  );
}
