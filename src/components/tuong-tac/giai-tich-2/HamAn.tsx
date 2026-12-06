/**
 * Hàm ẩn: đường cong F(x, y) = 0. Kéo điểm P trên đường cong; tiếp tuyến có hệ số góc y' = −F_x/F_y.
 * Nơi F_y = 0, định lý hàm ẩn không áp dụng được cho y theo x.
 */
import { useMemo, useState } from 'preact/hooks';
import { DraggablePoint, Line, Point, Segment, Arrow, Select, Demo } from '../core';
import { fmt } from '../../../lib/math/format';
import BanDoDuongMuc from './BanDoDuongMuc';
import { gon } from './ve2d';
import { MAU_HAM_AN } from './lib/mau-chuong-2';
import { bienDichHam2, luoiMat, type Diem2 } from './lib/mat-cong';
import { chieuLenDuongMuc, gradientSo, heSoGocHamAn } from './lib/vi-phan';

export default function HamAn({ preset = 'tron', presets, diem }: { preset?: string; presets?: string[]; diem?: Diem2 }) {
  const list = MAU_HAM_AN.filter((m) => !presets || presets.includes(m.id));
  const [id, setId] = useState(preset);
  const M = list.find((m) => m.id === id) ?? list[0]!;
  const F = useMemo(() => bienDichHam2(M.F), [M.F]);
  const luoi = useMemo(() => luoiMat(F, M.khung, M.khung, 90), [F, M.khung[0], M.khung[1]]);
  const [p0, setP] = useState<Diem2>(diem ?? M.diem);
  const [daChon, setDaChon] = useState(id);
  if (daChon !== id) {
    setDaChon(id);
    setP(M.diem);
  }
  const P = chieuLenDuongMuc(F, p0);
  const [fx, fy] = gradientSo(F, P);
  const m = heSoGocHamAn(F, P);
  const suyBien = Math.hypot(fx, fy) < 1e-6;
  const s = (M.khung[1] - M.khung[0]) * 0.1;
  const n = Math.hypot(fx, fy) || 1;

  return (
    <Demo
      title="Hàm ẩn xác định bởi F(x, y) = 0"
      controls={<Select label="Đường cong" value={M.id} options={list.map((h) => ({ value: h.id, label: h.ten }))} onChange={setId} />}
      readout={
        <>
          <p>
            P = ({fmt(P[0], 3)}; {fmt(P[1], 3)}), F(P) ≈ {gon(F(P[0], P[1]))}. F_x(P) ≈ {gon(fx)}, F_y(P) ≈ {gon(fy)}.
          </p>
          {Number.isFinite(m) ? (
            <p class="tt-ok">
              F_y ≠ 0: quanh P đường cong là đồ thị một hàm khả vi y = y(x). Hệ số góc tiếp tuyến: y' = {gon(m)} (= −F_x/F_y).
            </p>
          ) : (
            <p class="tt-bad">
              F_y = 0 tại P: định lý hàm ẩn không áp dụng cho y theo x.{' '}
              {suyBien ? 'Cả F_x cũng bằng 0: điểm kỳ dị của đường cong.' : 'Tiếp tuyến thẳng đứng; vì F_x ≠ 0 nên giải được x theo y thay vào đó.'}
            </p>
          )}
        </>
      }
      note={`Kéo điểm P: điểm luôn được đưa về đúng đường cong. Mũi tên xanh lá là ∇F, vuông góc với tiếp tuyến. ${M.ghiChu}`}
    >
      <BanDoDuongMuc luoi={luoi} x={M.khung} y={M.khung} z={[luoi.zMin, luoi.zMax]} soMuc={8} mucNoiBat={0} nhan={`Đường cong ${M.ten}`}>
        {Number.isFinite(m) ? (
          <Line x0={P[0]} y0={P[1]} m={m} tone="xau" />
        ) : (
          !suyBien && <Segment from={[P[0], M.khung[0]]} to={[P[0], M.khung[1]]} tone="xau" width={2} />
        )}
        {!suyBien && <Arrow from={P} to={[P[0] + (fx / n) * s, P[1] + (fy / n) * s]} tone="tot" />}
        <Point x={P[0]} y={P[1]} tone="xau" />
        <DraggablePoint x={P[0]} y={P[1]} onChange={(a, b) => setP(chieuLenDuongMuc(F, [a, b]))} label="Điểm P trên đường cong" step={0.03} />
      </BanDoDuongMuc>
    </Demo>
  );
}
