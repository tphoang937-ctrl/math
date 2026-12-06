import { useMemo, useState } from 'preact/hooks';
import { Plot, Point, Line, Segment, Label, DraggablePoint, Select, Demo } from '../core';
import { fmt } from '../../../lib/math/format';
import { jacobi, gaussSeidel, dangLap, maTranLapSeidel, banKinhPho, chuanMaTran, cheoTroiHang, type Mat } from './lib/he-tuyen-tinh';
import { BangLap, NutBuoc } from './BangLap';

const PRESET: { id: string; ten: string; A: Mat; b: number[]; nghiem: [number, number]; x0: [number, number] }[] = [
  {
    id: 'cheo-troi',
    ten: '4x − y = 2, x + 3y = 7 (chéo trội)',
    A: [
      [4, -1],
      [1, 3],
    ],
    b: [2, 7],
    nghiem: [1, 2],
    x0: [-1, -1],
  },
  {
    id: 'cham',
    ten: 'x + 0,9y = 1,9; 0,9x + y = 1,9 (hội tụ chậm)',
    A: [
      [1, 0.9],
      [0.9, 1],
    ],
    b: [1.9, 1.9],
    nghiem: [1, 1],
    x0: [-1, 2.5],
  },
  {
    id: 'phan-ky',
    ten: 'x + 2y = 3, 3x + y = 4 (không chéo trội)',
    A: [
      [1, 2],
      [3, 1],
    ],
    b: [3, 4],
    nghiem: [1, 1],
    x0: [0.9, 1.1],
  },
  {
    id: 'doi-thu-tu',
    ten: '3x + y = 4, x + 2y = 3 (cùng hệ, đổi thứ tự phương trình)',
    A: [
      [3, 1],
      [1, 2],
    ],
    b: [4, 3],
    nghiem: [1, 1],
    x0: [-1, -1],
  },
];
const MAX = 30;
const VX: [number, number] = [-1.5, 3.5];
const VY: [number, number] = [-1.5, 3.5];

/**
 * Jacobi và Gauss–Seidel cho hệ 2 × 2 trên mặt phẳng: Jacobi đi thẳng từ x⁽ᵏ⁾ tới x⁽ᵏ⁺¹⁾, Seidel đi bậc thang
 * (cập nhật x trước rồi dùng ngay để tính y). Kèm bảng lặp, ‖B‖∞, bán kính phổ và đồ thị log sai số.
 */
export default function LapJacobiSeidel({ preset = 'cheo-troi', buoc = 3 }: { preset?: string; buoc?: number }) {
  const [id, setId] = useState(preset);
  const P = PRESET.find((p) => p.id === id) ?? PRESET[0]!;
  const [x0, setX0] = useState<[number, number]>(P.x0);
  const [k, setK] = useState(buoc);
  const J = useMemo(() => jacobi(P.A, P.b, x0, MAX), [P, x0]);
  const S = useMemo(() => gaussSeidel(P.A, P.b, x0, MAX), [P, x0]);
  const BJ = useMemo(() => dangLap(P.A, P.b).B, [P]);
  const rhoJ = banKinhPho(BJ);
  const rhoS = banKinhPho(maTranLapSeidel(P.A));
  const q = chuanMaTran(BJ, 'vc');
  const sai = (x: number[]) => Math.max(Math.abs(x[0]! - P.nghiem[0]), Math.abs(x[1]! - P.nghiem[1]));
  const ketLuan = (rho: number) => (rho < 1 ? `hội tụ (ρ = ${fmt(rho, 4)} < 1)` : `phân kỳ (ρ = ${fmt(rho, 4)} ≥ 1)`);
  const kk = Math.min(k, MAX);
  const lg = (e: number) => Math.max(-12, Math.min(4, Math.log10(Math.max(e, 1e-12))));
  const trong = (p: number[]) => p.every((v) => Math.abs(v) < 50);

  return (
    <Demo
      title="Lặp Jacobi và Gauss–Seidel trên mặt phẳng"
      controls={
        <>
          <Select
            label="Hệ"
            value={P.id}
            options={PRESET.map((p) => ({ value: p.id, label: p.ten }))}
            onChange={(v) => {
              const m = PRESET.find((p) => p.id === v)!;
              setId(v);
              setX0(m.x0);
              setK(1);
            }}
          />
          <NutBuoc k={kk} setK={setK} max={MAX} />
        </>
      }
      readout={
        <>
          <p>
            {cheoTroiHang(P.A) ? 'Ma trận chéo trội theo hàng.' : 'Ma trận không chéo trội theo hàng.'} ‖B‖∞ = <strong data-ket-qua="chuan-b">{fmt(q, 4)}</strong>; ρ(B
            <sub>J</sub>) = <span data-ket-qua="rho-jacobi">{fmt(rhoJ, 4)}</span>, ρ(B<sub>GS</sub>) = <span data-ket-qua="rho-seidel">{fmt(rhoS, 4)}</span>.
          </p>
          <p>
            Jacobi <strong data-ket-qua="ket-luan-jacobi">{ketLuan(rhoJ)}</strong>; Gauss–Seidel <strong data-ket-qua="ket-luan-seidel">{ketLuan(rhoS)}</strong>.
          </p>
          <BangLap
            cot={['k', 'Jacobi x⁽ᵏ⁾', 'sai số', 'Seidel x⁽ᵏ⁾', 'sai số']}
            hang={J.slice(0, kk + 1).map((xj, i) => {
              const xs = S[i]!;
              return [String(i), `(${fmt(xj[0]!, 5)}; ${fmt(xj[1]!, 5)})`, fmt(sai(xj), 2), `(${fmt(xs[0]!, 5)}; ${fmt(xs[1]!, 5)})`, fmt(sai(xs), 2)];
            })}
          />
        </>
      }
      note="Kéo điểm xuất phát x⁽⁰⁾. Các đoạn đi chéo là Jacobi (đổi x và y cùng lúc), các bậc thang là Gauss–Seidel (đổi x trước, rồi dùng x mới để đổi y); màu của hai phương pháp ghi ở đồ thị dưới. Đồ thị dưới: log₁₀ sai số theo k; độ dốc của đoạn thẳng xấp xỉ log₁₀ ρ. Đổi thứ tự phương trình của hệ phân kỳ (hệ thứ tư) làm ma trận chéo trội và cả hai phương pháp hội tụ."
    >
      <Plot x={VX} y={VY} label="Hai đường thẳng của hệ và đường đi của các phép lặp" xLabel="x" yLabel="y">
        <Line x0={0} y0={P.b[0]! / P.A[0]![1]!} m={-P.A[0]![0]! / P.A[0]![1]!} tone="nhat" />
        <Line x0={0} y0={P.b[1]! / P.A[1]![1]!} m={-P.A[1]![0]! / P.A[1]![1]!} tone="nhat" />
        {J.slice(0, kk + 1).map((p, i) =>
          i > 0 && trong(p) && trong(J[i - 1]!) ? <Segment key={`j${i}`} from={J[i - 1] as [number, number]} to={p as [number, number]} tone="phu" width={2} /> : null,
        )}
        {S.slice(0, kk + 1).map((p, i) => {
          if (i === 0 || !trong(p) || !trong(S[i - 1]!)) return null;
          const t = S[i - 1]!;
          return (
            <g key={`s${i}`}>
              <Segment from={[t[0]!, t[1]!]} to={[p[0]!, t[1]!]} tone="chinh" width={2} />
              <Segment from={[p[0]!, t[1]!]} to={[p[0]!, p[1]!]} tone="chinh" width={2} />
            </g>
          );
        })}
        {trong(J[kk]!) && <Point x={J[kk]![0]!} y={J[kk]![1]!} r={4} tone="phu" />}
        {trong(S[kk]!) && <Point x={S[kk]![0]!} y={S[kk]![1]!} r={4} tone="chinh" />}
        <Point x={P.nghiem[0]} y={P.nghiem[1]} r={8} tone="tot" hollow />
        <DraggablePoint x={x0[0]} y={x0[1]} label="Điểm xuất phát x⁽⁰⁾" onChange={(x, y) => setX0([x, y])} />
      </Plot>
      <Plot x={[0, MAX]} y={[-12, 4]} height={220} label="log₁₀ sai số theo số bước" xLabel="k" yLabel="log₁₀ sai số">
        {J.map((p, i) => (i > 0 ? <Segment key={`ej${i}`} from={[i - 1, lg(sai(J[i - 1]!))]} to={[i, lg(sai(p))]} tone="phu" width={1.6} /> : null))}
        {S.map((p, i) => (i > 0 ? <Segment key={`es${i}`} from={[i - 1, lg(sai(S[i - 1]!))]} to={[i, lg(sai(p))]} tone="chinh" width={1.6} /> : null))}
        <Point x={kk} y={lg(sai(J[kk]!))} r={3.5} tone="phu" />
        <Point x={kk} y={lg(sai(S[kk]!))} r={3.5} tone="chinh" />
        <Label x={18} y={3} text="● Jacobi" tone="phu" />
        <Label x={18} y={1.6} text="● Gauss–Seidel" tone="chinh" />
      </Plot>
    </Demo>
  );
}
