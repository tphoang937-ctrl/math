/**
 * Cực trị có điều kiện: điểm P chạy trên đường ràng buộc g(x, y) = c. Đường mức của f qua P được tô đậm.
 * Tại điểm cực trị có điều kiện, đường mức tiếp xúc với đường ràng buộc, tức ∇f ∥ ∇g (∇f = λ∇g).
 * Kèm đồ thị φ(t) = f(r(t)) (bài toán một biến dọc ràng buộc) và mặt 3D với đường ràng buộc nâng lên mặt.
 */
import { useMemo, useState } from 'preact/hooks';
import { Arrow, FunctionGraph, Plot, Point, Select, Slider, Demo, Segment } from '../core';
import { fmt } from '../../../lib/math/format';
import BanDoDuongMuc from './BanDoDuongMuc';
import Mat3D from './Mat3D';
import { DuongGapKhuc, gon } from './ve2d';
import { MAU_RANG_BUOC } from './lib/mau-chuong-3';
import { bienDichHam2, luoiMat, type Diem2, type Diem3 } from './lib/mat-cong';
import { gradientSo } from './lib/vi-phan';
import { diemToiHanDocDuong, doLechSongSong, nhanTuLagrange } from './lib/toi-uu';

const tron = (v: number) => fmt(Math.round(v * 1000) / 1000, 3);

export default function RangBuocTiepXuc({ preset = 'tong-tron', presets }: { preset?: string; presets?: string[] }) {
  const list = MAU_RANG_BUOC.filter((m) => !presets || presets.includes(m.id));
  const [id, setId] = useState(preset);
  const M = list.find((m) => m.id === id) ?? list[0]!;
  const f = useMemo(() => bienDichHam2(M.f), [M.f]);
  const g = useMemo(() => bienDichHam2(M.g), [M.g]);
  const luoi = useMemo(() => luoiMat(f, M.x, M.y, 70), [f, M.x[0], M.x[1], M.y[0], M.y[1]]);
  const luoi3 = useMemo(() => luoiMat(f, M.x, M.y, 26), [f, M.x[0], M.x[1], M.y[0], M.y[1]]);
  const [t, setT] = useState(M.t0);
  const [quay, setQuay] = useState(-0.9);
  const [nghieng, setNghieng] = useState(0.55);
  const [daChon, setDaChon] = useState(id);
  if (daChon !== id) {
    setDaChon(id);
    setT(M.t0);
  }
  const eps = M.kin ? 0 : (M.t[1] - M.t[0]) * 0.01;
  const tMin = M.t[0] + eps;
  const tMax = M.t[1] - eps;
  const phi = (s: number) => {
    const p = M.r(s);
    return f(p[0], p[1]);
  };
  const P = M.r(t);
  const fP = f(P[0], P[1]);
  const gf = gradientSo(f, P);
  const gg = gradientSo(g, P);
  const lech = doLechSongSong(gf, gg);
  const lam = nhanTuLagrange(gf, gg);
  const tiepXuc = lech < 0.01;
  const doc = (phi(t + 1e-5) - phi(t - 1e-5)) / 2e-5;
  const ds = useMemo(() => diemToiHanDocDuong(f, M.r, M.t, M.kin), [f, M.id]);
  const loai = (s: number) => (phi(s) > phi(s + 1e-3) && phi(s) > phi(s - 1e-3) ? 'lớn nhất địa phương' : 'nhỏ nhất địa phương');

  const L = (M.x[1] - M.x[0]) * 0.14;
  const muiTen = (v: Diem2): Diem2 => {
    const n = Math.hypot(v[0], v[1]) || 1;
    return [P[0] + (v[0] / n) * L, P[1] + (v[1] / n) * L];
  };
  const duong = useMemo(() => Array.from({ length: 241 }, (_, i) => M.r(M.t[0] + ((M.t[1] - M.t[0]) * i) / 240)), [M.id]);
  const duong3: Diem3[] = duong.map(([a, b]) => [a, b, f(a, b)]);
  const phiVals = duong.map(([a, b]) => f(a, b)).filter(Number.isFinite);
  const yr: Diem2 = [Math.min(...phiVals), Math.max(...phiVals)];
  const pad = (yr[1] - yr[0]) * 0.1 || 1;

  return (
    <Demo
      title="Cực trị có điều kiện: đường mức tiếp xúc ràng buộc"
      controls={
        <>
          {list.length > 1 && <Select label="Bài toán" value={M.id} options={list.map((m) => ({ value: m.id, label: m.ten }))} onChange={setId} />}
          <Slider label="vị trí t trên ràng buộc" value={t} min={tMin} max={tMax} step={(M.t[1] - M.t[0]) / 2000} onChange={setT} format={(v) => fmt(v, 3)} />
        </>
      }
      readout={
        <>
          <p>
            P = ({tron(P[0])}; {tron(P[1])}) trên {M.rangBuoc}, f(P) ≈ {fmt(fP, 4)}. ∇f(P) ≈ ({gon(gf[0])}; {gon(gf[1])}), ∇g(P) ≈ ({gon(gg[0])}; {gon(gg[1])}).
          </p>
          {tiepXuc ? (
            <p class="tt-ok">
              ∇f ∥ ∇g: ∇f = λ∇g với λ ≈ {fmt(lam, 3)}. Đường mức của f qua P tiếp xúc với ràng buộc, φ'(t) ≈ 0: P là điểm dừng của hàm Lagrange.
            </p>
          ) : (
            <p>
              Hai gradient chưa cùng phương (|sin góc| ≈ {fmt(lech, 3)}): đường mức cắt ngang ràng buộc, nên đi tiếp theo chiều {doc > 0 ? 'tăng' : 'giảm'} t thì f còn tăng.
            </p>
          )}
          <p>
            Các điểm tiếp xúc trên ràng buộc:{' '}
            {ds.map((d, i) => (
              <span key={i}>
                {i > 0 ? '; ' : ''}({tron(d.p[0])}; {tron(d.p[1])}) với f ≈ {fmt(d.f, 4)} ({loai(d.t)})
              </span>
            ))}
            .
          </p>
        </>
      }
      note={`Kéo thanh t để P chạy trên ràng buộc (đường xanh). Đường mức đậm là f = f(P); mũi tên xanh lá là ∇f, mũi tên cam là ∇g (đã chuẩn hoá độ dài). Đồ thị giữa là φ(t) = f(r(t)); hình 3D nâng ràng buộc lên mặt z = f(x, y). ${M.ghiChu}`}
    >
      <div class="mc-doi">
        <BanDoDuongMuc luoi={luoi} x={M.x} y={M.y} z={M.z} soMuc={12} mucNoiBat={fP} nhan={`Đường mức của f = ${M.f} và ràng buộc ${M.rangBuoc}`}>
          <DuongGapKhuc diem={duong} tone="chinh" net={3} />
          {ds.map((d, i) => (
            <Point key={i} x={d.p[0]} y={d.p[1]} r={4} hollow tone="tot" />
          ))}
          <Arrow from={P} to={muiTen(gf)} tone="tot" />
          <Arrow from={P} to={muiTen(gg)} tone="phu" />
          <Point x={P[0]} y={P[1]} r={5} tone="xau" />
        </BanDoDuongMuc>
        <Plot x={M.t} y={[yr[0] - pad, yr[1] + pad]} width={360} height={260} xLabel="t" yLabel="φ(t)" label="Đồ thị φ(t) = f(r(t)) dọc ràng buộc">
          <FunctionGraph f={phi} domain={M.t} tone="chinh" />
          <Segment from={[t, yr[0] - pad]} to={[t, yr[1] + pad]} tone="nhat" dashed width={1} />
          <Point x={t} y={fP} r={5} tone="xau" />
        </Plot>
        <Mat3D
          luoi={luoi3}
          x={M.x}
          y={M.y}
          z={M.z}
          quay={quay}
          nghieng={nghieng}
          onXoay={(a, b) => {
            setQuay(a);
            setNghieng(b);
          }}
          lopPhu={{
            duong: [{ diem: duong3, tone: 'chinh', net: 3 }],
            diem: [{ p: [P[0], P[1], fP], tone: 'xau', nhan: 'P' }],
          }}
          nhan={`mặt z = ${M.f} và đường ràng buộc nâng lên mặt`}
        />
      </div>
    </Demo>
  );
}
