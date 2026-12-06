import { useMemo, useState } from 'preact/hooks';
import { Plot, FunctionGraph, Point, Slider, Select, Demo } from '../core';
import { compileFn } from '../../../lib/expr';
import { fmt } from '../../../lib/math/format';
import { TAYLOR_MAU, giaTriTaylor, type MauTaylor } from './lib/dao-ham';
import { chiSoDuoi, muTren } from './lib/hien-thi';

/** "1 − 0,5x − 0,125x²" hoặc "7,389 + 14,778(x − 1)". */
function chuoiDaThuc(m: MauTaylor, n: number): string {
  const bien = m.x0 === 0 ? 'x' : `(x ${m.x0 > 0 ? '−' : '+'} ${fmt(Math.abs(m.x0))})`;
  const phan: string[] = [];
  for (let k = 0; k <= n; k++) {
    const c = m.heSo(k);
    if (Math.abs(c) < 1e-14) continue;
    const abs = Math.abs(c);
    const soStr = fmt(abs, abs >= 0.01 ? 3 : 6);
    const heSoStr = k > 0 && Math.abs(abs - 1) < 1e-12 ? '' : soStr;
    const luyThua = k === 0 ? '' : k === 1 ? bien : `${bien}${muTren(k)}`;
    const dau = c < 0 ? '−' : '+';
    phan.push(phan.length === 0 ? `${c < 0 ? '−' : ''}${heSoStr}${luyThua}` : `${dau} ${heSoStr}${luyThua}`);
  }
  return phan.length ? phan.join(' ') : '0';
}

/** Đa thức Taylor bậc n: chọn hàm, tăng bậc, xem vùng xấp xỉ tốt và sai số. */
export default function DaThucTaylor({ preset = 'sin', presets }: { preset?: string; presets?: string[] }) {
  const list = TAYLOR_MAU.filter((p) => !presets || presets.includes(p.id));
  const [id, setId] = useState(preset);
  const M = list.find((p) => p.id === id) ?? list[0]!;
  const f = useMemo(() => compileFn(M.f), [M.f]);
  const [n, setN] = useState(1);
  const [x, setX] = useState(M.x0 + (M.view.x[1] - M.x0) * 0.5);
  const P = useMemo(() => (t: number) => giaTriTaylor(M, n, t), [M, n]);
  const xx = Math.min(Math.max(x, M.view.x[0]), M.view.x[1]);
  return (
    <Demo
      title="Đa thức Taylor"
      controls={
        <>
          <Select label="Hàm" value={M.id} options={list.map((p) => ({ value: p.id, label: p.label }))} onChange={(v) => { setId(v); setN(1); }} />
          <Slider label="Bậc n" value={n} min={0} max={12} step={1} onChange={(v) => setN(Math.round(v))} format={(v) => String(Math.round(v))} />
          <Slider label="Điểm x" value={xx} min={M.view.x[0]} max={M.view.x[1]} step={0.01} onChange={setX} format={(v) => fmt(v, 3)} />
        </>
      }
      readout={
        <>
          <p>{`P${chiSoDuoi(n)}(x) = ${chuoiDaThuc(M, n)}`}</p>
          <p>
            Tại x = {fmt(xx, 3)}: f(x) ≈ {fmt(f(xx), 6)}, P{chiSoDuoi(n)}(x) ≈ {fmt(P(xx), 6)}, sai số ≈ {fmt(Math.abs(f(xx) - P(xx)), 3)}
          </p>
        </>
      }
      note={M.note}
    >
      <Plot x={M.view.x} y={M.view.y} label={`Đồ thị ${M.label} và đa thức Taylor bậc ${n}`}>
        <FunctionGraph f={f} />
        <FunctionGraph f={P} tone="phu" dashed />
        <Point x={M.x0} y={f(M.x0)} tone="nhan" />
        <Point x={xx} y={P(xx)} tone="phu" hollow />
      </Plot>
    </Demo>
  );
}
