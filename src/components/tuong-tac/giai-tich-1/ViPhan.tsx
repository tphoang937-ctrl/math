import { useMemo, useState } from 'preact/hooks';
import { Plot, FunctionGraph, Point, Segment, Line, Slider, Demo } from '../core';
import { compileFn } from '../../../lib/expr';
import { fmt } from '../../../lib/math/format';
import { viPhan } from './lib/dao-ham';

/** Vi phân dy = f′(x₀)Δx so với số gia Δy: phần chênh là vô cùng bé bậc cao hơn Δx. */
export default function ViPhan({ f: fSrc = 'sqrt(x)', x0: x0Ban = 1, view }: { f?: string; x0?: number; view?: { x: [number, number]; y: [number, number] } }) {
  const f = useMemo(() => compileFn(fSrc), [fSrc]);
  const [x0, setX0] = useState(x0Ban);
  const [dx, setDx] = useState(0.5);
  const r = viPhan(f, x0, dx);
  const V = view ?? { x: [x0Ban - 1.5, x0Ban + 2] as [number, number], y: [f(x0Ban) - 1.5, f(x0Ban) + 2] as [number, number] };
  const x1 = x0 + dx;
  return (
    <Demo
      title="Vi phân và số gia"
      controls={
        <>
          <Slider label="x₀" value={x0} min={V.x[0] + 0.3} max={V.x[1] - 0.3} step={0.01} onChange={setX0} format={(v) => fmt(v, 3)} />
          <Slider label="Δx" value={dx} min={-1} max={1} step={0.001} onChange={setDx} format={(v) => fmt(v, 3)} />
        </>
      }
      readout={
        <>
          <p>f′(x₀) ≈ {fmt(r.daoHam, 4)}</p>
          <p>Δy = {fmt(r.deltaY, 5)}</p>
          <p>dy = {fmt(r.dy, 5)}</p>
          <p>Δy − dy = {fmt(r.saiSo, 5)}</p>
          <p>
            (Δy − dy)/Δx ≈ {dx === 0 ? '—' : fmt(r.saiSo / dx, 4)}: tiến về 0 khi Δx → 0, nên Δy − dy là vô cùng bé bậc cao hơn Δx.
          </p>
        </>
      }
      note="Đoạn đứng xanh là dy (đi theo tiếp tuyến), đoạn đứng cam là Δy (đi theo đồ thị). Thu nhỏ Δx để thấy hai đoạn gần như trùng nhau."
    >
      <Plot x={V.x} y={V.y} label={`Đồ thị ${fSrc}, tiếp tuyến tại x₀ và hai đại lượng dy, Δy`}>
        <Line x0={x0} y0={f(x0)} m={r.daoHam} tone="phu" dashed />
        <FunctionGraph f={f} />
        <Segment from={[x0, f(x0)]} to={[x1, f(x0)]} tone="nhat" dashed />
        <Segment from={[x1, f(x0)]} to={[x1, f(x0) + r.dy]} tone="tot" width={3} />
        <Segment from={[x1 + (V.x[1] - V.x[0]) * 0.012, f(x0)]} to={[x1 + (V.x[1] - V.x[0]) * 0.012, f(x1)]} tone="nhan" width={3} />
        <Point x={x0} y={f(x0)} />
        <Point x={x1} y={f(x1)} tone="nhan" />
      </Plot>
    </Demo>
  );
}
