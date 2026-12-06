/**
 * Mặt z = f(x, y) xoay được, kèm bản đồ đường mức đồng bộ.
 * Kéo thanh "mức c": mặt phẳng z = c cắt mặt theo một đường cong (tô đậm trên mặt),
 * hình chiếu của nó xuống mặt phẳng Oxy chính là đường mức f(x, y) = c (tô đậm trên bản đồ).
 */
import { useMemo, useState, useEffect } from 'preact/hooks';
import { Slider, Select, Toggle, Demo } from '../core';
import { fmt } from '../../../lib/math/format';
import Mat3D from './Mat3D';
import BanDoDuongMuc from './BanDoDuongMuc';
import { MAT_MAU } from './lib/mat-mau';
import { bienDichHam2, luoiMat, duongMuc, type Diem2, type Diem3 } from './lib/mat-cong';

export interface MatCongProps {
  /** biểu thức tuỳ chọn (khi đó không hiện ô chọn mặt mẫu) */
  bieu_thuc?: string;
  x?: Diem2;
  y?: Diem2;
  z?: Diem2;
  preset?: string;
  presets?: string[];
  so_muc?: number;
  tieu_de?: string;
  ghi_chu?: string;
}

export default function MatCong({ bieu_thuc, x, y, z, preset = 'parabol', presets, so_muc = 9, tieu_de, ghi_chu }: MatCongProps) {
  const list = MAT_MAU.filter((m) => !presets || presets.includes(m.id));
  const [id, setId] = useState(preset);
  const M = list.find((m) => m.id === id) ?? list[0]!;
  const bt = bieu_thuc ?? M.bieuThuc;
  const f = useMemo(() => bienDichHam2(bt), [bt]);
  const xr = x ?? (bieu_thuc ? [-2, 2] : M.x);
  const yr = y ?? (bieu_thuc ? [-2, 2] : M.y);
  const luoi = useMemo(() => luoiMat(f, xr, yr, 32), [f, xr[0], xr[1], yr[0], yr[1]]);
  const zr: Diem2 = z ?? (bieu_thuc ? [luoi.zMin, luoi.zMax] : M.z);
  const [quay, setQuay] = useState(-0.6);
  const [nghieng, setNghieng] = useState(0.55);
  const [c, setC] = useState((zr[0] + zr[1]) / 2);
  const [matPhang, setMatPhang] = useState(true);
  useEffect(() => setC((zr[0] + zr[1]) / 2), [bt]);

  const luoiMin = useMemo(() => luoiMat(f, xr, yr, 64), [f, xr[0], xr[1], yr[0], yr[1]]);
  const lat = useMemo(() => duongMuc(luoiMin, c), [luoiMin, c]);
  const latCat3D = lat.map(([a, b]) => ({ diem: [[a[0], a[1], c], [b[0], b[1], c]] as Diem3[], tone: 'nhan' as const, net: 3 }));
  const tenMat = `mặt z = ${bt}`;

  return (
    <Demo
      title={tieu_de ?? 'Mặt z = f(x, y) và bản đồ đường mức'}
      controls={
        <>
          {!bieu_thuc && list.length > 1 && (
            <Select label="Mặt" value={M.id} options={list.map((m) => ({ value: m.id, label: m.ten }))} onChange={setId} />
          )}
          <Slider label="mức c" value={c} min={zr[0]} max={zr[1]} step={(zr[1] - zr[0]) / 100} onChange={setC} />
          <Slider label="góc quay" value={quay} min={-Math.PI} max={Math.PI} step={0.01} onChange={setQuay} format={(v) => `${Math.round((v * 180) / Math.PI)}°`} />
          <Slider label="góc nhìn từ trên" value={nghieng} min={0} max={Math.PI / 2} step={0.01} onChange={setNghieng} format={(v) => `${Math.round((v * 180) / Math.PI)}°`} />
          <Toggle label="Hiện mặt phẳng z = c" checked={matPhang} onChange={setMatPhang} />
        </>
      }
      readout={
        lat.length > 0 ? (
          <p>
            Mặt phẳng z = {fmt(c)} cắt mặt theo đường cong tô đậm; chiếu xuống mặt phẳng Oxy được đường mức f(x, y) = {fmt(c)}.
          </p>
        ) : (
          <p>Không có điểm nào trong khung có f(x, y) = {fmt(c)}: mức này nằm ngoài tập giá trị của f trên khung đang xem.</p>
        )
      }
      note={ghi_chu ?? (bieu_thuc ? 'Kéo hình 3D để xoay. Đường mức nhạt cách đều nhau về giá trị: chỗ chúng sít nhau là chỗ mặt dốc.' : M.ghiChu)}
    >
      <div class="mc-doi">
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
          lopPhu={{ matPhangZ: matPhang ? c : undefined, duong: latCat3D }}
          nhan={tenMat}
        />
        <BanDoDuongMuc luoi={luoiMin} x={xr} y={yr} z={zr} soMuc={so_muc} mucNoiBat={c} nhan={`Bản đồ đường mức của z = ${bt}`} />
      </div>
    </Demo>
  );
}
