import { useMemo, useState } from 'preact/hooks';
import { Plot, FunctionGraph, Point, Segment, DraggablePoint, Select, Demo } from '../core';
import { compileFn } from '../../../lib/expr';
import { fmt } from '../../../lib/math/format';
import { newton, type KetLuanNewton } from './lib/tim-nghiem';
import { BangLap, NutBuoc } from './BangLap';

const PRESET = [
  { id: 'x2-2', ten: 'x² − 2 = 0, x₀ = 1 (hội tụ bậc hai)', f: 'x^2 - 2', df: '2*x', x0: 1, nghiem: Math.SQRT2, vx: [0, 2.6] as [number, number], vy: [-2.5, 4.5] as [number, number] },
  { id: 'chu-trinh', ten: 'x³ − 2x + 2 = 0, x₀ = 0 (chu trình)', f: 'x^3 - 2*x + 2', df: '3*x^2 - 2', x0: 0, nghiem: -1.7692923542386314, vx: [-2.6, 2] as [number, number], vy: [-4, 6] as [number, number] },
  { id: 'arctan', ten: 'arctan x = 0, x₀ = 1,5 (văng xa)', f: 'atan(x)', df: '1/(1 + x^2)', x0: 1.5, nghiem: 0, vx: [-7, 7] as [number, number], vy: [-2, 2] as [number, number] },
  { id: 'boi', ten: '(x − 1)² = 0, x₀ = 2 (nghiệm bội, chậm)', f: '(x - 1)^2', df: '2*(x - 1)', x0: 2, nghiem: 1, vx: [0.4, 2.3] as [number, number], vy: [-0.4, 1.6] as [number, number] },
];
const MAX = 12;

const KET_LUAN: Record<KetLuanNewton, string> = {
  'hoi-tu': 'hội tụ',
  'chu-trinh': 'rơi vào chu trình, không bao giờ tới nghiệm',
  'phan-ky': 'phân kỳ: các xₙ văng ngày càng xa',
  'dao-ham-bang-0': 'dừng vì f′(xₙ) = 0 (tiếp tuyến nằm ngang)',
  'chua-hoi-tu': 'chưa hội tụ sau 60 bước',
};

/**
 * Phương pháp Newton (tiếp tuyến): kéo x₀ trên trục hoành, mỗi bước vẽ tiếp tuyến tại (xₙ, f(xₙ))
 * cắt trục hoành ở xₙ₊₁. Bảng lặp kèm số chữ số đúng; kết luận hội tụ / chu trình / phân kỳ.
 */
export default function NewtonTiepTuyen({ preset = 'x2-2', buoc = 2 }: { preset?: string; buoc?: number }) {
  const [id, setId] = useState(preset);
  const P = PRESET.find((p) => p.id === id) ?? PRESET[0]!;
  const f = useMemo(() => compileFn(P.f), [P.f]);
  const df = useMemo(() => compileFn(P.df), [P.df]);
  const [x0, setX0] = useState(P.x0);
  const [k, setK] = useState(buoc);
  const day = useMemo(() => newton(f, df, x0, { soBuoc: MAX }).buoc, [f, df, x0]);
  const ketLuan = useMemo(() => newton(f, df, x0, { soBuoc: 60 }).ketLuan, [f, df, x0]);
  const hien = day.slice(0, Math.min(k, day.length - 1) + 1);
  const { vx, vy } = P;
  const chuSoDung = (x: number) => {
    const e = Math.abs(x - P.nghiem);
    return e === 0 ? '≥ 16' : e >= 1 ? '0' : String(Math.max(0, Math.floor(-Math.log10(2 * e))));
  };

  return (
    <Demo
      title="Phương pháp Newton (tiếp tuyến)"
      controls={
        <>
          <Select
            label="Phương trình"
            value={P.id}
            options={PRESET.map((p) => ({ value: p.id, label: p.ten }))}
            onChange={(v) => {
              setId(v);
              setX0(PRESET.find((p) => p.id === v)!.x0);
              setK(0);
            }}
          />
          <NutBuoc k={k} setK={setK} max={Math.min(MAX, day.length - 1)} />
        </>
      }
      readout={
        <>
          <p>
            Với x₀ = {fmt(x0, 4)}, phương pháp <strong data-ket-qua="ket-luan">{KET_LUAN[ketLuan]}</strong>. Kéo điểm x₀ để thử điểm xuất phát khác.
          </p>
          <BangLap
            cot={['n', 'xₙ', 'f(xₙ)', 'f′(xₙ)', '|xₙ − xₙ₋₁|', 'số chữ số đúng']}
            hang={hien.map((b, n) => [String(n), fmt(b.x, 6), fmt(b.fx, 3), fmt(b.dfx, 4), n > 0 ? fmt(Math.abs(b.x - hien[n - 1]!.x), 3) : '—', chuSoDung(b.x)])}
          />
        </>
      }
      note="Khi đã gần nghiệm đơn, số chữ số đúng xấp xỉ gấp đôi sau mỗi bước (hội tụ bậc hai). Ở nghiệm bội, hay khi x₀ xa nghiệm, điều đó không còn đúng."
    >
      <Plot x={vx} y={vy} label={`Phương pháp Newton cho ${P.ten}`}>
        <FunctionGraph f={f} />
        {hien.slice(0, -1).map((b, n) => {
          const x1 = hien[n + 1]!.x;
          return (
            <g key={n}>
              <Segment from={[b.x, 0]} to={[b.x, b.fx]} tone="nhat" dashed />
              <Segment from={[b.x, b.fx]} to={[x1, 0]} tone="xau" width={1.8} />
              <Point x={b.x} y={b.fx} r={3.5} tone="xau" />
            </g>
          );
        })}
        {hien.length > 1 && <Point x={hien.at(-1)!.x} y={0} tone="phu" label={`x${hien.length - 1}`} />}
        <Point x={P.nghiem} y={0} tone="tot" hollow />
        <DraggablePoint
          x={x0}
          y={0}
          label="Điểm xuất phát x₀"
          constrain={(x) => [Math.min(vx[1], Math.max(vx[0], x)), 0]}
          onChange={(x) => {
            setX0(x);
          }}
        />
      </Plot>
    </Demo>
  );
}
