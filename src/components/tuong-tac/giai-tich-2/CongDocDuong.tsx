/**
 * Công của trường lực dọc đường cong (tích phân đường loại hai): hạt chạy dọc đường cong,
 * cộng dồn F · dr. Đồ thị bên dưới là công tích luỹ W theo tiến độ trên đường.
 */
import { useMemo, useState } from 'preact/hooks';
import { Arrow, Demo, Plot, Point, PlayerControls, Select, Slider, FunctionGraph, usePlayer } from '../core';
import { DuongGapKhuc, gon } from './ve2d';
import { LuoiMuiTen } from './VeTruong2D';
import type { Diem2 } from './lib/mat-cong';
import { DUONG_MAU, TRUONG_MAU, bienDichTruong2, congTichLuy } from './lib/truong-vecto';

const KHUNG: Diem2 = [-3, 3];
const N = 200;

export default function CongDocDuong({
  truong = 'quay',
  duong = 'nua-tren',
  truongs,
  duongs,
}: {
  truong?: string;
  duong?: string;
  truongs?: string[];
  duongs?: string[];
}) {
  const dsT = TRUONG_MAU.filter((m) => !truongs || truongs.includes(m.id));
  const dsD = DUONG_MAU.filter((m) => !duongs || duongs.includes(m.id));
  const [idT, setIdT] = useState(truong);
  const [idD, setIdD] = useState(duong);
  const M = dsT.find((m) => m.id === idT) ?? dsT[0]!;
  const C = dsD.find((d) => d.id === idD) ?? dsD[0]!;
  const F = useMemo(() => bienDichTruong2(M.P, M.Q), [M.P, M.Q]);
  const { t, W } = useMemo(() => congTichLuy(F, C, N), [F, C]);
  const diem = useMemo(() => t.map((s) => C.r(s)), [C, t]);
  const player = usePlayer({ duration: 5000 });
  const k = Math.round(player.t * N);
  const p = diem[k]!;
  const v = F(p[0], p[1]);
  // tiếp tuyến đơn vị theo hướng đi
  const tk = t[k]!;
  const hT = 1e-5 * (C.t[1] - C.t[0]);
  const a = C.r(Math.max(C.t[0], tk - hT));
  const b = C.r(Math.min(C.t[1], tk + hT));
  const dl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const T: Diem2 = [(b[0] - a[0]) / dl, (b[1] - a[1]) / dl];
  const FT = v[0] * T[0] + v[1] * T[1];
  const Wmin = Math.min(0, ...W);
  const Wmax = Math.max(0, ...W);
  const pad = (Wmax - Wmin) * 0.1 + 0.5;
  const fW = useMemo(() => (s: number) => W[Math.round(Math.min(1, Math.max(0, s)) * N)]!, [W]);
  const tong = W[N]!;
  const doi = (d: Diem2) => (Math.hypot(...d) > 1 ? 0.8 / Math.hypot(...d) : 0.8);

  return (
    <Demo
      title="Công của trường lực dọc đường cong"
      controls={
        <>
          {dsT.length > 1 && <Select label="Trường" value={M.id} options={dsT.map((m) => ({ value: m.id, label: m.ten }))} onChange={(s) => { setIdT(s); player.reset(); }} />}
          {dsD.length > 1 && <Select label="Đường cong" value={C.id} options={dsD.map((d) => ({ value: d.id, label: d.ten }))} onChange={(s) => { setIdD(s); player.reset(); }} />}
          <Slider label="tiến độ trên đường" value={player.t} min={0} max={1} step={0.005} onChange={player.setT} format={(s) => `${Math.round(s * 100)}%`} />
          <PlayerControls player={player} label="Cho hạt chạy" />
        </>
      }
      readout={
        <>
          <p>
            Hạt ở r(t) = ({gon(p[0], 2)}; {gon(p[1], 2)}), F = ({gon(v[0])}; {gon(v[1])}), thành phần tiếp tuyến F·T ≈ {gon(FT)}:{' '}
            {Math.abs(FT) < 1e-6 ? 'trường vuông góc với hướng đi, không sinh công' : FT > 0 ? 'trường đang đẩy hạt đi (công dương)' : 'trường đang cản hạt (công âm)'}.
          </p>
          <p>
            Công đã cộng dồn W(t) ≈ {gon(W[k]!)}. Trên cả đường: W ≈ {gon(tong)}
            {C.kin ? ' (đường kín, đây là lưu số của trường)' : ''}.
          </p>
          <p>{M.ghiChu}</p>
        </>
      }
      note="Kéo thanh tiến độ hoặc bấm chạy. Mũi tên xanh lá là F tại vị trí hạt, mũi tên cam là hướng đi T. Công tăng khi hai mũi tên cùng phía, giảm khi ngược phía. Thử hai đường cùng hai đầu mút (nửa trên và nửa dưới đường tròn) với trường quay rồi với trường gradient."
    >
      <Plot x={KHUNG} y={KHUNG} width={520} height={520} label={`Trường F = (${M.P}; ${M.Q}) và đường cong ${C.ten}`}>
        <LuoiMuiTen F={F} x={KHUNG} y={KHUNG} n={13} />
        <DuongGapKhuc diem={diem} tone="nhat" net={2} dut />
        <DuongGapKhuc diem={diem.slice(0, k + 1)} tone="nhan" net={3.5} />
        <Point x={diem[0]![0]} y={diem[0]![1]} r={4} tone="nhan" label="đầu" />
        {v.every(Number.isFinite) && <Arrow from={p} to={[p[0] + v[0] * doi(v), p[1] + v[1] * doi(v)]} tone="tot" />}
        <Arrow from={p} to={[p[0] + 0.6 * T[0], p[1] + 0.6 * T[1]]} tone="phu" />
        <Point x={p[0]} y={p[1]} r={6} tone="chinh" />
      </Plot>
      <Plot x={[0, 1]} y={[Wmin - pad, Wmax + pad]} width={520} height={170} xLabel="tiến độ" yLabel="W" label="Công tích luỹ theo tiến độ trên đường">
        <FunctionGraph f={fW} tone="nhan" samples={N} />
        <Point x={player.t} y={W[k]!} r={5} tone="chinh" />
      </Plot>
    </Demo>
  );
}
