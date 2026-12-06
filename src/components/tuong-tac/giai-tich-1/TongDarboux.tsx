import { useMemo, useState } from 'preact/hooks';
import { Plot, FunctionGraph, Polygon, Point, Line, Slider, Select, Toggle, Demo } from '../core';
import { compileFn } from '../../../lib/expr';
import { fmt } from '../../../lib/math/format';
import { DARBOUX_MAU, tongDarboux, giaTriTrungBinhTP } from './lib/tich-phan';

/** Tổng Darboux dưới và trên: phần chênh (tô đỏ) có tổng diện tích U − L, co về 0 khi chia mịn. */
export default function TongDarboux({ preset = 'x2', presets }: { preset?: string; presets?: string[] }) {
  const list = DARBOUX_MAU.filter((p) => !presets || presets.includes(p.id));
  const [id, setId] = useState(preset);
  const M = list.find((p) => p.id === id) ?? list[0]!;
  const f = useMemo(() => compileFn(M.f), [M.f]);
  const [n, setN] = useState(6);
  const [tb, setTb] = useState(false);
  const r = useMemo(() => tongDarboux(f, M.a, M.b, n), [f, M, n]);
  const mv = useMemo(() => giaTriTrungBinhTP(f, M.a, M.b), [f, M]);
  return (
    <Demo
      title="Tổng Darboux dưới và trên"
      controls={
        <>
          <Select label="Hàm" value={M.id} options={list.map((p) => ({ value: p.id, label: p.label }))} onChange={setId} />
          <Slider label="Số đoạn n" value={n} min={1} max={64} step={1} onChange={(v) => setN(Math.round(v))} format={(v) => String(Math.round(v))} />
          <Toggle label="Hiện giá trị trung bình" checked={tb} onChange={setTb} />
        </>
      }
      readout={
        <>
          <p>L(P) = {fmt(r.duoi, 4)} (tổng dưới, phần xanh)</p>
          <p>U(P) = {fmt(r.tren, 4)} (tổng trên = phần xanh + phần đỏ)</p>
          <p>U − L = {fmt(r.hieu, 4)}</p>
          <p>Tích phân đúng I = {fmt(M.tichPhan, 4)}, luôn nằm giữa L(P) và U(P).</p>
          {tb && (
            <p>
              Giá trị trung bình μ ≈ {fmt(mv.mu, 4)}; điểm c với f(c) = μ: c ≈ {mv.c.map((c) => fmt(c, 4)).join('; ')}
            </p>
          )}
        </>
      }
      note={M.note}
    >
      <Plot x={M.view.x} y={M.view.y} label={`Tổng Darboux của ${M.label} với ${n} đoạn chia đều`}>
        {r.doan.map((d, i) => (
          <Polygon key={`l${i}`} tone="tot" points={[[d.x0, 0], [d.x0, d.m], [d.x1, d.m], [d.x1, 0]]} />
        ))}
        {r.doan.map((d, i) => (
          <Polygon key={`u${i}`} tone="xau" points={[[d.x0, d.m], [d.x0, d.M], [d.x1, d.M], [d.x1, d.m]]} />
        ))}
        <FunctionGraph f={f} />
        {tb && <Line x0={M.a} y0={mv.mu} m={0} tone="phu" dashed />}
        {tb && mv.c.map((c, i) => <Point key={i} x={c} y={mv.mu} tone="phu" />)}
      </Plot>
    </Demo>
  );
}
