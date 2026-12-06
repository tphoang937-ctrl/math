/**
 * Tổng Riemann hai chiều: chia hình chữ nhật bao miền D thành n × n ô, mỗi ô có điểm mẫu trong D góp một cột
 * thể tích f(điểm mẫu)·ΔA. Hình 3D vẽ các cột dưới mặt z = f(x, y) (lưới nhạt), bản đồ bên cạnh tô ô theo giá trị f.
 * Chế độ "khối lượng": f là mật độ, hiện khối lượng và trọng tâm của bản phẳng.
 */
import { useMemo, useState } from 'preact/hooks';
import { Demo, Plot, Point, Select, Slider, usePlot } from '../core';
import { fmt } from '../../../lib/math/format';
import KhungXoay3D, { chuoiDiem, type Chieu3D } from './KhungXoay3D';
import { DuongGapKhuc } from './ve2d';
import { bienDichHam2, type Diem2, type Diem3, type Ham2 } from './lib/mat-cong';
import { MIEN_MAU, tichPhanKep, tongRiemann2D, trongTam, type MienPhang, type ORiemann } from './lib/tich-phan-boi';

/** Biên miền dạng đa giác: cạnh dưới (y = duoi(x)) rồi cạnh trên theo chiều ngược lại. */
export function bienMien(m: MienPhang, k = 80): Diem2[] {
  const xs = Array.from({ length: k + 1 }, (_, i) => m.x[0] + ((m.x[1] - m.x[0]) * i) / k);
  return [...xs.map((x) => [x, m.duoi(x)] as Diem2), ...xs.reverse().map((x) => [x, m.tren(x)] as Diem2)];
}

function BanDoO({ o, zMax }: { o: ORiemann[]; zMax: number }) {
  const s = usePlot();
  return (
    <g>
      {o.map((c, i) => {
        const t = zMax > 0 ? Math.min(1, Math.abs(c.gt) / zMax) : 0;
        return (
          <rect
            key={i}
            x={s.px(c.x0)}
            y={s.py(c.y1)}
            width={Math.max(0, s.px(c.x1) - s.px(c.x0))}
            height={Math.max(0, s.py(c.y0) - s.py(c.y1))}
            style={{ fill: c.gt >= 0 ? 'var(--chinh)' : 'var(--xau)', fillOpacity: 0.12 + 0.6 * t, stroke: 'var(--nen-hop)', strokeWidth: 1 }}
          />
        );
      })}
    </g>
  );
}

function CotRiemann({ o, chieu }: { o: ORiemann[]; chieu: Chieu3D }) {
  const cot = o
    .map((c) => {
      const a = Math.min(0, c.gt);
      const b = Math.max(0, c.gt);
      const v: Diem3[] = [
        [c.x0, c.y0, a],
        [c.x1, c.y0, a],
        [c.x1, c.y1, a],
        [c.x0, c.y1, a],
      ];
      const tren = v.map(([x, y]) => [x, y, b] as Diem3);
      const ben = [0, 1, 2, 3].map((i) => {
        const j = (i + 1) % 4;
        const mat = [v[i]!, v[j]!, tren[j]!, tren[i]!];
        const sau = mat.reduce((s, p) => s + chieu(p)[2], 0) / 4;
        return { mat, sau };
      });
      ben.sort((p, q) => q.sau - p.sau);
      const tam = chieu([(c.x0 + c.x1) / 2, (c.y0 + c.y1) / 2, (a + b) / 2])[2];
      return { c, tren, ben, tam };
    })
    .sort((p, q) => q.tam - p.tam);
  return (
    <g>
      {cot.map(({ c, tren, ben }, i) => {
        const mau = c.gt >= 0 ? 'var(--chinh)' : 'var(--xau)';
        return (
          <g key={i} data-cot>
            {ben.map((m, j) => (
              <polygon key={j} points={chuoiDiem(chieu, m.mat)} style={{ fill: mau, fillOpacity: 0.55, stroke: 'var(--nen-hop)', strokeWidth: 0.6 }} />
            ))}
            <polygon points={chuoiDiem(chieu, tren)} style={{ fill: mau, fillOpacity: 0.85, stroke: 'var(--nen-hop)', strokeWidth: 0.6 }} />
          </g>
        );
      })}
    </g>
  );
}

/** Lưới nhạt của mặt z = f(x, y) phía trên miền D (chỉ các đoạn nằm trong D). */
function LuoiMat({ f, m, chieu }: { f: Ham2; m: MienPhang; chieu: Chieu3D }) {
  const k = 10;
  const mau = 36;
  const duong: Diem3[][] = [];
  const them = (diem: Diem2[]) => {
    let cur: Diem3[] = [];
    for (const [x, y] of diem) {
      const z = f(x, y);
      if (m.thuoc(x, y) && Number.isFinite(z)) cur.push([x, y, z]);
      else if (cur.length) {
        duong.push(cur);
        cur = [];
      }
    }
    if (cur.length > 1) duong.push(cur);
  };
  for (let i = 0; i <= k; i++) {
    const x = m.x[0] + ((m.x[1] - m.x[0]) * i) / k;
    const y = m.y[0] + ((m.y[1] - m.y[0]) * i) / k;
    them(Array.from({ length: mau + 1 }, (_, j) => [x, m.y[0] + ((m.y[1] - m.y[0]) * j) / mau] as Diem2));
    them(Array.from({ length: mau + 1 }, (_, j) => [m.x[0] + ((m.x[1] - m.x[0]) * j) / mau, y] as Diem2));
  }
  return (
    <g class="tt-nhan" data-luoi-mat>
      {duong.map((d, i) => (
        <polyline key={i} points={chuoiDiem(chieu, d)} fill="none" style={{ stroke: 'var(--c)', strokeOpacity: 0.75 }} stroke-width={1.2} />
      ))}
    </g>
  );
}

export default function TongRiemann2D({
  mien = 'chu-nhat',
  mien_chon,
  bieu_thuc = 'x*y + 1',
  n: n0 = 6,
  che_do = 'the-tich',
  tieu_de,
}: {
  mien?: string;
  /** cho phép chọn giữa các miền mẫu này */
  mien_chon?: string[];
  bieu_thuc?: string;
  n?: number;
  che_do?: 'the-tich' | 'khoi-luong';
  tieu_de?: string;
}) {
  const list = MIEN_MAU.filter((m) => (mien_chon ?? [mien]).includes(m.id));
  const [id, setId] = useState(mien);
  const m = list.find((x) => x.id === id) ?? list[0] ?? MIEN_MAU[0]!;
  const [n, setN] = useState(n0);
  const [cach, setCach] = useState<'giua' | 'goc'>('giua');
  const [quay, setQuay] = useState(-0.7);
  const [nghieng, setNghieng] = useState(0.6);
  const f = useMemo(() => bienDichHam2(bieu_thuc), [bieu_thuc]);
  const I = useMemo(() => tichPhanKep(f, m, 'dy-dx'), [f, m]);
  const tt = useMemo(() => (che_do === 'khoi-luong' ? trongTam(f, m) : null), [f, m, che_do]);
  const r = useMemo(() => tongRiemann2D(f, m, n, cach), [f, m, n, cach]);
  const zr = useMemo<Diem2>(() => {
    let lo = 0;
    let hi = 0;
    for (let i = 0; i <= 40; i++)
      for (let j = 0; j <= 40; j++) {
        const x = m.x[0] + ((m.x[1] - m.x[0]) * i) / 40;
        const y = m.y[0] + ((m.y[1] - m.y[0]) * j) / 40;
        const v = f(x, y);
        if (!m.thuoc(x, y) || !Number.isFinite(v)) continue;
        lo = Math.min(lo, v);
        hi = Math.max(hi, v);
      }
    return [lo, hi > lo ? hi : lo + 1];
  }, [f, m]);
  const zMax = Math.max(Math.abs(zr[0]), Math.abs(zr[1]));
  const w = 320;
  const pad = 0.08 * Math.max(m.x[1] - m.x[0], m.y[1] - m.y[0]);
  const xv: Diem2 = [m.x[0] - pad, m.x[1] + pad];
  const yv: Diem2 = [m.y[0] - pad, m.y[1] + pad];
  const h = Math.round((w * (yv[1] - yv[0])) / (xv[1] - xv[0]));
  const khoi = che_do === 'khoi-luong';
  // sai số chỉ còn nhiễu dấu phẩy động thì hiện 0 (không hiện dạng 8,88e−16)
  const saiSo = (S: number, dung: number) => fmt(Math.abs(S - dung) < 1e-9 * (1 + Math.abs(dung)) ? 0 : Math.abs(S - dung), 3);

  return (
    <Demo
      title={tieu_de ?? (khoi ? 'Khối lượng bản phẳng: cộng các ô ρ·ΔA' : 'Tổng Riemann hai chiều: cộng thể tích các cột')}
      controls={
        <>
          {list.length > 1 && <Select label="Miền D" value={m.id} options={list.map((x) => ({ value: x.id, label: x.ten }))} onChange={setId} />}
          <Slider label="số ô mỗi chiều n" value={n} min={1} max={30} step={1} onChange={(v) => setN(Math.round(v))} format={(v) => String(Math.round(v))} />
          <Select
            label="Điểm mẫu"
            value={cach}
            options={[
              { value: 'giua', label: 'tâm ô' },
              { value: 'goc', label: 'góc dưới trái' },
            ]}
            onChange={(v) => setCach(v as 'giua' | 'goc')}
          />
        </>
      }
      readout={
        <>
          <p>
            Lưới {n} × {n} ô, {r.o.length} ô có điểm mẫu nằm trong D, mỗi ô diện tích ΔA = {fmt(r.dA, 4)}. {khoi ? 'Tổng ρ·ΔA' : 'Tổng Riemann'}: S ≈ {fmt(r.tong, 3)}.
          </p>
          {khoi && tt ? (
            <p>
              Tích phân: khối lượng m ≈ {fmt(tt.m, 3)}, trọng tâm ({fmt(tt.x, 3)}; {fmt(tt.y, 3)}) (chấm tròn trên bản đồ). Sai số của tổng: ≈ {saiSo(r.tong, tt.m)}.
            </p>
          ) : (
            <p>
              Giá trị đúng của tích phân ≈ {fmt(I, 3)}; sai số |S − I| ≈ {saiSo(r.tong, I)}.
            </p>
          )}
        </>
      }
      note={`Hàm ${khoi ? 'mật độ ρ' : 'f'}(x, y) = ${bieu_thuc} trên ${m.ten}. Tăng n: các cột mảnh dần và tổng tiến tới tích phân; các ô chỉ phủ một phần mép miền là nguồn sai số chính. Kéo hình 3D để xoay.`}
    >
      <div class="mc-doi">
        <KhungXoay3D
          x={m.x}
          y={m.y}
          z={zr}
          quay={quay}
          nghieng={nghieng}
          onXoay={(q, g) => {
            setQuay(q);
            setNghieng(g);
          }}
          nhan={`Các cột của tổng Riemann dưới mặt z = ${bieu_thuc}`}
          ve={(chieu) => (
            <>
              <polygon points={chuoiDiem(chieu, bienMien(m).map(([x, y]) => [x, y, zr[0]] as Diem3))} class="tt-phu" style={{ fill: 'var(--c)', fillOpacity: 0.12, stroke: 'var(--c)' }} />
              <CotRiemann o={r.o} chieu={chieu} />
              <LuoiMat f={f} m={m} chieu={chieu} />
            </>
          )}
        />
        <Plot x={xv} y={yv} width={w} height={h} label={`Bản đồ các ô trên miền ${m.ten}`}>
          <BanDoO o={r.o} zMax={zMax} />
          <DuongGapKhuc diem={[...bienMien(m), bienMien(m)[0]!]} tone="phu" net={2.5} />
          {khoi && tt && <Point x={tt.x} y={tt.y} tone="xau" label="trọng tâm" />}
        </Plot>
      </div>
    </Demo>
  );
}
