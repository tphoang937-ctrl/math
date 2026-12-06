import { useMemo, useState } from 'preact/hooks';
import { Plot, FunctionGraph, Slider, Select, Demo, Tex } from '../core';
import { compileFn } from '../../../lib/expr';
import { fmt } from '../../../lib/math/format';
import { DOI_BIEN_MAU, tichPhanSo } from './lib/tich-phan';
import { VungCoDau, gon } from './VungCoDau';

/** Đổi biến u = g(t): hai miền có dấu ∫ f(g(t))g′(t) dt và ∫ f(u) du luôn cùng diện tích. */
export default function DoiBien({ preset = 'cos-t2', presets }: { preset?: string; presets?: string[] }) {
  const list = DOI_BIEN_MAU.filter((p) => !presets || presets.includes(p.id));
  const [id, setId] = useState(preset);
  const M = list.find((p) => p.id === id) ?? list[0]!;
  const h = useMemo(() => compileFn(M.h), [M.h]);
  const g = useMemo(() => compileFn(M.g), [M.g]);
  const f = useMemo(() => compileFn(M.f), [M.f]);
  const [betaRaw, setBeta] = useState<number | null>(null);
  const beta = betaRaw ?? M.beta;
  const u0 = gon(g(M.alpha));
  const u1 = gon(g(beta));
  const It = tichPhanSo(h, M.alpha, beta);
  const Iu = tichPhanSo(f, u0, u1);
  return (
    <Demo
      title="Đổi biến trong tích phân"
      controls={
        <>
          <Select label="Tích phân" value={M.id} options={list.map((p) => ({ value: p.id, label: p.label }))} onChange={(v) => { setId(v); setBeta(null); }} />
          <Slider label="Cận trên β" value={beta} min={M.alpha + 0.01} max={M.betaMax} step={0.01} onChange={setBeta} format={(v) => fmt(v, 3)} />
        </>
      }
      readout={
        <>
          <p>
            <Tex tex={`${M.texG},\\quad ${M.texH}\\,dt = ${M.texF}\\,du`} />
          </p>
          <p>
            t chạy từ {fmt(M.alpha, 3)} tới {fmt(beta, 3)} thì u chạy từ {fmt(u0, 3)} tới {fmt(u1, 3)}
          </p>
          <p>∫ theo t ≈ {fmt(gon(It), 4)}</p>
          <p>∫ theo u ≈ {fmt(gon(Iu), 4)}</p>
        </>
      }
      note={M.note}
    >
      <Plot x={M.viewT.x} y={M.viewT.y} height={260} xLabel="t" label="Tích phân theo t: miền dưới đồ thị f(g(t))·g′(t)">
        <VungCoDau f={h} a={M.alpha} b={beta} yMin={M.viewT.y[0]} yMax={M.viewT.y[1]} />
        <FunctionGraph f={h} />
      </Plot>
      <Plot x={M.viewU.x} y={M.viewU.y} height={260} xLabel="u" label="Tích phân theo u: miền dưới đồ thị f(u)">
        <VungCoDau f={f} a={u0} b={u1} yMin={M.viewU.y[0]} yMax={M.viewU.y[1]} />
        <FunctionGraph f={f} tone="phu" />
      </Plot>
    </Demo>
  );
}
