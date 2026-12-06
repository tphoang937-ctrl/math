import { useState } from 'preact/hooks';
import { Plot, Point, Line, Slider, Select, Demo } from '../core';
import { fmt } from '../../../lib/math/format';
import { TI_SO_MAU, tiSo, canBacN } from './lib/chuoi';

const NMAX = 60;
const YMAX = 2.2;

/** Dãy tỉ số aₙ₊₁/aₙ và căn bậc n của aₙ: tiến về đâu, so với 1 thế nào. */
export default function TiSoCanSo({ preset = 'n2-20n', presets }: { preset?: string; presets?: string[] }) {
  const list = TI_SO_MAU.filter((p) => !presets || presets.includes(p.id));
  const [id, setId] = useState(preset);
  const M = list.find((p) => p.id === id) ?? list[0]!;
  const [n, setN] = useState(10);
  const ns = Array.from({ length: NMAX }, (_, k) => k + 1);
  const cat = (v: number) => Math.min(YMAX, v);
  const r = tiSo(M, n);
  const c = canBacN(M, n);
  const ketLuan =
    M.L < 1
      ? `L = ${M.nhanL} < 1: hội tụ`
      : M.L > 1
        ? `L = ${M.nhanL} > 1: phân kỳ`
        : `L = 1: tiêu chuẩn không kết luận (chuỗi này ${M.hoiTu ? 'hội tụ' : 'phân kỳ'}, phải dùng cách khác)`;
  return (
    <Demo
      title="Tiêu chuẩn d'Alembert và Cauchy"
      controls={
        <>
          <Select label="Chuỗi" value={M.id} options={list.map((q) => ({ value: q.id, label: q.label }))} onChange={setId} />
          <Slider label="Chỉ số n" value={n} min={1} max={NMAX} step={1} onChange={setN} format={(v) => fmt(v, 0)} />
        </>
      }
      readout={
        <>
          <p>aₙ₊₁/aₙ ≈ {fmt(r, 4)}</p>
          <p>ⁿ√aₙ ≈ {fmt(c, 4)}</p>
          <p>{ketLuan}</p>
        </>
      }
      note={M.note}
    >
      <Plot x={[0, NMAX + 1]} y={[0, YMAX]} height={260} xLabel="n" label="Tỉ số (chấm đậm) và căn bậc n (chấm nhạt) theo n, đường ngang là giới hạn L và mức 1">
        <Line x0={0} y0={1} m={0} tone="xau" dashed />
        <Line x0={0} y0={M.L} m={0} tone="tot" dashed />
        {ns.map((k) => (
          <g key={k}>
            <Point x={k} y={cat(canBacN(M, k))} r={2.5} tone="phu" />
            <Point x={k} y={cat(tiSo(M, k))} r={k === n ? 6 : 3} tone={k === n ? 'nhan' : 'chinh'} />
          </g>
        ))}
      </Plot>
    </Demo>
  );
}
