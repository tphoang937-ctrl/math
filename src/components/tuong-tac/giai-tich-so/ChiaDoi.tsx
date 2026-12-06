import { useMemo, useState } from 'preact/hooks';
import { Plot, FunctionGraph, Point, Segment, VBand, Select, Demo } from '../core';
import { compileFn } from '../../../lib/expr';
import { fmt } from '../../../lib/math/format';
import { chiaDoi } from './lib/tim-nghiem';
import { BangLap, NutBuoc } from './BangLap';

const PRESET = [
  { id: 'x2-2', ten: 'x² − 2 = 0 trên [1; 2]', f: 'x^2 - 2', a: 1, b: 2, nghiem: Math.SQRT2, y: [-1.5, 2.5] as [number, number] },
  { id: 'x3-x-1', ten: 'x³ − x − 1 = 0 trên [1; 2]', f: 'x^3 - x - 1', a: 1, b: 2, nghiem: 1.324717957244746, y: [-2, 5.5] as [number, number] },
  { id: 'cos', ten: 'cos x − x = 0 trên [0; 1]', f: 'cos(x) - x', a: 0, b: 1, nghiem: 0.7390851332151607, y: [-0.6, 1.1] as [number, number] },
];
const MAX = 25;

/**
 * Phương pháp chia đôi chạy từng bước: khoảng [aₙ; bₙ] tô màu co lại trên đồ thị, bảng lặp
 * n, aₙ, bₙ, cₙ, f(cₙ), cận sai số; so cận sai số với sai số thật.
 */
export default function ChiaDoi({ preset = 'x2-2', buoc = 0 }: { preset?: string; buoc?: number }) {
  const [id, setId] = useState(preset);
  const P = PRESET.find((p) => p.id === id) ?? PRESET[0]!;
  const f = useMemo(() => compileFn(P.f), [P.f]);
  const [k, setK] = useState(buoc);
  const tatCa = useMemo(() => chiaDoi(f, P.a, P.b, { soBuoc: MAX + 1 }).buoc, [f, P.a, P.b]);
  const B = tatCa[Math.min(k, tatCa.length - 1)]!;
  const pad = (P.b - P.a) * 0.25;
  const vx: [number, number] = [P.a - pad, P.b + pad];
  const saiThat = Math.abs(B.c - P.nghiem);

  return (
    <Demo
      title="Phương pháp chia đôi"
      controls={
        <>
          <Select
            label="Phương trình"
            value={P.id}
            options={PRESET.map((p) => ({ value: p.id, label: p.ten }))}
            onChange={(v) => {
              setId(v);
              setK(0);
            }}
          />
          <NutBuoc k={k} setK={setK} max={Math.min(MAX, tatCa.length - 1)} />
        </>
      }
      readout={
        <>
          <p>
            Bước n = {B.n}: khoảng [{fmt(B.a, 6)}; {fmt(B.b, 6)}], trung điểm c = {fmt(B.c, 8)}, f(c) = {fmt(B.fc, 4)}. Vì f(a)·f(c){' '}
            {B.fa * B.fc < 0 ? '< 0, nghiệm nằm trong nửa trái [a; c]' : '> 0, nghiệm nằm trong nửa phải [c; b]'}.
          </p>
          <p>
            Cận sai số (b − a)/2 = <strong data-ket-qua="can-sai-so">{fmt(B.canSaiSo, 8)}</strong>; sai số thật |c − x*| ={' '}
            <strong data-ket-qua="sai-so-that">{fmt(saiThat, 8)}</strong> (x* ≈ {fmt(P.nghiem, 10)}).
          </p>
          <BangLap
            chuThich="Bảng lặp (dấu của f ghi trong ngoặc)"
            cot={['n', 'aₙ', 'bₙ', 'cₙ', 'f(cₙ)', '(bₙ − aₙ)/2']}
            hang={tatCa.slice(0, k + 1).map((r) => [
              String(r.n),
              `${fmt(r.a, 6)} (${r.fa < 0 ? '−' : '+'})`,
              `${fmt(r.b, 6)} (${r.fb < 0 ? '−' : '+'})`,
              fmt(r.c, 6),
              fmt(r.fc, 4),
              fmt(r.canSaiSo, 6),
            ])}
          />
        </>
      }
      note="Mỗi bước giữ lại nửa khoảng mà f đổi dấu ở hai đầu, nên độ dài khoảng giảm đúng một nửa: sau n bước còn (b − a)/2ⁿ."
    >
      <Plot x={vx} y={P.y} label={`Chia đôi cho ${P.ten}, bước ${B.n}`}>
        <VBand x0={B.a} x1={B.b} tone="phu" />
        <FunctionGraph f={f} />
        <Segment from={[B.a, 0]} to={[B.b, 0]} tone="phu" width={5} />
        <Point x={B.a} y={B.fa} tone="nhat" />
        <Point x={B.b} y={B.fb} tone="nhat" />
        <Segment from={[B.c, 0]} to={[B.c, B.fc]} tone="xau" dashed />
        <Point x={B.c} y={0} tone="xau" label={`c${B.n}`} />
        <Point x={P.nghiem} y={0} tone="tot" hollow />
      </Plot>
    </Demo>
  );
}
