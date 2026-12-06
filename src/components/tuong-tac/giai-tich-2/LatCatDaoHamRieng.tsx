/**
 * Đạo hàm riêng là hệ số góc của lát cắt: mặt phẳng y = y₀ (hoặc x = x₀) cắt mặt z = f(x, y)
 * theo một đường cong; tiếp tuyến của đường cong đó tại P có hệ số góc ∂f/∂x (hoặc ∂f/∂y).
 */
import { useMemo, useState } from 'preact/hooks';
import { Plot, FunctionGraph, Line, Point, DraggablePoint, Select, Slider, Demo, clamp } from '../core';
import { fmt } from '../../../lib/math/format';
import Mat3D from './Mat3D';
import BanDoDuongMuc from './BanDoDuongMuc';
import { DuongGapKhuc } from './ve2d';
import { MAT_MAU } from './lib/mat-mau';
import { bienDichHam2, luoiMat, type Diem2, type Diem3 } from './lib/mat-cong';
import { daoHamRiengSo, daoHamRiengTonTaiSo } from './lib/vi-phan';

export interface LatCatProps {
  bieu_thuc?: string;
  preset?: string;
  presets?: string[];
  x?: Diem2;
  y?: Diem2;
  z?: Diem2;
  diem?: Diem2;
}

export default function LatCatDaoHamRieng({ bieu_thuc, preset = 'gauss', presets, x, y, z, diem = [0.6, 0.4] }: LatCatProps) {
  const list = MAT_MAU.filter((m) => !presets || presets.includes(m.id));
  const [id, setId] = useState(preset);
  const M = list.find((m) => m.id === id) ?? list[0]!;
  const bt = bieu_thuc ?? M.bieuThuc;
  const xr: Diem2 = x ?? (bieu_thuc ? [-2, 2] : M.x);
  const yr: Diem2 = y ?? (bieu_thuc ? [-2, 2] : M.y);
  const f = useMemo(() => bienDichHam2(bt), [bt]);
  const luoi = useMemo(() => luoiMat(f, xr, yr, 30), [f, xr[0], xr[1], yr[0], yr[1]]);
  const zr: Diem2 = z ?? (bieu_thuc ? [luoi.zMin, luoi.zMax] : M.z);
  const [huong, setHuong] = useState<'x' | 'y'>('x');
  const [p, setP] = useState<Diem2>(diem);
  const [quay, setQuay] = useState(-0.6);
  const [nghieng, setNghieng] = useState(0.5);
  const [x0, y0] = p;
  const f0 = f(x0, y0);
  const i = huong === 'x' ? 0 : 1;
  // Sai phân trung tâm cho "đạo hàm" cả tại chỗ gãy (đỉnh nón), nên kiểm hai phía trước.
  const tonTai = daoHamRiengTonTaiSo(f, p, i);
  const k = daoHamRiengSo(f, p, i);
  const [a, b] = huong === 'x' ? xr : yr;
  const g = useMemo(() => (s: number) => (huong === 'x' ? f(s, y0) : f(x0, s)), [f, huong, x0, y0]);
  const ss = Array.from({ length: 81 }, (_, j) => a + ((b - a) * j) / 80);
  const diemCat = (s: number): Diem3 => (huong === 'x' ? [s, y0, g(s)] : [x0, s, g(s)]);
  const d = (b - a) * 0.22;
  const tiep: Diem3[] = huong === 'x' ? [[x0 - d, y0, f0 - k * d], [x0 + d, y0, f0 + k * d]] : [[x0, y0 - d, f0 - k * d], [x0, y0 + d, f0 + k * d]];
  const matPhang: Diem3[] =
    huong === 'x'
      ? [[xr[0], y0, zr[0]], [xr[1], y0, zr[0]], [xr[1], y0, zr[1]], [xr[0], y0, zr[1]]]
      : [[x0, yr[0], zr[0]], [x0, yr[1], zr[0]], [x0, yr[1], zr[1]], [x0, yr[0], zr[1]]];
  const ten = huong === 'x' ? '∂f/∂x' : '∂f/∂y';
  const bien = huong === 'x' ? 'x' : 'y';
  const pad = (zr[1] - zr[0]) * 0.1;

  return (
    <Demo
      title="Đạo hàm riêng: hệ số góc của lát cắt"
      controls={
        <>
          {!bieu_thuc && list.length > 1 && (
            <Select label="Mặt" value={M.id} options={list.map((m) => ({ value: m.id, label: m.ten }))} onChange={setId} />
          )}
          <Select
            label="Lát cắt"
            value={huong}
            options={[
              { value: 'x', label: 'mặt phẳng y = y₀ (đạo hàm theo x)' },
              { value: 'y', label: 'mặt phẳng x = x₀ (đạo hàm theo y)' },
            ]}
            onChange={setHuong}
          />
          <Slider label="góc quay" value={quay} min={-Math.PI} max={Math.PI} step={0.01} onChange={setQuay} format={(v) => `${Math.round((v * 180) / Math.PI)}°`} />
        </>
      }
      readout={
        <>
          <p>
            P = ({fmt(x0, 2)}; {fmt(y0, 2)}), f(P) ≈ {fmt(f0, 3)}.
          </p>
          {tonTai ? (
            <p>
              {ten}({fmt(x0, 2)}; {fmt(y0, 2)}) ≈ {fmt(k, 3)}: hệ số góc tiếp tuyến của đường cong{' '}
              {huong === 'x' ? `z = f(x; ${fmt(y0, 2)})` : `z = f(${fmt(x0, 2)}; y)`} tại {bien} = {fmt(huong === 'x' ? x0 : y0, 2)}.
            </p>
          ) : (
            <p class="tt-bad">
              {ten}({fmt(x0, 2)}; {fmt(y0, 2)}) không tồn tại: đường cong lát cắt bị gãy tại P, hệ số góc bên phải và bên trái khác nhau, nên không có
              tiếp tuyến.
            </p>
          )}
        </>
      }
      note="Kéo điểm P trên bản đồ đường mức (bên phải) và kéo hình 3D để xoay. Lát cắt chỉ giữ một biến thay đổi, biến kia cố định: đạo hàm riêng chính là đạo hàm một biến của hàm trên lát cắt."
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
          lopPhu={{
            da_giac: [{ diem: matPhang, tone: 'phu' }],
            duong: [
              { diem: ss.map(diemCat), tone: 'nhan', net: 3 },
              ...(tonTai ? [{ diem: tiep, tone: 'xau' as const, net: 3 }] : []),
            ],
            diem: [{ p: [x0, y0, f0], tone: 'xau', nhan: 'P' }],
          }}
          nhan={`mặt z = ${bt} và lát cắt qua P`}
        />
        <BanDoDuongMuc luoi={luoi} x={xr} y={yr} z={zr} nhan={`Bản đồ đường mức của z = ${bt}`}>
          <DuongGapKhuc diem={huong === 'x' ? [[xr[0], y0], [xr[1], y0]] : [[x0, yr[0]], [x0, yr[1]]]} tone="phu" net={2} dut />
          <DraggablePoint
            x={x0}
            y={y0}
            onChange={(u, v) => setP([clamp(u, xr[0], xr[1]), clamp(v, yr[0], yr[1])])}
            label="Điểm P"
            step={0.05}
          />
        </BanDoDuongMuc>
      </div>
      <Plot x={[a, b]} y={[zr[0] - pad, zr[1] + pad]} width={560} height={220} xLabel={bien} yLabel="z" label={`Lát cắt qua P theo biến ${bien}`}>
        <FunctionGraph f={g} tone="nhan" />
        {tonTai && <Line x0={huong === 'x' ? x0 : y0} y0={f0} m={k} tone="xau" />}
        <Point x={huong === 'x' ? x0 : y0} y={f0} tone="xau" />
      </Plot>
    </Demo>
  );
}
