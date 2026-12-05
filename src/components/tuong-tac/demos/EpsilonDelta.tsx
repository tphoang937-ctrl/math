import { useMemo, useState, useEffect } from 'preact/hooks';
import { Plot, FunctionGraph, Point, Segment, HBand, VBand, Slider, Select, Toggle, Demo } from '../core';
import { compileFn } from '../../../lib/expr';
import { fmt } from '../../../lib/math/format';
import { checkDelta, findDeltaMax } from '../../../lib/math/limits';
import { EPS_DELTA_PRESETS } from '../../../lib/math/presets';

/**
 * Chế độ ε–δ: chọn ε (dải ngang quanh L), tìm δ (dải dọc quanh a) sao cho
 * phần đồ thị trên (a − δ, a + δ) \ {a} nằm trọn trong dải ε.
 */
export default function EpsilonDelta({ preset = 'binh-phuong', presets }: { preset?: string; presets?: string[] }) {
  const list = EPS_DELTA_PRESETS.filter((p) => !presets || presets.includes(p.id));
  const [id, setId] = useState(preset);
  const P = list.find((p) => p.id === id) ?? list[0]!;
  const f = useMemo(() => compileFn(P.expr), [P.expr]);
  const [eps, setEps] = useState(0.5);
  const [delta, setDelta] = useState(0.5);
  const [L, setL] = useState(P.Ltry);
  const [zoom, setZoom] = useState(false);

  useEffect(() => {
    setL(P.Ltry);
    setEps(0.5);
    setDelta(0.5);
  }, [id]);

  const check = useMemo(() => checkDelta(f, P.a, L, eps, delta), [f, P.a, L, eps, delta]);
  const dMax = useMemo(() => findDeltaMax(f, P.a, L, eps, 2), [f, P.a, L, eps]);

  const view = zoom
    ? {
        x: [P.a - Math.max(3 * delta, 1e-3), P.a + Math.max(3 * delta, 1e-3)] as [number, number],
        y: [L - Math.max(3 * eps, 1e-3), L + Math.max(3 * eps, 1e-3)] as [number, number],
      }
    : P.view;

  // phần đồ thị bên trong dải δ, tô màu theo kết quả
  const inside = (x: number) => (Math.abs(x - P.a) < delta && x !== P.a ? f(x) : NaN);

  return (
    <Demo
      title="Trò chơi ε–δ: bạn chọn ε, hãy tìm δ"
      controls={
        <>
          <Select label="Ví dụ" value={P.id} options={list.map((p) => ({ value: p.id, label: p.label }))} onChange={setId} />
          <Slider label="ε" value={eps} min={0.01} max={2} log onChange={setEps} />
          <Slider label="δ" value={delta} min={0.001} max={2} log onChange={setDelta} format={(v) => fmt(v, 4)} />
          <Slider label="L thử" value={L} min={P.view.y[0]} max={P.view.y[1]} step={0.05} onChange={setL} />
          <div class="tt-buttons">
            <button type="button" onClick={() => dMax !== null && setDelta(dMax * 0.98)} disabled={dMax === null}>
              Gợi ý δ
            </button>
            <button type="button" onClick={() => setL(P.L ?? P.Ltry)}>
              Đặt lại L
            </button>
          </div>
          <Toggle label="Phóng to quanh (a, L)" checked={zoom} onChange={setZoom} />
        </>
      }
      readout={
        <>
          <p>
            Cần: với mọi x thoả 0 &lt; |x − {fmt(P.a)}| &lt; δ thì |f(x) − {fmt(L)}| &lt; ε.
          </p>
          <p class={check.ok ? 'tt-ok' : 'tt-bad'}>
            {check.ok
              ? `δ = ${fmt(delta, 4)} đạt yêu cầu với ε = ${fmt(eps)}.`
              : `Chưa đạt: tại x ≈ ${fmt(check.witness ?? NaN, 4)} có |f(x) − L| = ${fmt(Math.abs(f(check.witness ?? NaN) - L), 4)} ≥ ε.`}
          </p>
          <p>
            δ lớn nhất (ước lượng bằng số):{' '}
            {dMax === null ? 'không tìm được δ > 0 nào: L này không phải giới hạn' : `≈ ${fmt(dMax, 4)}`}
            {dMax !== null && P.exactDelta && L === P.L && ` (công thức chính xác: ${fmt(P.exactDelta(eps), 4)})`}
          </p>
        </>
      }
      note={P.note}
    >
      <Plot x={view.x} y={view.y} label={`Minh hoạ ε–δ cho ${P.label}`}>
        <HBand y0={L - eps} y1={L + eps} tone="tot" />
        <VBand x0={P.a - delta} x1={P.a + delta} tone="phu" />
        <Segment from={[view.x[0], L]} to={[view.x[1], L]} tone="tot" dashed />
        <Segment from={[P.a, view.y[0]]} to={[P.a, view.y[1]]} tone="phu" dashed />
        <FunctionGraph f={f} tone="nhat" />
        <FunctionGraph f={inside} tone={check.ok ? 'tot' : 'xau'} width={4} samples={800} />
        <Point x={P.a} y={L} hollow />
        {!check.ok && check.witness !== undefined && <Point x={check.witness} y={f(check.witness)} tone="xau" />}
      </Plot>
    </Demo>
  );
}
