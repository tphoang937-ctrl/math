/**
 * Quy tắc dây chuyền dọc đường cong: z(t) = f(x(t), y(t)) có dz/dt = f_x x'(t) + f_y y'(t) = ∇f · r'(t).
 */
import { useMemo, useState } from 'preact/hooks';
import { Plot, FunctionGraph, Line, Point, Arrow, Slider, Select, Demo } from '../core';
import { fmt } from '../../../lib/math/format';
import BanDoDuongMuc from './BanDoDuongMuc';
import { DuongGapKhuc, gon } from './ve2d';
import { MAU_DAY_CHUYEN } from './lib/mau-chuong-2';
import { bienDichHam2, luoiMat, type Diem2 } from './lib/mat-cong';
import { daoHamDocDuong, gradientSo } from './lib/vi-phan';

export default function DayChuyen({ preset = 'xy-tron', presets }: { preset?: string; presets?: string[] }) {
  const list = MAU_DAY_CHUYEN.filter((m) => !presets || presets.includes(m.id));
  const [id, setId] = useState(preset);
  const M = list.find((m) => m.id === id) ?? list[0]!;
  const f = useMemo(() => bienDichHam2(M.f), [M.f]);
  const luoi = useMemo(() => luoiMat(f, M.khung, M.khung, 60), [f, M.khung[0], M.khung[1]]);
  const [t, setT] = useState(0.6);
  const tt = Math.min(M.t[1], Math.max(M.t[0], t));
  const P = M.r(tt);
  const v = M.r1(tt);
  const g = gradientSo(f, P);
  const k = daoHamDocDuong(f, M.r, M.r1, tt);
  const z = useMemo(() => (s: number) => f(...M.r(s)), [f, M]);
  const duong: Diem2[] = Array.from({ length: 201 }, (_, i) => M.r(M.t[0] + ((M.t[1] - M.t[0]) * i) / 200));
  const zs = duong.map(([a, b]) => f(a, b));
  const zlo = Math.min(...zs);
  const zhi = Math.max(...zs);
  const pad = Math.max(zhi - zlo, 0.2) * 0.2;
  const s = (M.khung[1] - M.khung[0]) * 0.12;

  return (
    <Demo
      title="Đạo hàm của hàm hợp dọc một đường cong"
      controls={
        <>
          <Slider label="t" value={tt} min={M.t[0]} max={M.t[1]} step={0.01} onChange={setT} />
          <Select label="Ví dụ" value={M.id} options={list.map((m) => ({ value: m.id, label: m.ten }))} onChange={setId} />
        </>
      }
      readout={
        <>
          <p>
            t = {fmt(tt, 2)}: (x; y) = ({gon(P[0])}; {gon(P[1])}), z = {gon(f(P[0], P[1]))}. r'(t) = ({gon(v[0])}; {gon(v[1])}), ∇f = ({gon(g[0])}; {gon(g[1])}).
          </p>
          <p>
            dz/dt ≈ {gon(k.so)} (tính trực tiếp); theo quy tắc dây chuyền f_x·x'(t) + f_y·y'(t) = {gon(k.thanhPhan[0])} + {gon(k.thanhPhan[1])} ={' '}
            {gon(k.congThuc)}.
          </p>
        </>
      }
      note={`Điểm chạy trên ${M.duong} theo t. Mũi tên cam là vận tốc r'(t), mũi tên xanh lá là ∇f. dz/dt dương khi hai mũi tên tạo góc nhọn, âm khi góc tù, bằng 0 khi vuông góc (điểm đang đi dọc đường mức).`}
    >
      <div class="mc-doi">
        <BanDoDuongMuc luoi={luoi} x={M.khung} y={M.khung} z={[luoi.zMin, luoi.zMax]} soMuc={10} mucNoiBat={f(P[0], P[1])} nhan={`Bản đồ đường mức của ${M.f} và đường cong`}>
          <DuongGapKhuc diem={duong} tone="chinh" net={2.5} />
          <Arrow from={P} to={[P[0] + v[0] * s, P[1] + v[1] * s]} tone="phu" />
          <Arrow from={P} to={[P[0] + g[0] * s, P[1] + g[1] * s]} tone="tot" />
          <Point x={P[0]} y={P[1]} tone="xau" />
        </BanDoDuongMuc>
        <Plot x={M.t} y={[zlo - pad, zhi + pad]} width={360} height={360} xLabel="t" yLabel="z" label="Đồ thị z(t) = f(x(t), y(t))">
          <FunctionGraph f={z} tone="chinh" />
          <Line x0={tt} y0={f(P[0], P[1])} m={k.so} tone="xau" />
          <Point x={tt} y={f(P[0], P[1])} tone="xau" />
        </Plot>
      </div>
    </Demo>
  );
}
