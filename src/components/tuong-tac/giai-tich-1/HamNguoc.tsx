import { useMemo, useState, useEffect } from 'preact/hooks';
import { Plot, FunctionGraph, Point, Segment, DraggablePoint, Select, Toggle, Demo } from '../core';
import { compileFn } from '../../../lib/expr';
import { fmt } from '../../../lib/math/format';
import { HAM_NGUOC_MAU } from './lib/ham-nguoc';
import { xetDonDieu } from './lib/day-so';

/**
 * Số giao điểm của đường ngang y = c với đồ thị f trên [a, b]: đếm số lần f − c đổi dấu giữa hai điểm mẫu.
 * Mỗi lần đổi dấu được chia đôi để định vị; nếu tại đó |f − c| không nhỏ dần (f nhảy qua c ở một điểm gián
 * đoạn, như tiệm cận đứng của tan) thì không tính là giao điểm.
 */
export function soGiaoDiem(f: (x: number) => number, c: number, a: number, b: number, n = 2000): number {
  const g = (x: number) => f(x) - c;
  const laNghiem = (u: number, v: number, gu: number) => {
    for (let i = 0; i < 60; i++) {
      const m = (u + v) / 2;
      const gm = g(m);
      if (!Number.isFinite(gm)) return false;
      if (gm === 0) return true;
      if (gu * gm < 0) v = m;
      else {
        u = m;
        gu = gm;
      }
    }
    return Math.abs(g((u + v) / 2)) < 1e-6 * Math.max(1, Math.abs(c));
  };
  let k = 0;
  let xPrev = a;
  let prev = g(a);
  for (let i = 1; i <= n; i++) {
    const x = a + ((b - a) * i) / n;
    const cur = g(x);
    if (Number.isFinite(prev) && Number.isFinite(cur)) {
      if (prev === 0) k++;
      else if (prev * cur < 0 && laNghiem(xPrev, x, prev)) k++;
    }
    xPrev = x;
    prev = cur;
  }
  return k;
}

/**
 * Hàm ngược: đồ thị f, đường y = x và đồ thị hàm ngược (đối xứng qua y = x).
 * Bật "Thu hẹp miền" để f đơn ánh; kéo điểm trên đồ thị f để thấy điểm đối xứng.
 */
export default function HamNguoc({ preset = 'sin', presets }: { preset?: string; presets?: string[] }) {
  const list = HAM_NGUOC_MAU.filter((p) => !presets || presets.includes(p.id));
  const [id, setId] = useState(preset);
  const H = list.find((p) => p.id === id) ?? list[0]!;
  const f = useMemo(() => compileFn(H.f), [H.f]);
  const g = useMemo(() => compileFn(H.g), [H.g]);
  const [thuHep, setThuHep] = useState(false);
  const mien = thuHep ? H.mien : H.mienDayDu;
  const eps = (mien[1] - mien[0]) * 1e-3;
  const [x, setX] = useState((H.mien[0] + H.mien[1]) / 2 + (H.mien[1] - H.mien[0]) * 0.2);

  useEffect(() => {
    setThuHep(false);
    setX((H.mien[0] + H.mien[1]) / 2 + (H.mien[1] - H.mien[0]) * 0.2);
  }, [id]);

  const mau = useMemo(() => {
    const xs = Array.from({ length: 801 }, (_, i) => mien[0] + eps + ((mien[1] - mien[0] - 2 * eps) * i) / 800);
    return xs.map(f).filter(Number.isFinite);
  }, [f, mien[0], mien[1]]);
  const donAnh = xetDonDieu(mau).kieu.endsWith('ngat');
  const [yMin, yMax] = [Math.min(...mau), Math.max(...mau)];
  const xx = Math.min(mien[1] - eps, Math.max(mien[0] + eps, x));
  const y = f(xx);
  const k = soGiaoDiem(f, y, mien[0] + eps, mien[1] - eps);
  const tenG = H.label.split('→')[1]?.trim() ?? 'g';
  const d = H.view;

  return (
    <Demo
      title="Hàm ngược và phép đối xứng qua đường y = x"
      controls={
        <>
          <Select label="Hàm" value={H.id} options={list.map((p) => ({ value: p.id, label: p.label }))} onChange={setId} />
          <Toggle label="Thu hẹp miền xác định" checked={thuHep} onChange={setThuHep} />
        </>
      }
      readout={
        <>
          <p class={donAnh ? 'tt-ok' : 'tt-bad'}>
            {donAnh
              ? `Trên [${fmt(mien[0])}; ${fmt(mien[1])}] f đơn điệu ngặt nên đơn ánh, có hàm ngược g = ${tenG}.`
              : `Trên [${fmt(mien[0])}; ${fmt(mien[1])}] f không đơn ánh: đường ngang y = ${fmt(y)} cắt đồ thị tại ${k} điểm.`}
          </p>
          {donAnh && (
            <p>
              Điểm ({fmt(xx)}; {fmt(y)}) trên đồ thị f ứng với điểm ({fmt(y)}; {fmt(xx)}) trên đồ thị g: g({fmt(y)}) = {fmt(g(y))}.
            </p>
          )}
        </>
      }
      note={thuHep || donAnh ? H.note : 'Hàm có hàm ngược khi mỗi giá trị y chỉ được nhận tại đúng một x. Kéo điểm và đếm giao điểm của đường ngang.'}
    >
      <Plot x={d.x} y={d.y} label={`Đồ thị ${H.label}`}>
        <Segment from={[Math.min(d.x[0], d.y[0]), Math.min(d.x[0], d.y[0])]} to={[Math.max(d.x[1], d.y[1]), Math.max(d.x[1], d.y[1])]} tone="nhat" dashed />
        {thuHep && <FunctionGraph f={f} domain={H.mienDayDu} tone="nhat" width={1.5} dashed />}
        <FunctionGraph f={f} domain={mien} />
        {donAnh && <FunctionGraph f={g} domain={[yMin, yMax]} tone="phu" />}
        {!donAnh && <Segment from={[d.x[0], y]} to={[d.x[1], y]} tone="xau" dashed />}
        {donAnh && <Segment from={[xx, y]} to={[y, xx]} tone="nhat" dashed />}
        {donAnh && <Point x={y} y={xx} tone="phu" />}
        <DraggablePoint
          x={xx}
          y={y}
          label="Điểm trên đồ thị f"
          constrain={(nx) => {
            const c = Math.min(mien[1] - eps, Math.max(mien[0] + eps, nx));
            return [c, f(c)];
          }}
          onChange={(nx) => setX(nx)}
        />
      </Plot>
    </Demo>
  );
}
