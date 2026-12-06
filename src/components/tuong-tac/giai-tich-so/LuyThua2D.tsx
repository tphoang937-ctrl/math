import { useMemo, useState } from 'preact/hooks';
import { Plot, Point, Segment, Line, Arrow, DraggablePoint, Select, Demo } from '../core';
import { fmt } from '../../../lib/math/format';
import { phuongPhapLuyThua, type MaTran } from './lib/tri-rieng';
import { BangLap, NutBuoc } from './BangLap';

interface PresetLuyThua {
  id: string;
  ten: string;
  A: MaTran;
  lam1: number;
  lam2: number;
  v1: [number, number];
  v2: [number, number];
  x0MacDinh: [number, number];
}

const PRESET: PresetLuyThua[] = [
  {
    id: 'khong-doi-xung',
    ten: 'A = [[4, 1], [2, 3]] (λ₁ = 5, λ₂ = 2)',
    A: [
      [4, 1],
      [2, 3],
    ],
    lam1: 5,
    lam2: 2,
    v1: [1, 1],
    v2: [1, -2],
    x0MacDinh: [1, 0],
  },
  {
    id: 'doi-xung',
    ten: 'A = [[5, 1], [1, 5]] (λ₁ = 6, λ₂ = 4 — chậm hơn)',
    A: [
      [5, 1],
      [1, 5],
    ],
    lam1: 6,
    lam2: 4,
    v1: [1, 1],
    v2: [1, -1],
    x0MacDinh: [1, -0.3],
  },
  {
    id: 'tri-rieng-am',
    ten: 'A = [[−5, 1], [2, −4]] (λ₁ = −6, λ₂ = −3 — đổi dấu)',
    A: [
      [-5, 1],
      [2, -4],
    ],
    lam1: -6,
    lam2: -3,
    v1: [1, -1],
    v2: [1, 2],
    x0MacDinh: [1, 0],
  },
];

const MAX = 14;

/**
 * Minh hoạ 2D phương pháp luỹ thừa: kéo vectơ khởi đầu x⁽⁰⁾ trên đường tròn đơn vị và xem các bước
 * chuẩn hoá x⁽ᵏ⁾ = Ax⁽ᵏ⁻¹⁾/‖Ax⁽ᵏ⁻¹⁾‖₂ quay dần về phương vectơ riêng trội v₁.
 */
export default function LuyThua2D({ preset = 'khong-doi-xung', buoc = 4 }: { preset?: string; buoc?: number }) {
  const [id, setId] = useState(preset);
  const P = PRESET.find((p) => p.id === id) ?? PRESET[0]!;
  const [x0, setX0] = useState<[number, number]>(P.x0MacDinh);
  const [k, setK] = useState(buoc);

  const buocDay = useMemo(() => phuongPhapLuyThua(P.A, x0, { soBuoc: MAX, chuan: '2' }), [P, x0]);
  const kHien = Math.min(k, buocDay.length - 1);
  const hien = buocDay.slice(0, kHien + 1);
  const cuoi = hien.at(-1)!;

  const vongTron = useMemo(() => {
    const pts: [number, number][] = [];
    const N = 64;
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * 2 * Math.PI;
      pts.push([Math.cos(a), Math.sin(a)]);
    }
    return pts;
  }, []);

  const tySo = Math.abs(P.lam2 / P.lam1);

  return (
    <Demo
      title="Phương pháp luỹ thừa trên mặt phẳng: hội tụ về phương vectơ riêng trội"
      controls={
        <>
          <Select
            label="Ma trận A"
            value={P.id}
            options={PRESET.map((p) => ({ value: p.id, label: p.ten }))}
            onChange={(v) => {
              const m = PRESET.find((x) => x.id === v)!;
              setId(v);
              setX0(m.x0MacDinh);
              setK(4);
            }}
          />
          <NutBuoc k={kHien} setK={setK} max={buocDay.length - 1} />
        </>
      }
      readout={
        <>
          <p>
            Bước k = {kHien}: thương Rayleigh μ⁽ᵏ⁾ = <strong data-ket-qua="lambda-uoc-luong">{fmt(cuoi.lambda, 6)}</strong> (λ₁ đúng ={' '}
            {fmt(P.lam1)}), tỷ số tốc độ |λ₂/λ₁| = <strong data-ket-qua="ty-so-hoi-tu">{fmt(tySo, 3)}</strong>. Kéo điểm x⁽⁰⁾ trên đường tròn.
          </p>
          <BangLap
            cot={['k', 'x⁽ᵏ⁾', 'Ax⁽ᵏ⁾', 'μ⁽ᵏ⁾ (Rayleigh)', '‖Ax⁽ᵏ⁾ − μ⁽ᵏ⁾x⁽ᵏ⁾‖₂']}
            hang={hien.map((b) => [
              String(b.k),
              `(${fmt(b.x[0]!, 4)}; ${fmt(b.x[1]!, 4)})`,
              `(${fmt(b.ax[0]!, 4)}; ${fmt(b.ax[1]!, 4)})`,
              fmt(b.lambda, 6),
              fmt(b.lech, 4),
            ])}
          />
        </>
      }
      note="Đường xanh lá là phương vectơ riêng trội v₁; đường nét đứt là phương v₂. Nếu x⁽⁰⁾ không nằm đúng trên v₂, thành phần theo v₁ được nhân thêm λ₁ ở mỗi bước nên lấn át dần thành phần theo v₂ với tốc độ (λ₂/λ₁)ᵏ."
    >
      <Plot x={[-1.4, 1.4]} y={[-1.4, 1.4]} xLabel="x₁" yLabel="x₂" height={340} label={`Quỹ đạo phương pháp luỹ thừa cho ${P.ten}`}>
        {vongTron.slice(1).map((p, i) => (
          <Segment key={`c${i}`} from={vongTron[i]!} to={p} tone="nhat" dashed width={1.1} />
        ))}
        <Line x0={0} y0={0} m={P.v1[1] / P.v1[0]} tone="tot" />
        <Line x0={0} y0={0} m={P.v2[1] / P.v2[0]} tone="nhat" dashed />
        {hien.slice(0, -1).map((b) => (
          <Point key={b.k} x={b.x[0]!} y={b.x[1]!} r={3} tone="nhat" />
        ))}
        <Arrow from={[0, 0]} to={[cuoi.x[0]!, cuoi.x[1]!]} tone="chinh" width={2.8} />
        <DraggablePoint
          x={x0[0]}
          y={x0[1]}
          label="x⁽⁰⁾"
          constrain={(x, y) => {
            const r = Math.hypot(x, y);
            return r < 1e-6 ? [1, 0] : [x / r, y / r];
          }}
          onChange={(x, y) => setX0([Number(x.toFixed(3)), Number(y.toFixed(3))])}
        />
      </Plot>
    </Demo>
  );
}
