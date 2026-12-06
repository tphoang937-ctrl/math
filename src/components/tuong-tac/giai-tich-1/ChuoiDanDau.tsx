import { useState } from 'preact/hooks';
import { Plot, Point, Segment, Line, HBand, Slider, Select, Toggle, Demo } from '../core';
import { fmt } from '../../../lib/math/format';
import { DAN_DAU_MAU, doiThuTu, tongRieng } from './lib/chuoi';

/** Tổng riêng của chuỗi đan dấu nhảy qua lại quanh tổng; với chuỗi bán hội tụ có thể đổi thứ tự để được tổng tuỳ ý. */
export default function ChuoiDanDau({ preset = 'ln2', presets }: { preset?: string; presets?: string[] }) {
  const list = DAN_DAU_MAU.filter((p) => !presets || presets.includes(p.id));
  const [id, setId] = useState(preset);
  const M = list.find((p) => p.id === id) ?? list[0]!;
  const [N, setN] = useState(10);
  const [doi, setDoi] = useState(false);
  const [T, setT] = useState(1.5);
  const coTheDoi = M.id === 'ln2';
  const dangDoi = coTheDoi && doi;
  const S = dangDoi ? doiThuTu(T, N).tongRieng : tongRieng((n) => (-1) ** (n - 1) * M.b(n), 1, N);
  const SN = S.at(-1)!;
  const bKe = M.b(N + 1);
  const moc = dangDoi ? [T, M.tong] : [M.tong];
  const lo = Math.min(...S, ...moc);
  const hi = Math.max(...S, ...moc);
  const pad = (hi - lo) * 0.1 || 0.1;
  const nho = N > 60;
  return (
    <Demo
      title="Chuỗi đan dấu: tổng riêng kẹp tổng"
      controls={
        <>
          <Select label="Chuỗi" value={M.id} options={list.map((q) => ({ value: q.id, label: q.label }))} onChange={setId} />
          <Slider label="Số số hạng N" value={N} min={1} max={400} step={1} onChange={setN} format={(v) => fmt(v, 0)} />
          {coTheDoi && <Toggle label="Đổi thứ tự các số hạng (Riemann)" checked={doi} onChange={setDoi} />}
          {dangDoi && <Slider label="Tổng đích T" value={T} min={-2} max={3} step={0.1} onChange={setT} format={(v) => fmt(v, 1)} />}
        </>
      }
      readout={
        dangDoi ? (
          <>
            <p>Tổng riêng sau khi đổi thứ tự ≈ {fmt(SN, 4)}</p>
            <p>Vẫn đúng các số hạng 1, −1/2, 1/3, … nhưng lấy theo thứ tự khác: tổng không còn là ln 2.</p>
          </>
        ) : (
          <>
            <p>S_N ≈ {fmt(SN, 4)}</p>
            <p>|S − S_N| ≤ b_{'{N+1}'} = {fmt(bKe, 4)}</p>
            <p>
              Tổng S = {M.nhanTong} ≈ {fmt(M.tong, 4)}
            </p>
            <p>{M.tuyetDoi ? 'Σ bₙ hội tụ: chuỗi hội tụ tuyệt đối' : 'Σ bₙ phân kỳ: chuỗi bán hội tụ'}</p>
          </>
        )
      }
      note={
        dangDoi
          ? 'Quy tắc: tổng hiện tại chưa vượt T thì lấy số hạng dương kế tiếp, vượt rồi thì lấy số hạng âm kế tiếp. Vì Σ số hạng dương và Σ số hạng âm đều vô hạn còn số hạng → 0, tổng riêng tiến về T.'
          : 'Dải tô là khoảng [S − b_{N+1}; S + b_{N+1}]: tổng riêng thứ N luôn nằm trong đó, và hai tổng riêng liên tiếp nằm hai phía của S.'
      }
    >
      <Plot x={[0, N + 1]} y={[lo - pad, hi + pad]} height={260} xLabel="N" label="Tổng riêng theo N cùng tổng của chuỗi">
        {!dangDoi && <HBand y0={M.tong - bKe} y1={M.tong + bKe} tone="tot" />}
        <Line x0={0} y0={M.tong} m={0} tone="tot" dashed />
        {dangDoi && <Line x0={0} y0={T} m={0} tone="nhan" dashed />}
        {S.map((s, k) => (
          <g key={k}>
            {k > 0 && <Segment from={[k, S[k - 1]!]} to={[k + 1, s]} tone="phu" width={1} />}
            <Point x={k + 1} y={s} r={nho ? 1.5 : 3.5} tone={k === N - 1 ? 'nhan' : 'chinh'} />
          </g>
        ))}
      </Plot>
    </Demo>
  );
}
