/**
 * Khả vi = "phóng to thì mặt phẳng dần": thu nhỏ cửa sổ quanh P và so mặt cong với mặt phẳng
 * L(x, y) = f(P) + f_x(P)(x − x₀) + f_y(P)(y − y₀). Khả vi khi sai số chia khoảng cách → 0.
 */
import { useMemo, useState } from 'preact/hooks';
import { Slider, Select, Demo } from '../core';
import { fmt } from '../../../lib/math/format';
import Mat3D from './Mat3D';
import { bienDichHam2, luoiMat, type Diem2, type Diem3 } from './lib/mat-cong';
import { gradientSo, saiSoTuyenTinhMax } from './lib/vi-phan';

export const MAT_TIEP_XUC = [
  { id: 'paraboloid', ten: 'z = x² + y² tại (0,5; 0,5)', bieuThuc: 'x^2 + y^2', diem: [0.5, 0.5] as Diem2, khaVi: true },
  { id: 'song', ten: 'z = sin x · cos y tại (0,5; 0,3)', bieuThuc: 'sin(x)*cos(y)', diem: [0.5, 0.3] as Diem2, khaVi: true },
  { id: 'yen-ngua', ten: 'z = x² − y² tại (0; 0)', bieuThuc: 'x^2 - y^2', diem: [0, 0] as Diem2, khaVi: true },
  {
    id: 'khong-kha-vi',
    ten: 'z = xy/√(x² + y²), z(0; 0) = 0, tại gốc',
    bieuThuc: '(x == 0 && y == 0) ? 0 : x*y/sqrt(x^2 + y^2)',
    diem: [0, 0] as Diem2,
    khaVi: false,
  },
];

export default function MatPhangTiepXuc({ preset = 'paraboloid', presets }: { preset?: string; presets?: string[] }) {
  const list = MAT_TIEP_XUC.filter((m) => !presets || presets.includes(m.id));
  const [id, setId] = useState(preset);
  const M = list.find((m) => m.id === id) ?? list[0]!;
  const f = useMemo(() => bienDichHam2(M.bieuThuc), [M.bieuThuc]);
  const [rho, setRho] = useState(1);
  const [quay, setQuay] = useState(-0.7);
  const [nghieng, setNghieng] = useState(0.45);
  const p = M.diem;
  const f0 = f(p[0], p[1]);
  const g = gradientSo(f, p);
  const L = (x: number, y: number) => f0 + g[0] * (x - p[0]) + g[1] * (y - p[1]);
  const xr: Diem2 = [p[0] - rho, p[0] + rho];
  const yr: Diem2 = [p[1] - rho, p[1] + rho];
  const luoi = useMemo(() => luoiMat(f, xr, yr, 22), [f, rho, p[0], p[1]]);
  const goc: Diem3[] = [
    [xr[0], yr[0], L(xr[0], yr[0])],
    [xr[1], yr[0], L(xr[1], yr[0])],
    [xr[1], yr[1], L(xr[1], yr[1])],
    [xr[0], yr[1], L(xr[0], yr[1])],
  ];
  const lo = Math.min(luoi.zMin, ...goc.map((q) => q[2]));
  const hi = Math.max(luoi.zMax, ...goc.map((q) => q[2]));
  const span = Math.max(hi - lo, 1e-9);
  const zr: Diem2 = [lo - 0.1 * span, hi + 0.1 * span];
  const ss = saiSoTuyenTinhMax(f, p, g, rho);

  return (
    <Demo
      title="Phóng to quanh P: mặt cong và mặt phẳng tiếp xúc"
      controls={
        <>
          <Select label="Hàm" value={M.id} options={list.map((m) => ({ value: m.id, label: m.ten }))} onChange={setId} />
          <Slider label="bán kính cửa sổ ρ" value={rho} min={0.001} max={1} log onChange={setRho} format={(v) => fmt(v, 4)} />
          <Slider label="góc quay" value={quay} min={-Math.PI} max={Math.PI} step={0.01} onChange={setQuay} format={(v) => `${Math.round((v * 180) / Math.PI)}°`} />
        </>
      }
      readout={
        <>
          <p>
            f_x(P) ≈ {fmt(g[0], 3)}, f_y(P) ≈ {fmt(g[1], 3)}. Mặt phẳng: z = {fmt(f0, 3)} + {fmt(g[0], 3)}(x − {fmt(p[0], 2)}) + {fmt(g[1], 3)}(y −{' '}
            {fmt(p[1], 2)}).
          </p>
          <p>
            max |f − L| / ρ trên đường tròn bán kính ρ = {fmt(rho, 4)} quanh P: ≈ {fmt(ss, 3)}.
          </p>
          <p class={M.khaVi ? 'tt-ok' : 'tt-bad'}>
            {M.khaVi
              ? 'Thu nhỏ ρ thì tỉ số này dần về 0: f khả vi tại P, mặt phẳng trên là mặt phẳng tiếp xúc.'
              : 'Tỉ số luôn ≈ 0,5 dù ρ nhỏ đến đâu: f không khả vi tại gốc, dù hai đạo hàm riêng tại gốc đều tồn tại (bằng 0).'}
          </p>
        </>
      }
      note="Kéo thanh ρ về phía nhỏ: cửa sổ nhìn thu hẹp quanh P nhưng hình được phóng to cho vừa khung. Với hàm khả vi, mặt cong (tô màu theo độ cao) và mặt phẳng (cam) dần không phân biệt được; với hàm không khả vi, hình 'nếp gấp' giữ nguyên ở mọi tỉ lệ."
    >
      <Mat3D
        luoi={luoi}
        x={xr}
        y={yr}
        z={zr}
        quay={quay}
        nghieng={nghieng}
        onXoay={(q, n) => {
          setQuay(q);
          setNghieng(n);
        }}
        lopPhu={{ da_giac: [{ diem: goc, tone: 'phu' }], diem: [{ p: [p[0], p[1], f0], tone: 'xau', nhan: 'P' }] }}
        nhan={`mặt z = ${M.ten} và mặt phẳng tiếp xúc`}
        kichThuoc={420}
      />
    </Demo>
  );
}
