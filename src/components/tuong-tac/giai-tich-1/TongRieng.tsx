import { useState } from 'preact/hooks';
import { Plot, Point, Segment, Line, Slider, Select, Demo } from '../core';
import { fmt } from '../../../lib/math/format';
import { CHUOI_MAU, tongRieng } from './lib/chuoi';

/** Cộng dần từng số hạng: xem dãy tổng riêng Sₙ dừng lại ở một số hay đi mãi. */
export default function TongRieng({ preset = 'hinh-hoc', presets }: { preset?: string; presets?: string[] }) {
  const list = CHUOI_MAU.filter((p) => !presets || presets.includes(p.id));
  const [id, setId] = useState(preset);
  const M = list.find((p) => p.id === id) ?? list[0]!;
  const [N, setN] = useState(10);
  const soSoHang = N;
  const S = tongRieng(M.a, M.n0, soSoHang);
  const nCuoi = M.n0 + soSoHang - 1;
  const SN = S.at(-1)!;
  const aN = M.a(nCuoi);
  const [y0, y1] = M.y;
  return (
    <Demo
      title="Tổng riêng của chuỗi số"
      controls={
        <>
          <Select label="Chuỗi" value={M.id} options={list.map((q) => ({ value: q.id, label: q.label }))} onChange={setId} />
          <Slider label="Số số hạng N" value={N} min={1} max={200} step={1} onChange={setN} format={(v) => fmt(v, 0)} />
        </>
      }
      readout={
        <>
          <p>S_N = {fmt(SN, 4)}</p>
          <p>a_N = {fmt(aN, 4)}</p>
          {M.tong !== undefined ? (
            <>
              <p>
                Hội tụ, tổng S = {M.nhanTong}
                {M.nhanTong !== fmt(M.tong, 4) ? ` ≈ ${fmt(M.tong, 4)}` : ''}
              </p>
              <p>|S − S_N| ≈ {fmt(Math.abs(M.tong - SN), 4)}</p>
            </>
          ) : (
            <p>Phân kỳ: dãy tổng riêng không có giới hạn hữu hạn</p>
          )}
        </>
      }
      note={M.note}
    >
      <Plot x={[M.n0 - 0.5, nCuoi + 0.5]} y={[y0, y1]} height={260} xLabel="n" label="Số hạng aₙ (cột) và tổng riêng Sₙ (chấm) theo n">
        {M.tong !== undefined && <Line x0={0} y0={M.tong} m={0} tone="tot" dashed />}
        {S.map((s, k) => {
          const n = M.n0 + k;
          return (
            <g key={n}>
              <Segment from={[n, 0]} to={[n, Math.max(y0, Math.min(y1, M.a(n)))]} tone="phu" width={soSoHang > 60 ? 1 : 3} />
              <Point x={n} y={Math.max(y0, Math.min(y1, s))} r={soSoHang > 60 ? 2 : 4} tone={k === soSoHang - 1 ? 'nhan' : 'chinh'} />
            </g>
          );
        })}
      </Plot>
    </Demo>
  );
}
