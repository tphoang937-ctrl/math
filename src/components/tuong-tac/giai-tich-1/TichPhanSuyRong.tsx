import { useMemo, useState } from 'preact/hooks';
import { Plot, FunctionGraph, Point, Line, Slider, Select, Demo } from '../core';
import { compileFn } from '../../../lib/expr';
import { fmt } from '../../../lib/math/format';
import { SUY_RONG_MAU, giaTriSuyRong } from './lib/tich-phan';
import { VungCoDau } from './VungCoDau';

type Khung = { x: [number, number]; y: [number, number] };
const KHUNG: Record<string, Khung> = {
  'p-loai-1': { x: [0, 12], y: [-0.1, 1.6] },
  'p-loai-2': { x: [-0.02, 1.1], y: [-0.5, 12] },
  arctan: { x: [-1, 60], y: [-0.001, 0.0115] },
  mu: { x: [-0.2, 8], y: [-0.05, 1.1] },
  ln: { x: [-0.02, 1.1], y: [-6, 0.5] },
};

/** Kéo cận ra vô cực (hoặc về điểm kỳ dị) và xem giá trị tích phân ổn định hay tăng mãi. */
export default function TichPhanSuyRong({ preset = 'p-loai-1', presets }: { preset?: string; presets?: string[] }) {
  const list = SUY_RONG_MAU.filter((p) => !presets || presets.includes(p.id));
  const [id, setId] = useState(preset);
  const M = list.find((p) => p.id === id) ?? list[0]!;
  const [p, setP] = useState(2);
  const [b, setB] = useState(10);
  const [eps, setEps] = useState(0.1);
  const f = useMemo(() => (M.f ? compileFn(M.f) : (x: number) => x ** -p), [M.f, p]);
  const can = M.loai === 1 ? b : eps;
  const r = giaTriSuyRong(M, can, p);
  const K = KHUNG[M.id] ?? KHUNG['p-loai-1']!;
  // Đồ thị I theo số mũ k của cận: loại 1 là b = 10^k, loại 2 là ε = 10^(−k).
  const Ik = (k: number) => giaTriSuyRong(M, M.loai === 1 ? 10 ** k : 10 ** -k, p).giaTri;
  const kNow = M.loai === 1 ? Math.log10(b) : -Math.log10(eps);
  const mau = Array.from({ length: 41 }, (_, i) => Ik((5 * i) / 40));
  const lo = Math.min(0, ...mau, r.gioiHan ?? 0);
  const hi = Math.max(0, ...mau, r.gioiHan ?? 0);
  const pad = (hi - lo) * 0.1 || 1;
  return (
    <Demo
      title="Tích phân suy rộng: cho cận chạy ra vô cùng"
      controls={
        <>
          <Select label="Tích phân" value={M.id} options={list.map((q) => ({ value: q.id, label: q.label }))} onChange={setId} />
          {!M.f && <Slider label="Số mũ p" value={p} min={0.2} max={3} step={0.05} onChange={setP} format={(v) => fmt(v, 2)} />}
          {M.loai === 1 ? (
            <Slider label="Cận b" value={b} min={1} max={1e5} log onChange={setB} format={(v) => fmt(v, 3)} />
          ) : (
            <Slider label="Cận ε" value={eps} min={1e-5} max={1} log onChange={setEps} format={(v) => fmt(v, 3)} />
          )}
        </>
      }
      readout={
        <>
          <p>
            {M.loai === 1 ? 'I(b)' : 'I(ε)'} ≈ {fmt(r.giaTri, 4)}
          </p>
          <p>
            {r.hoiTu
              ? `Hội tụ, giới hạn ${M.nhanGioiHan ? `${M.nhanGioiHan} ≈ ` : ''}${fmt(r.gioiHan!, 4)}`
              : `Phân kỳ: ${M.loai === 1 ? 'I(b)' : 'I(ε)'} → +∞`}
          </p>
        </>
      }
      note={M.note}
    >
      <Plot x={K.x} y={K.y} height={260} label="Đồ thị hàm dưới dấu tích phân và miền đang tính">
        <VungCoDau f={f} a={M.loai === 1 ? M.a : eps} b={M.loai === 1 ? Math.min(b, K.x[1]) : M.b} yMin={K.y[0]} yMax={K.y[1]} />
        <FunctionGraph f={f} domain={[M.loai === 1 ? M.a : 1e-6, K.x[1]]} />
      </Plot>
      <Plot
        x={[0, 5]}
        y={[lo - pad, hi + pad]}
        height={220}
        xLabel={M.loai === 1 ? 'lg b' : '−lg ε'}
        label="Giá trị tích phân theo số mũ của cận"
      >
        {r.hoiTu && <Line x0={0} y0={r.gioiHan!} m={0} tone="tot" dashed />}
        <FunctionGraph f={Ik} tone="phu" domain={[0, 5]} />
        <Point x={kNow} y={r.giaTri} tone="nhan" />
      </Plot>
    </Demo>
  );
}
