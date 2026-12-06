/**
 * Xấp xỉ Taylor bậc 1 (mặt phẳng tiếp xúc) và bậc 2 (mặt bậc hai) của f quanh P, vẽ chồng lên mặt gốc.
 */
import { useMemo, useState } from 'preact/hooks';
import { Select, Slider, Demo } from '../core';
import { fmt } from '../../../lib/math/format';
import Mat3D from './Mat3D';
import { MAT_MAU } from './lib/mat-mau';
import { bienDichHam2, luoiMat, type Diem2, type Diem3 } from './lib/mat-cong';
import { taylor, khaViSo } from './lib/vi-phan';

export default function XapXiTaylor({
  bieu_thuc,
  preset = 'song',
  presets,
  diem = [0, 0],
  x,
  y,
  z,
}: {
  bieu_thuc?: string;
  preset?: string;
  presets?: string[];
  diem?: Diem2;
  x?: Diem2;
  y?: Diem2;
  z?: Diem2;
}) {
  const list = MAT_MAU.filter((m) => !presets || presets.includes(m.id));
  const [id, setId] = useState(preset);
  const M = list.find((m) => m.id === id) ?? list[0]!;
  const bt = bieu_thuc ?? M.bieuThuc;
  const xr: Diem2 = x ?? (bieu_thuc ? [-1.5, 1.5] : M.x);
  const yr: Diem2 = y ?? (bieu_thuc ? [-1.5, 1.5] : M.y);
  const f = useMemo(() => bienDichHam2(bt), [bt]);
  const luoi = useMemo(() => luoiMat(f, xr, yr, 26), [f, xr[0], xr[1], yr[0], yr[1]]);
  const zr: Diem2 = z ?? (bieu_thuc ? [luoi.zMin, luoi.zMax] : M.z);
  const [bac, setBac] = useState<'1' | '2'>('2');
  const [x0, setX0] = useState(diem[0]);
  const [y0, setY0] = useState(diem[1]);
  const [h, setH] = useState(0.5);
  const [quay, setQuay] = useState(-0.7);
  const [nghieng, setNghieng] = useState(0.5);
  const T = useMemo(() => taylor(f, [x0, y0], bac === '1' ? 1 : 2), [f, x0, y0, bac]);
  // Tại điểm f không khả vi (đỉnh nón) không có xấp xỉ Taylor; sai phân sẽ cho số vô nghĩa.
  const khaVi = useMemo(() => khaViSo(f, [x0, y0]), [f, x0, y0]);
  // lưới dây của mặt xấp xỉ trong ô vuông quanh P
  const r = Math.min(xr[1] - xr[0], yr[1] - yr[0]) * 0.35;
  const k = 8;
  const day: { diem: Diem3[]; tone: 'xau'; net: number }[] = [];
  for (let i = 0; khaVi && i <= k; i++) {
    const a = -r + (2 * r * i) / k;
    day.push({ diem: Array.from({ length: 21 }, (_, j) => { const b = -r + (2 * r * j) / 20; return [x0 + a, y0 + b, T(x0 + a, y0 + b)] as Diem3; }), tone: 'xau', net: 1.2 });
    day.push({ diem: Array.from({ length: 21 }, (_, j) => { const b = -r + (2 * r * j) / 20; return [x0 + b, y0 + a, T(x0 + b, y0 + a)] as Diem3; }), tone: 'xau', net: 1.2 });
  }
  const q: Diem2 = [x0 + h, y0 + h];
  const fq = f(q[0], q[1]);
  const Tq = T(q[0], q[1]);

  return (
    <Demo
      title="Xấp xỉ Taylor bậc 1 và bậc 2"
      controls={
        <>
          {!bieu_thuc && list.length > 1 && (
            <Select label="Mặt" value={M.id} options={list.map((m) => ({ value: m.id, label: m.ten }))} onChange={setId} />
          )}
          <Select label="Bậc xấp xỉ" value={bac} options={[{ value: '1', label: 'bậc 1 (mặt phẳng tiếp xúc)' }, { value: '2', label: 'bậc 2' }]} onChange={setBac} />
          <Slider label="x₀" value={x0} min={xr[0]} max={xr[1]} step={0.05} onChange={setX0} />
          <Slider label="y₀" value={y0} min={yr[0]} max={yr[1]} step={0.05} onChange={setY0} />
          <Slider label="độ lệch h" value={h} min={0.01} max={1} step={0.01} onChange={setH} />
        </>
      }
      readout={
        khaVi ? (
          <p>
            Tại (x₀ + h; y₀ + h) = ({fmt(q[0], 2)}; {fmt(q[1], 2)}): f ≈ {fmt(fq, 4)}, T{bac === '1' ? '₁' : '₂'} ≈ {fmt(Tq, 4)}, sai số ≈{' '}
            {fmt(Math.abs(fq - Tq), 4)}.
          </p>
        ) : (
          <p class="tt-bad">
            f không khả vi tại P = ({fmt(x0, 2)}; {fmt(y0, 2)}): không có mặt phẳng tiếp xúc, nên cũng không có xấp xỉ Taylor tại đây. Dời P đi chỗ khác.
          </p>
        )
      }
      note="Lưới dây đỏ là mặt xấp xỉ. Giảm h một nửa: sai số bậc 1 giảm khoảng 4 lần (cỡ h²), sai số bậc 2 giảm khoảng 8 lần (cỡ h³)."
    >
      <Mat3D
        luoi={luoi}
        x={xr}
        y={yr}
        z={zr}
        quay={quay}
        nghieng={nghieng}
        onXoay={(a, b) => {
          setQuay(a);
          setNghieng(b);
        }}
        lopPhu={{ duong: day, diem: [{ p: [x0, y0, f(x0, y0)], tone: 'xau', nhan: 'P' }, ...(khaVi ? [{ p: [q[0], q[1], fq] as Diem3, tone: 'nhan' as const }] : [])] }}
        nhan={`mặt z = ${bt} và xấp xỉ Taylor`}
        kichThuoc={420}
      />
    </Demo>
  );
}
