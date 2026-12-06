/**
 * Đạo hàm theo hướng và gradient trên bản đồ đường mức: D_u f = ∇f · u = ‖∇f‖ cos φ.
 * Gradient vuông góc với đường mức đi qua P và chỉ hướng f tăng nhanh nhất.
 */
import { useMemo, useState } from 'preact/hooks';
import { Arrow, DraggablePoint, Line, Select, Slider, Demo, clamp } from '../core';
import { fmt } from '../../../lib/math/format';
import BanDoDuongMuc from './BanDoDuongMuc';
import { MAT_MAU } from './lib/mat-mau';
import { bienDichHam2, luoiMat, type Diem2 } from './lib/mat-cong';
import { gradientSo, daoHamTheoHuongSo, daoHamTheoHuongDinhNghiaSo, khaViSo } from './lib/vi-phan';

export default function GradientDuongMuc({
  bieu_thuc,
  preset = 'hai-dinh',
  presets,
  diem = [0.8, 0.6],
  x,
  y,
}: {
  bieu_thuc?: string;
  preset?: string;
  presets?: string[];
  diem?: Diem2;
  x?: Diem2;
  y?: Diem2;
}) {
  const list = MAT_MAU.filter((m) => !presets || presets.includes(m.id));
  const [id, setId] = useState(preset);
  const M = list.find((m) => m.id === id) ?? list[0]!;
  const bt = bieu_thuc ?? M.bieuThuc;
  const xr: Diem2 = x ?? (bieu_thuc ? [-2, 2] : M.x);
  const yr: Diem2 = y ?? (bieu_thuc ? [-2, 2] : M.y);
  const f = useMemo(() => bienDichHam2(bt), [bt]);
  const luoi = useMemo(() => luoiMat(f, xr, yr, 70), [f, xr[0], xr[1], yr[0], yr[1]]);
  const [p, setP] = useState<Diem2>(diem);
  const [theta, setTheta] = useState(45);
  const g = gradientSo(f, p);
  const n = Math.hypot(g[0], g[1]);
  const u: Diem2 = [Math.cos((theta * Math.PI) / 180), Math.sin((theta * Math.PI) / 180)];
  // Tại điểm không khả vi, công thức D_u f = ∇f·u sai; tính D_u f bằng định nghĩa (có thể không tồn tại).
  const khaVi = khaViSo(f, p);
  const du = khaVi ? daoHamTheoHuongSo(f, p, u) : daoHamTheoHuongDinhNghiaSo(f, p, u);
  const phi = n > 1e-9 ? (Math.acos(clamp((g[0] * u[0] + g[1] * u[1]) / n, -1, 1)) * 180) / Math.PI : NaN;
  const L = (xr[1] - xr[0]) * 0.18;
  const gTo: Diem2 = n > 1e-9 ? [p[0] + (g[0] / n) * L * Math.min(1, 0.35 + n / 4), p[1] + (g[1] / n) * L * Math.min(1, 0.35 + n / 4)] : p;
  const f0 = f(p[0], p[1]);

  return (
    <Demo
      title="Gradient, đạo hàm theo hướng và đường mức"
      controls={
        <>
          {!bieu_thuc && list.length > 1 && (
            <Select label="Hàm" value={M.id} options={list.map((m) => ({ value: m.id, label: m.ten }))} onChange={setId} />
          )}
          <Slider label="góc θ của u" value={theta} min={0} max={360} step={1} onChange={setTheta} format={(v) => `${Math.round(v)}°`} />
        </>
      }
      readout={
        khaVi ? (
          <>
            <p>
              P = ({fmt(p[0], 2)}; {fmt(p[1], 2)}), f(P) ≈ {fmt(f0, 3)}. ∇f(P) ≈ ({fmt(g[0], 3)}; {fmt(g[1], 3)}), ‖∇f‖ ≈ {fmt(n, 3)}.
            </p>
            <p>
              u = (cos θ; sin θ) = ({fmt(u[0], 3)}; {fmt(u[1], 3)}): D_u f ≈ {fmt(du, 3)} = ‖∇f‖ cos φ với góc φ giữa ∇f và u ≈ {fmt(phi, 1)}°.
            </p>
            <p>
              {Number.isFinite(phi) && phi < 3
                ? 'u gần cùng hướng ∇f: D_u f gần đạt giá trị lớn nhất ‖∇f‖.'
                : Number.isFinite(phi) && Math.abs(phi - 90) < 3
                  ? 'u gần vuông góc ∇f, tức tiếp xúc với đường mức: D_u f ≈ 0.'
                  : Number.isFinite(phi) && phi > 177
                    ? 'u gần ngược hướng ∇f: f giảm nhanh nhất, D_u f ≈ −‖∇f‖.'
                    : 'Xoay u: D_u f lớn nhất khi u cùng hướng ∇f, bằng 0 khi u tiếp xúc đường mức.'}
            </p>
          </>
        ) : (
          <>
            <p>
              P = ({fmt(p[0], 2)}; {fmt(p[1], 2)}), f(P) ≈ {fmt(f0, 3)}.
            </p>
            <p class="tt-bad">
              f không khả vi tại P: công thức D_u f = ∇f·u không dùng được, phải tính D_u f bằng định nghĩa.
            </p>
            <p>
              u = (cos θ; sin θ) = ({fmt(u[0], 3)}; {fmt(u[1], 3)}):{' '}
              {Number.isFinite(du)
                ? `D_u f ≈ ${fmt(du, 3)} (theo định nghĩa).`
                : 'D_u f không tồn tại: giới hạn của (f(P + tu) − f(P))/t khi t → 0⁺ và t → 0⁻ khác nhau.'}
            </p>
          </>
        )
      }
      note="Kéo điểm P. Mũi tên xanh lá là ∇f (độ dài đã được rút gọn để vừa hình), mũi tên cam là hướng u; đường nét đứt là tiếp tuyến của đường mức qua P."
    >
      <BanDoDuongMuc luoi={luoi} x={xr} y={yr} z={bieu_thuc ? [luoi.zMin, luoi.zMax] : M.z} soMuc={12} mucNoiBat={f0} nhan={`Bản đồ đường mức của z = ${bt} với gradient`}>
        {khaVi && n > 1e-9 && <Line x0={p[0]} y0={p[1]} m={Math.abs(g[1]) > 1e-9 ? -g[0] / g[1] : 1e9} tone="nhat" dashed />}
        {khaVi && <Arrow from={p} to={gTo} tone="tot" />}
        <Arrow from={p} to={[p[0] + u[0] * L * 0.8, p[1] + u[1] * L * 0.8]} tone="phu" />
        <DraggablePoint x={p[0]} y={p[1]} onChange={(a, b) => setP([clamp(a, xr[0], xr[1]), clamp(b, yr[0], yr[1])])} label="Điểm P" step={0.05} />
      </BanDoDuongMuc>
    </Demo>
  );
}
