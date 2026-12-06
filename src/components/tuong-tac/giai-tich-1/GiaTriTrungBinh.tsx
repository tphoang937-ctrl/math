import { useMemo, useState } from 'preact/hooks';
import { Plot, FunctionGraph, Point, Segment, Line, Slider, Demo } from '../core';
import { compileFn } from '../../../lib/expr';
import { fmt } from '../../../lib/math/format';
import { daoHamSo, daoHamHang, diemGiaTriTrungBinh } from './lib/dao-ham';

/** Định lý Lagrange: tìm các c ∈ (a; b) có tiếp tuyến song song với cát tuyến. */
export default function GiaTriTrungBinh({
  f: fSrc = 'x^3 - 3*x',
  a: aBan = -1.5,
  b: bBan = 2,
  view,
}: {
  f?: string;
  a?: number;
  b?: number;
  view?: { x: [number, number]; y: [number, number] };
}) {
  const f = useMemo(() => compileFn(fSrc), [fSrc]);
  const [a, setA] = useState(aBan);
  const [b, setB] = useState(bBan);
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  const k = hi > lo ? (f(hi) - f(lo)) / (hi - lo) : NaN;
  const cs = useMemo(() => (hi > lo ? diemGiaTriTrungBinh(f, lo, hi, 800) : []), [f, lo, hi]);
  const moiC = useMemo(() => hi > lo && cs.length === 0 && daoHamHang(f, lo, hi, k), [f, lo, hi, k, cs]);
  const span = Math.max(bBan - aBan, 1);
  const V = view ?? {
    x: [Math.min(aBan, bBan) - span * 0.4, Math.max(aBan, bBan) + span * 0.4] as [number, number],
    y: (() => {
      const ys = Array.from({ length: 41 }, (_, i) => f(aBan - span * 0.4 + (span * 1.8 * i) / 40)).filter(Number.isFinite);
      const m = Math.min(...ys);
      const M = Math.max(...ys);
      const p = (M - m) * 0.15 || 1;
      return [m - p, M + p] as [number, number];
    })(),
  };
  return (
    <Demo
      title="Định lý giá trị trung bình (Lagrange)"
      controls={
        <>
          <Slider label="a" value={a} min={V.x[0]} max={V.x[1]} step={0.01} onChange={setA} format={(v) => fmt(v, 3)} />
          <Slider label="b" value={b} min={V.x[0]} max={V.x[1]} step={0.01} onChange={setB} format={(v) => fmt(v, 3)} />
        </>
      }
      readout={
        <>
          <p>Hệ số góc cát tuyến = {fmt(k, 4)}</p>
          {hi <= lo ? (
            <p>Chọn a ≠ b.</p>
          ) : moiC ? (
            <p>f′(x) = {fmt(k, 4)} với mọi x, nên mọi c ∈ (a; b) đều thoả.</p>
          ) : cs.length === 0 ? (
            <p>Không có c nào trong (a; b): f không thoả giả thiết của định lý (liên tục trên [a; b], khả vi trên (a; b)).</p>
          ) : (
            cs.map((c) => (
              <p key={c}>
                c ≈ {fmt(c, 4)}: f′(c) ≈ {fmt(daoHamSo(f, c), 4)}
              </p>
            ))
          )}
        </>
      }
      note="Đường nét đứt là cát tuyến nối (a, f(a)) và (b, f(b)); các đoạn xanh là tiếp tuyến tại những điểm c có cùng hệ số góc. Định lý bảo đảm có ít nhất một c khi f liên tục trên [a; b] và khả vi trên (a; b)."
    >
      <Plot x={V.x} y={V.y} label={`Đồ thị ${fSrc}, cát tuyến trên [a; b] và các tiếp tuyến song song`}>
        <FunctionGraph f={f} />
        {Number.isFinite(k) && <Line x0={lo} y0={f(lo)} m={k} tone="nhan" dashed />}
        {cs.map((c) => {
          const d = (V.x[1] - V.x[0]) * 0.15;
          return <Segment key={c} from={[c - d, f(c) - d * k]} to={[c + d, f(c) + d * k]} tone="tot" width={2.5} />;
        })}
        {cs.map((c) => (
          <Point key={`p${c}`} x={c} y={f(c)} tone="tot" />
        ))}
        <Point x={a} y={f(a)} tone="nhan" />
        <Point x={b} y={f(b)} tone="nhan" />
      </Plot>
    </Demo>
  );
}
