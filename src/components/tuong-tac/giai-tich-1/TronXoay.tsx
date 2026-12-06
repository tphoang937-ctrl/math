import { useMemo, useState } from 'preact/hooks';
import { Plot, FunctionGraph, Polygon, Point, Segment, Slider, Select, Demo } from '../core';
import { compileFn } from '../../../lib/expr';
import { fmt } from '../../../lib/math/format';
import { TRON_XOAY_MAU, tongDia, doDaiGapKhuc } from './lib/tich-phan';

/** Cắt lát: tổng thể tích các đĩa → thể tích tròn xoay; độ dài gấp khúc nội tiếp → độ dài cung. */
export default function TronXoay({ preset = 'sin', presets }: { preset?: string; presets?: string[] }) {
  const list = TRON_XOAY_MAU.filter((p) => !presets || presets.includes(p.id));
  const [id, setId] = useState(preset);
  const M = list.find((p) => p.id === id) ?? list[0]!;
  const f = useMemo(() => compileFn(M.f), [M.f]);
  const [n, setN] = useState(4);
  const dx = (M.b - M.a) / n;
  const V = M.view;
  const tiLe = ((V.x[1] - V.x[0]) / (V.y[1] - V.y[0])) * 0.25;
  const xs = Array.from({ length: n + 1 }, (_, i) => (i === n ? M.b : M.a + i * dx));
  const xapXi = M.loai === 'the-tich' ? tongDia(f, M.a, M.b, n) : doDaiGapKhuc(f, M.a, M.b, n);
  const elip = (cx: number, r: number): [number, number][] =>
    Array.from({ length: 33 }, (_, k) => {
      const t = (2 * Math.PI * k) / 32;
      return [cx + tiLe * Math.abs(r) * Math.cos(t), r * Math.sin(t)];
    });
  return (
    <Demo
      title={M.loai === 'the-tich' ? 'Thể tích vật tròn xoay: cắt thành đĩa' : 'Độ dài đường cong: thay bằng đường gấp khúc'}
      controls={
        <>
          <Select label="Bài toán" value={M.id} options={list.map((p) => ({ value: p.id, label: p.label }))} onChange={setId} />
          <Slider label="Số đoạn chia n" value={n} min={1} max={64} step={1} onChange={(v) => setN(Math.round(v))} format={(v) => String(Math.round(v))} />
        </>
      }
      readout={
        M.loai === 'the-tich' ? (
          <>
            <p>Tổng thể tích các đĩa ≈ {fmt(xapXi, 4)} (Σ π f(ξᵢ)² Δx, ξᵢ là điểm giữa)</p>
            <p>V = {M.nhan} ≈ {fmt(M.chinhXac, 4)}</p>
            <p>Sai số ≈ {fmt(Math.abs(xapXi - M.chinhXac), 3)}</p>
          </>
        ) : (
          <>
            <p>Độ dài gấp khúc ≈ {fmt(xapXi, 4)}</p>
            <p>L = {M.nhan} ≈ {fmt(M.chinhXac, 4)}</p>
            <p>Thiếu hụt ≈ {fmt(M.chinhXac - xapXi, 3)} (gấp khúc nội tiếp luôn ngắn hơn cung)</p>
          </>
        )
      }
      note={M.note}
    >
      <Plot x={V.x} y={V.y} label={`${M.label}, chia ${n} đoạn`}>
        {M.loai === 'the-tich' ? (
          <>
            {xs.slice(0, -1).map((x0, i) => {
              const r = Math.abs(f(x0 + dx / 2));
              const x1 = xs[i + 1]!;
              return <Polygon key={`d${i}`} tone="tot" points={[[x0, -r], [x0, r], [x1, r], [x1, -r]]} />;
            })}
            {xs.slice(0, -1).map((x0, i) => (
              <Polygon key={`e${i}`} tone="phu" opacity={0.18} points={elip(xs[i + 1]!, Math.abs(f(x0 + dx / 2)))} />
            ))}
            <FunctionGraph f={f} domain={[M.a, M.b]} />
            <FunctionGraph f={(x) => -f(x)} domain={[M.a, M.b]} dashed />
          </>
        ) : (
          <>
            <FunctionGraph f={f} domain={[M.a, M.b]} />
            {xs.slice(0, -1).map((x0, i) => (
              <Segment key={i} from={[x0, f(x0)]} to={[xs[i + 1]!, f(xs[i + 1]!)]} tone="nhan" width={2.5} />
            ))}
            {xs.map((x, i) => (
              <Point key={i} x={x} y={f(x)} r={3.5} tone="nhan" />
            ))}
          </>
        )}
      </Plot>
    </Demo>
  );
}
