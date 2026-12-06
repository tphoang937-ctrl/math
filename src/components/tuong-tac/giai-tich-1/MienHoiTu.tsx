import { useMemo, useState } from 'preact/hooks';
import { Plot, FunctionGraph, Point, VBand, Slider, Select, Demo } from '../core';
import { fmt } from '../../../lib/math/format';
import { LUY_THUA_MAU, tongRiengLuyThua, type MauLuyThua } from './lib/chuoi';

export function mienHoiTu(m: MauLuyThua): string {
  if (!Number.isFinite(m.R)) return 'ℝ';
  return `${m.trai ? '[' : '('}${fmt(m.x0 - m.R)}; ${fmt(m.x0 + m.R)}${m.phai ? ']' : ')'}`;
}

/** Tổng riêng của chuỗi luỹ thừa bám sát hàm tổng bên trong khoảng hội tụ và bung ra bên ngoài. */
export default function MienHoiTu({ preset = 'tc-3', presets }: { preset?: string; presets?: string[] }) {
  const list = LUY_THUA_MAU.filter((p) => !presets || presets.includes(p.id));
  const [id, setId] = useState(preset);
  const M = list.find((p) => p.id === id) ?? list[0]!;
  const [N, setN] = useState(10);
  const xMacDinh = M.x0 + (Number.isFinite(M.R) ? M.R / 2 : 1);
  const [xs, setX] = useState<Record<string, number>>({});
  const x = xs[M.id] ?? xMacDinh;
  const SN = useMemo(() => (t: number) => tongRiengLuyThua(M, t, N), [M, N]);
  const Sx = SN(x);
  const fx = M.tong ? M.tong(x) : NaN;
  const d = Math.abs(x - M.x0);
  const R = M.R;
  const viTri =
    d < R - 1e-9
      ? 'x ở trong khoảng hội tụ: S_N(x) tiến về tổng khi N → ∞'
      : d > R + 1e-9
        ? 'x ở ngoài khoảng hội tụ: chuỗi phân kỳ (số hạng không tiến về 0)'
        : `x là đầu mút: phải xét riêng, ở đây chuỗi ${(x < M.x0 ? M.trai : M.phai) ? 'hội tụ' : 'phân kỳ'}`;
  const { x: vx, y: vy } = M.view;
  const cat = (v: number) => Math.max(vy[0], Math.min(vy[1], v));
  return (
    <Demo
      title="Chuỗi luỹ thừa: khoảng hội tụ"
      controls={
        <>
          <Select label="Chuỗi" value={M.id} options={list.map((q) => ({ value: q.id, label: q.label }))} onChange={setId} />
          <Slider label="Số số hạng N" value={N} min={1} max={60} step={1} onChange={setN} format={(v) => fmt(v, 0)} />
          <Slider
            label="Điểm x"
            value={x}
            min={vx[0]}
            max={vx[1]}
            step={0.05}
            onChange={(v) => setX({ ...xs, [M.id]: v })}
            format={(v) => fmt(v, 2)}
          />
        </>
      }
      readout={
        <>
          <p>R = {Number.isFinite(R) ? fmt(R) : '+∞'}</p>
          <p>Miền hội tụ: {mienHoiTu(M)}</p>
          <p>S_N(x) ≈ {fmt(Sx, 4)}</p>
          {M.tong && Number.isFinite(fx) && (
            <p>
              {M.nhanTong} ≈ {fmt(fx, 4)}
            </p>
          )}
          <p>{viTri}</p>
        </>
      }
      note={M.note}
    >
      <Plot x={vx} y={vy} height={280} xLabel="x" label="Tổng riêng S_N(x) (đường đậm) và hàm tổng (nét đứt), dải tô là khoảng hội tụ">
        {Number.isFinite(R) ? <VBand x0={Math.max(vx[0], M.x0 - R)} x1={Math.min(vx[1], M.x0 + R)} tone="tot" /> : <VBand x0={vx[0]} x1={vx[1]} tone="tot" />}
        {M.tong && <FunctionGraph f={M.tong} tone="phu" dashed />}
        <FunctionGraph f={SN} />
        {Number.isFinite(R) && (
          <>
            <Point x={M.x0 - R} y={vy[0]} tone={M.trai ? 'tot' : 'xau'} />
            <Point x={M.x0 + R} y={vy[0]} tone={M.phai ? 'tot' : 'xau'} />
          </>
        )}
        <Point x={x} y={cat(Sx)} tone="nhan" r={6} />
      </Plot>
    </Demo>
  );
}
