import { useMemo, useState } from 'preact/hooks';
import { Plot, FunctionGraph, Point, Line, Segment, Slider, Select, Demo } from '../core';
import { compileFn } from '../../../lib/expr';
import { fmt } from '../../../lib/math/format';
import { TICH_LUY_MAU, bangTichLuy, tichPhanSo } from './lib/tich-phan';
import { VungCoDau, gon } from './VungCoDau';

/** Hàm cận trên F(x) = ∫ₐˣ f(t) dt: diện tích có dấu ở trên, đồ thị F ở dưới, hệ số góc của F tại x bằng f(x). */
export default function HamTichLuy({ preset = 'sin', presets }: { preset?: string; presets?: string[] }) {
  const list = TICH_LUY_MAU.filter((p) => !presets || presets.includes(p.id));
  const [id, setId] = useState(preset);
  const M = list.find((p) => p.id === id) ?? list[0]!;
  const f = useMemo(() => compileFn(M.f), [M.f]);
  const xMax = M.view.x[1];
  const bang = useMemo(() => bangTichLuy(f, M.a, xMax, 400), [f, M.a, xMax]);
  const Fb = useMemo(
    () => (t: number) => {
      if (t < M.a || t > xMax) return NaN;
      const k = Math.min(Math.floor(((t - M.a) / (xMax - M.a)) * 400), 399);
      const [x0, y0] = bang[k]!;
      const [x1, y1] = bang[k + 1]!;
      return y0 + ((y1 - y0) * (t - x0)) / (x1 - x0);
    },
    [bang, M.a, xMax],
  );
  const [xRaw, setX] = useState<number | null>(null);
  const x = xRaw ?? M.a + (xMax - M.a) * 0.4;
  const [h, setH] = useState(0.5);
  const Fx = tichPhanSo(f, M.a, x);
  const thuong = (tichPhanSo(f, M.a, x + h) - Fx) / h;
  return (
    <Demo
      title="Hàm cận trên F(x) = ∫ₐˣ f(t) dt"
      controls={
        <>
          <Select label="Hàm" value={M.id} options={list.map((p) => ({ value: p.id, label: p.label }))} onChange={(v) => { setId(v); setX(null); }} />
          <Slider label="Cận trên x" value={x} min={M.a} max={xMax} step={0.01} onChange={setX} format={(v) => fmt(v, 3)} />
          <Slider label="Bước h" value={h} min={0.01} max={1} step={0.01} onChange={setH} format={(v) => fmt(v, 2)} />
        </>
      }
      readout={
        <>
          <p>F(x) ≈ {fmt(gon(Fx), 4)} (diện tích có dấu từ {fmt(M.a, 3)} tới x)</p>
          <p>f(x) ≈ {fmt(gon(f(x)), 4)}</p>
          <p>
            (F(x + h) − F(x))/h ≈ {fmt(gon(thuong), 4)}: dải hẹp bề rộng h có diện tích ≈ f(x)·h, nên thương này → f(x) khi h → 0.
          </p>
        </>
      }
      note={M.note}
    >
      <Plot x={M.view.x} y={M.view.y} height={240} xLabel="t" label={`Đồ thị ${M.label}, tô diện tích từ a tới x`}>
        <VungCoDau f={f} a={M.a} b={x} yMin={M.view.y[0]} yMax={M.view.y[1]} />
        <Segment from={[x, 0]} to={[x + h, 0]} tone="nhan" width={4} />
        <FunctionGraph f={f} />
        <Point x={x} y={f(x)} tone="nhan" />
      </Plot>
      <Plot x={M.view.x} y={M.yF} height={240} label="Đồ thị F(x) và tiếp tuyến tại x có hệ số góc f(x)">
        <FunctionGraph f={Fb} tone="phu" domain={[M.a, xMax]} />
        <Line x0={x} y0={Fx} m={f(x)} tone="nhan" dashed />
        <Point x={x} y={Fx} tone="phu" />
      </Plot>
    </Demo>
  );
}
