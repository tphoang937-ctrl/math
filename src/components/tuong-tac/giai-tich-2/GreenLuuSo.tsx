/**
 * Kiểm công thức Green bằng số trên miền chọn được: lưu số dọc biên (định hướng dương) so với
 * tổng độ xoáy bên trong ∬ (Q_x − P_y) dA; dạng thông lượng: ∮ F·n ds so với ∬ div F dA.
 */
import { useMemo, useState } from 'preact/hooks';
import { Arrow, Demo, DraggablePoint, Plot, Select, Slider, clamp } from '../core';
import { DuongGapKhuc, gon } from './ve2d';
import { LopMau, LuoiMuiTen } from './VeTruong2D';
import type { Diem2 } from './lib/mat-cong';
import { TRUONG_MAU, bienDichTruong2, bienMien, divSo, kiemGreen, rotSo, type Mien } from './lib/truong-vecto';

const KHUNG: Diem2 = [-3, 3];
type LoaiMien = Mien['loai'];

function taoMien(loai: LoaiMien, tam: Diem2, s: number): Mien {
  if (loai === 'tron') return { loai, tam, R: s };
  if (loai === 'elip') return { loai, tam, a: s, b: 0.6 * s };
  return { loai, x: [tam[0] - s, tam[0] + s], y: [tam[1] - 0.7 * s, tam[1] + 0.7 * s] };
}

function trongMien(m: Mien, x: number, y: number): boolean {
  if (m.loai === 'chu-nhat') return x >= m.x[0] && x <= m.x[1] && y >= m.y[0] && y <= m.y[1];
  const [A, B] = m.loai === 'tron' ? [m.R, m.R] : [m.a, m.b];
  return ((x - m.tam[0]) / A) ** 2 + ((y - m.tam[1]) / B) ** 2 <= 1;
}

export default function GreenLuuSo({
  truong = 'quay',
  mien = 'tron',
  presets,
  tam = [0, 0],
  co = 1,
}: {
  truong?: string;
  mien?: LoaiMien;
  presets?: string[];
  tam?: Diem2;
  co?: number;
}) {
  const list = TRUONG_MAU.filter((m) => !presets || presets.includes(m.id));
  const [id, setId] = useState(truong);
  const M = list.find((m) => m.id === id) ?? list[0]!;
  const F = useMemo(() => bienDichTruong2(M.P, M.Q), [M.P, M.Q]);
  const [loai, setLoai] = useState<LoaiMien>(mien);
  const [c, setC] = useState<Diem2>(tam);
  const [s, setS] = useState(co);
  const [dang, setDang] = useState<'luu-so' | 'thong-luong'>('luu-so');
  const D = taoMien(loai, c, s);
  const k = useMemo(() => kiemGreen(F, D, 30), [F, loai, c[0], c[1], s]);
  const C = bienMien(D);
  const bien = useMemo(() => Array.from({ length: 201 }, (_, i) => C.r(C.t[0] + ((C.t[1] - C.t[0]) * i) / 200)), [loai, c[0], c[1], s]);
  const gMau = useMemo(() => (dang === 'luu-so' ? (x: number, y: number) => rotSo(F, [x, y]) : (x: number, y: number) => divSo(F, [x, y])), [F, dang]);
  const [trai, phai] = dang === 'luu-so' ? [k.luuSo, k.rotKep] : [k.thongLuong, k.divKep];
  const khop = dang === 'luu-so' ? k.khopLuuSo : k.khopThongLuong;
  const muiBien = [0.1, 0.35, 0.6, 0.85].map((u) => {
    const t0 = C.t[0] + (C.t[1] - C.t[0]) * u;
    const a = C.r(t0);
    const b = C.r(t0 + 0.01 * (C.t[1] - C.t[0]));
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [a, [a[0] + (0.4 * (b[0] - a[0])) / d, a[1] + (0.4 * (b[1] - a[1])) / d]] as [Diem2, Diem2];
  });

  return (
    <Demo
      title="Công thức Green: biên và bên trong"
      controls={
        <>
          {list.length > 1 && <Select label="Trường" value={M.id} options={list.map((m) => ({ value: m.id, label: m.ten }))} onChange={setId} />}
          <Select
            label="Miền"
            value={loai}
            options={[
              { value: 'tron', label: 'Hình tròn' },
              { value: 'chu-nhat', label: 'Hình chữ nhật' },
              { value: 'elip', label: 'Hình elip' },
            ]}
            onChange={(v) => setLoai(v as LoaiMien)}
          />
          <Select
            label="Dạng"
            value={dang}
            options={[
              { value: 'luu-so', label: 'Lưu số: ∮ P dx + Q dy = ∬ (Q_x − P_y) dA' },
              { value: 'thong-luong', label: 'Thông lượng: ∮ F·n ds = ∬ div F dA' },
            ]}
            onChange={(v) => setDang(v as 'luu-so' | 'thong-luong')}
          />
          <Slider label="cỡ miền" value={s} min={0.3} max={2.5} step={0.05} onChange={setS} />
        </>
      }
      readout={
        <>
          {dang === 'luu-so' ? (
            <p>
              Biên: ∮ P dx + Q dy ≈ {gon(trai)}. Bên trong: ∬ (Q_x − P_y) dA ≈ {gon(phai)}.
            </p>
          ) : (
            <p>
              Biên: ∮ F·n ds ≈ {gon(trai)}. Bên trong: ∬ div F dA ≈ {gon(phai)}.
            </p>
          )}
          <p>
            {!khop
              ? 'Hai vế không khớp: trong miền có điểm trường không khả vi liên tục (ở đây là gốc toạ độ), giả thiết của công thức Green bị vi phạm.'
              : k.chuaDiemKyDi
                ? 'Ở dạng này hai vế tình cờ bằng nhau, nhưng trong miền có điểm trường không khả vi liên tục (ở đây là gốc toạ độ): giả thiết của công thức Green bị vi phạm, nên không được dùng công thức để suy ra kết quả.'
                : `Hai vế khớp (lệch ≈ ${gon(Math.abs(trai - phai), 6)} do tính gần đúng).`}
          </p>
          <p>{M.ghiChu}</p>
        </>
      }
      note="Kéo tâm miền và đổi cỡ. Biên luôn đi ngược chiều kim đồng hồ (mũi tên trên biên). Ô màu bên trong là mật độ cần cộng: rot ở dạng lưu số, div ở dạng thông lượng. Với xoáy điểm, thử để miền chứa gốc rồi kéo miền ra xa gốc."
    >
      <Plot x={KHUNG} y={KHUNG} width={520} height={520} label={`Trường F = (${M.P}; ${M.Q}) và miền lấy tích phân`}>
        <LopMau g={gMau} x={KHUNG} y={KHUNG} n={40} chiTrong={(x, y) => trongMien(D, x, y)} />
        <LuoiMuiTen F={F} x={KHUNG} y={KHUNG} n={13} />
        <DuongGapKhuc diem={bien} tone="nhan" net={3} />
        {muiBien.map(([a, b], i) => (
          <Arrow key={i} from={a} to={b} tone="nhan" width={3} />
        ))}
        <DraggablePoint x={c[0]} y={c[1]} onChange={(a, b) => setC([clamp(a, -2.5, 2.5), clamp(b, -2.5, 2.5)])} label="Tâm miền" step={0.05} />
      </Plot>
    </Demo>
  );
}
