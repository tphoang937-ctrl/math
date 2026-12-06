/**
 * Định lý Fubini bằng lát cắt: chọn thứ tự lấy tích phân (lát dọc dy dx hoặc lát ngang dx dy), kéo vị trí lát.
 * Hình trái: miền D, lát đang xét và phần đã quét. Hình phải: hàm "diện tích lát" A(t) = tích phân của f dọc lát;
 * tích phân kép là diện tích dưới đồ thị A(t). Đổi thứ tự thì cận thay đổi nhưng tổng không đổi.
 */
import { useMemo, useState } from 'preact/hooks';
import { Demo, FunctionGraph, Plot, Point, Polygon, Segment, Select, Slider, Tex, clamp } from '../core';
import { fmt } from '../../../lib/math/format';
import { DuongGapKhuc } from './ve2d';
import { bienMien } from './TongRiemann2D';
import { bienDichHam2, type Diem2 } from './lib/mat-cong';
import { MIEN_MAU, simpson, tichPhanKep, tichPhanLat, type ThuTu } from './lib/tich-phan-boi';

export default function ThuTuTichPhan({
  mien = 'parabol',
  mien_chon,
  bieu_thuc = '1',
  thu_tu = 'dy-dx',
}: {
  mien?: string;
  mien_chon?: string[];
  bieu_thuc?: string;
  thu_tu?: ThuTu;
}) {
  const list = MIEN_MAU.filter((m) => (mien_chon ?? [mien]).includes(m.id));
  const [id, setId] = useState(mien);
  const m = list.find((x) => x.id === id) ?? list[0] ?? MIEN_MAU[0]!;
  const [thuTu, setThuTu] = useState<ThuTu>(thu_tu);
  const doc = thuTu === 'dy-dx';
  const khoang: Diem2 = doc ? m.x : m.y;
  const [c0, setC] = useState((khoang[0] + khoang[1]) / 2);
  const c = clamp(c0, khoang[0], khoang[1]);
  const f = useMemo(() => bienDichHam2(bieu_thuc), [bieu_thuc]);
  const A = useMemo(() => (t: number) => tichPhanLat(f, m, thuTu, t, 120), [f, m, thuTu]);
  const I = useMemo(() => tichPhanKep(f, m, thuTu), [f, m, thuTu]);
  const daQuet = useMemo(() => simpson(A, khoang[0], c, 120), [A, khoang[0], c]);

  const a = doc ? m.duoi(c) : m.trai(c);
  const b = doc ? m.tren(c) : m.phai(c);
  const k = 60;
  const ts = Array.from({ length: k + 1 }, (_, i) => khoang[0] + ((c - khoang[0]) * i) / k);
  const phanQuet: Diem2[] = doc
    ? [...ts.map((t) => [t, m.duoi(t)] as Diem2), ...[...ts].reverse().map((t) => [t, m.tren(t)] as Diem2)]
    : [...ts.map((t) => [m.trai(t), t] as Diem2), ...[...ts].reverse().map((t) => [m.phai(t), t] as Diem2)];

  const pad = 0.1 * Math.max(m.x[1] - m.x[0], m.y[1] - m.y[0]);
  const xv: Diem2 = [m.x[0] - pad, m.x[1] + pad];
  const yv: Diem2 = [m.y[0] - pad, m.y[1] + pad];
  const w = 320;
  const h = Math.round((w * (yv[1] - yv[0])) / (xv[1] - xv[0]));
  const As = useMemo(() => Array.from({ length: 81 }, (_, i) => A(khoang[0] + ((khoang[1] - khoang[0]) * i) / 80)), [A, khoang[0], khoang[1]]);
  const aMax = Math.max(1e-9, ...As.map(Math.abs));
  const aMin = Math.min(0, ...As);
  const tenNgoai = doc ? 'x' : 'y';
  const tenTrong = doc ? 'y' : 'x';
  const texTP = doc
    ? `\\iint_D f\\,dA = \\int_{${fmt(m.x[0])}}^{${fmt(m.x[1])}} \\left( \\int_{${m.duoiTex}}^{${m.trenTex}} f(x, y)\\,dy \\right) dx`
    : `\\iint_D f\\,dA = \\int_{${fmt(m.y[0])}}^{${fmt(m.y[1])}} \\left( \\int_{${m.traiTex}}^{${m.phaiTex}} f(x, y)\\,dx \\right) dy`;

  return (
    <Demo
      title="Fubini: cộng các lát cắt, theo hai thứ tự"
      controls={
        <>
          {list.length > 1 && <Select label="Miền D" value={m.id} options={list.map((x) => ({ value: x.id, label: x.ten }))} onChange={setId} />}
          <Select
            label="Thứ tự"
            value={thuTu}
            options={[
              { value: 'dy-dx', label: 'lát dọc: dy trước, dx sau' },
              { value: 'dx-dy', label: 'lát ngang: dx trước, dy sau' },
            ]}
            onChange={(v) => {
              setThuTu(v as ThuTu);
              const kh = v === 'dy-dx' ? m.x : m.y;
              setC((kh[0] + kh[1]) / 2);
            }}
          />
          <Slider label={`vị trí lát ${tenNgoai}`} value={c} min={khoang[0]} max={khoang[1]} step={(khoang[1] - khoang[0]) / 100} onChange={setC} />
        </>
      }
      readout={
        <>
          <p>
            Lát {doc ? 'dọc' : 'ngang'} {tenNgoai} = {fmt(c)}: {tenTrong} chạy từ {fmt(a)} tới {fmt(b)}. A({fmt(c)}) ≈ {fmt(A(c))} (tích phân của f dọc lát).
          </p>
          <p>
            Cộng dồn các lát từ {tenNgoai} = {fmt(khoang[0])} tới {fmt(c)}: ≈ {fmt(daQuet)}; toàn miền ≈ {fmt(I)}.
          </p>
        </>
      }
      note={
        <>
          f(x, y) = {bieu_thuc} trên {m.ten}. Cận của tích phân trong là hai đầu của lát, phụ thuộc vị trí lát; cận ngoài là hằng số: <Tex tex={texTP} />
        </>
      }
    >
      <div class="mc-doi">
        <Plot x={xv} y={yv} width={w} height={h} label={`Miền D: ${m.ten}, với lát cắt đang xét`}>
          <Polygon points={bienMien(m)} tone="nhat" opacity={0.12} />
          <Polygon points={phanQuet} tone="chinh" opacity={0.28} />
          <DuongGapKhuc diem={[...bienMien(m), bienMien(m)[0]!]} tone="phu" net={2} />
          <Segment from={doc ? [c, a] : [a, c]} to={doc ? [c, b] : [b, c]} tone="xau" width={4} />
          <Point x={doc ? c : a} y={doc ? a : c} tone="xau" r={4} />
          <Point x={doc ? c : b} y={doc ? b : c} tone="xau" r={4} />
        </Plot>
        <Plot x={khoang} y={[aMin, aMax * 1.15]} width={w} height={220} xLabel={tenNgoai} yLabel="A" label={`Đồ thị A(${tenNgoai}), tích phân dọc từng lát`}>
          <Polygon points={[[khoang[0], 0], ...ts.map((t) => [t, A(t)] as Diem2), [c, 0]]} tone="chinh" opacity={0.28} />
          <FunctionGraph f={A} domain={khoang} samples={120} tone="chinh" />
          <Point x={c} y={A(c)} tone="xau" />
        </Plot>
      </div>
    </Demo>
  );
}
