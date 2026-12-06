import { useMemo, useState } from 'preact/hooks';
import { Plot, FunctionGraph, Point, Segment, Line, Slider, Select, Demo } from '../core';
import { compileFn } from '../../../lib/expr';
import { fmt } from '../../../lib/math/format';
import { NGUYEN_HAM_MAU } from './lib/tich-phan';
import { daoHamSo } from './lib/dao-ham';
import { gon } from './VungCoDau';

const HO = [-3, -2, -1, 1, 2, 3];

/** Họ nguyên hàm F + C: các đồ thị tịnh tiến theo phương đứng, tiếp tuyến tại cùng x song song, hệ số góc bằng f(x). */
export default function HoNguyenHam({ preset = 'x2', presets }: { preset?: string; presets?: string[] }) {
  const list = NGUYEN_HAM_MAU.filter((p) => !presets || presets.includes(p.id));
  const [id, setId] = useState(preset);
  const M = list.find((p) => p.id === id) ?? list[0]!;
  const f = useMemo(() => compileFn(M.f), [M.f]);
  const F = useMemo(() => compileFn(M.F), [M.F]);
  const [C1, setC1] = useState(0);
  const [C2, setC2] = useState(0);
  const [xRaw, setX] = useState(1);
  const haiKhoang = M.khoang.length === 2;
  const x = haiKhoang && Math.abs(xRaw) < 0.1 ? (xRaw < 0 ? -0.1 : 0.1) : xRaw;
  const Cx = haiKhoang && x < 0 ? C1 : haiKhoang ? C2 : C1;
  const FC = useMemo(() => (t: number) => F(t) + (haiKhoang && t > 0 ? C2 : C1), [F, C1, C2, haiKhoang]);
  const heSoGoc = daoHamSo((t) => F(t) + Cx, x);
  const V = M.view;
  // Khung trục tung cho đồ thị f: theo khoảng giá trị thật của f trên khung (cắt bớt nếu f không bị chặn).
  const yf = useMemo((): [number, number] => {
    let lo = 0;
    let hi = 0;
    for (let i = 0; i <= 200; i++) {
      const v = f(V.x[0] + ((V.x[1] - V.x[0]) * i) / 200);
      if (Number.isFinite(v)) {
        lo = Math.min(lo, Math.max(v, -4));
        hi = Math.max(hi, Math.min(v, 4));
      }
    }
    const pad = (hi - lo) * 0.1 || 1;
    return [lo - pad, hi + pad];
  }, [f, V.x]);
  const mien = (k: number) =>
    haiKhoang
      ? [
          <FunctionGraph key={`${k}a`} f={(t) => F(t) + k} domain={[V.x[0], -1e-3]} tone="nhat" width={1.2} />,
          <FunctionGraph key={`${k}b`} f={(t) => F(t) + k} domain={[1e-3, V.x[1]]} tone="nhat" width={1.2} />,
        ]
      : [<FunctionGraph key={k} f={(t) => F(t) + k} tone="nhat" width={1.2} />];
  return (
    <Demo
      title="Họ nguyên hàm F(x) + C"
      controls={
        <>
          <Select label="Hàm" value={M.id} options={list.map((p) => ({ value: p.id, label: p.label }))} onChange={(v) => { setId(v); setC1(0); setC2(0); }} />
          {haiKhoang ? (
            <>
              <Slider label="Hằng số C₁ (x < 0)" value={C1} min={-3} max={3} step={0.1} onChange={setC1} format={(v) => fmt(v, 2)} />
              <Slider label="Hằng số C₂ (x > 0)" value={C2} min={-3} max={3} step={0.1} onChange={setC2} format={(v) => fmt(v, 2)} />
            </>
          ) : (
            <Slider label="Hằng số C" value={C1} min={-3} max={3} step={0.1} onChange={setC1} format={(v) => fmt(v, 2)} />
          )}
          <Slider label="Điểm x" value={x} min={V.x[0] + 0.2} max={V.x[1] - 0.2} step={0.01} onChange={setX} format={(v) => fmt(v, 2)} />
        </>
      }
      readout={
        <>
          <p>F(x) + C = {fmt(gon(FC(x)), 4)}</p>
          <p>f(x) = {fmt(gon(f(x)), 4)}</p>
          <p>Hệ số góc tiếp tuyến ≈ {fmt(gon(heSoGoc), 4)}: bằng f(x), dù C là bao nhiêu.</p>
        </>
      }
      note={M.note}
    >
      <Plot x={V.x} y={V.y} height={300} label={`Họ nguyên hàm của ${M.label} và tiếp tuyến tại x`}>
        {HO.flatMap(mien)}
        {haiKhoang ? (
          <>
            <FunctionGraph f={FC} domain={[V.x[0], -1e-3]} />
            <FunctionGraph f={FC} domain={[1e-3, V.x[1]]} />
          </>
        ) : (
          <FunctionGraph f={FC} />
        )}
        <Line x0={x} y0={FC(x)} m={heSoGoc} tone="phu" dashed />
        <Point x={x} y={FC(x)} />
      </Plot>
      <Plot x={V.x} y={yf} height={200} label={`Đồ thị ${M.label}: độ cao f(x) là hệ số góc ở trên`}>
        <FunctionGraph f={f} tone="phu" />
        <Segment from={[x, 0]} to={[x, f(x)]} tone="nhan" width={3} />
        <Point x={x} y={f(x)} tone="nhan" />
      </Plot>
    </Demo>
  );
}
