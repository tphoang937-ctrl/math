import { useState } from 'preact/hooks';
import { Arrow, Demo, DraggablePoint, Label, Plot, Point, Segment, Slider, Toggle, clamp } from '../../core';
import { am, toNumber, toText, type PhanSo } from '../lib/phan-so';
import { bieuDienTuyenTinh, hangHe } from '../lib/khong-gian';
import { diem } from './chung/chu';
import { tuThapPhan } from './chung/thap-phan';

type V2 = [number, number];

export interface ToHopTuyenTinhProps {
  u?: V2;
  v?: V2;
  /** vectơ đích cần biểu diễn qua u, v */
  w?: V2;
}

const R = 5;
const luoi = (x: number, y: number): V2 => [clamp(Math.round(x * 2) / 2, -R, R), clamp(Math.round(y * 2) / 2, -R, R)];

function bieuThuc(c: PhanSo[]): string {
  const [a, b] = c as [PhanSo, PhanSo];
  const am2 = b.t < 0n;
  return `${toText(a)}·u ${am2 ? '−' : '+'} ${toText(am2 ? am(b) : b)}·v`;
}

/**
 * Tổ hợp tuyến tính a·u + b·v trong mặt phẳng: chỉnh a, b để với tới w.
 * u, v không cùng phương thì với tới mọi điểm (span là cả mặt phẳng); cùng phương thì chỉ một đường thẳng.
 */
export default function ToHopTuyenTinh({ u: u0 = [2, 1], v: v0 = [-1, 1.5], w: w0 = [3, 4] }: ToHopTuyenTinhProps) {
  const [u, setU] = useState<V2>(u0);
  const [v, setV] = useState<V2>(v0);
  const [w, setW] = useState<V2>(w0);
  const [a, setA] = useState(1);
  const [b, setB] = useState(1);
  const [hienLuoi, setHienLuoi] = useState(true);

  const U = u.map(tuThapPhan);
  const V = v.map(tuThapPhan);
  const hang = hangHe([U, V]);
  const bd = bieuDienTuyenTinh([U, V], w.map(tuThapPhan));
  const au: V2 = [a * u[0], a * u[1]];
  const kq: V2 = [au[0] + b * v[0], au[1] + b * v[1]];
  const trung = Math.abs(kq[0] - w[0]) < 1e-9 && Math.abs(kq[1] - w[1]) < 1e-9;

  const span =
    hang === 2
      ? 'u, v không cùng phương: span{u, v} là cả mặt phẳng ℝ², mọi w đều biểu diễn được.'
      : hang === 1
        ? 'u, v cùng phương: span{u, v} chỉ là một đường thẳng qua gốc.'
        : 'u = v = 0: span{u, v} = {0}.';
  const huong: V2 = u[0] !== 0 || u[1] !== 0 ? u : v;

  const diemLuoi: V2[] = [];
  if (hienLuoi && hang === 2)
    for (let i = -6; i <= 6; i++)
      for (let j = -6; j <= 6; j++) {
        const p: V2 = [i * u[0] + j * v[0], i * u[1] + j * v[1]];
        if (Math.abs(p[0]) <= R && Math.abs(p[1]) <= R) diemLuoi.push(p);
      }

  return (
    <Demo
      title="Tổ hợp tuyến tính a·u + b·v"
      controls={
        <>
          <Slider label="Hệ số a" value={a} min={-3} max={3} step={0.1} onChange={setA} />
          <Slider label="Hệ số b" value={b} min={-3} max={3} step={0.1} onChange={setB} />
          <button
            type="button"
            disabled={!bd.thuoc}
            onClick={() => {
              if (!bd.thuoc) return;
              setA(toNumber(bd.heSo[0]!));
              setB(toNumber(bd.heSo[1]!));
            }}
          >
            Đặt a, b để tới w
          </button>
          <Toggle label="Hiện các tổ hợp với hệ số nguyên" checked={hienLuoi} onChange={setHienLuoi} />
        </>
      }
      readout={
        <div>
          <p>
            a·u + b·v = {diem(kq)}
            {trung ? ' – trùng w.' : '.'}
          </p>
          <p>{span}</p>
          <p>
            {bd.thuoc
              ? bd.duyNhat
                ? `w = ${bieuThuc(bd.heSo)} (cách biểu diễn duy nhất).`
                : `w thuộc span{u, v} nhưng có vô số cách biểu diễn, ví dụ w = ${bieuThuc(bd.heSo)}.`
              : 'w không thuộc span{u, v}: không có a, b nào để a·u + b·v = w.'}
          </p>
        </div>
      }
      note="Kéo đầu các vectơ u, v và điểm đích w. Mũi tên mảnh: a·u rồi nối tiếp b·v; mũi tên đậm là tổng."
    >
      <Plot x={[-R, R]} y={[-R * 0.75, R * 0.75]} width={600} height={450} label="Tổ hợp tuyến tính của hai vectơ">
        {hang === 1 && (
          <Segment from={[-10 * huong[0], -10 * huong[1]]} to={[10 * huong[0], 10 * huong[1]]} tone="phu" width={3} dashed />
        )}
        {diemLuoi.map((p, i) => (
          <Point key={i} x={p[0]} y={p[1]} r={2.5} tone="nhat" />
        ))}
        <Arrow to={au} tone="chinh" width={1.5} />
        <Arrow from={au} to={kq} tone="nhan" width={1.5} />
        <Arrow to={kq} tone={trung ? 'tot' : 'phu'} width={3} />
        <Arrow to={u} tone="chinh" />
        <Arrow to={v} tone="nhan" />
        <Label x={u[0] + 0.2} y={u[1] - 0.35} text="u" tone="chinh" />
        <Label x={v[0] + 0.2} y={v[1] + 0.2} text="v" tone="nhan" />
        <Label x={w[0] + 0.25} y={w[1] + 0.2} text="w" tone="tot" />
        <DraggablePoint x={u[0]} y={u[1]} label="Đầu vectơ u" tone="chinh" step={0.5} constrain={luoi} onChange={(x, y) => setU([x, y])} />
        <DraggablePoint x={v[0]} y={v[1]} label="Đầu vectơ v" tone="nhan" step={0.5} constrain={luoi} onChange={(x, y) => setV([x, y])} />
        <DraggablePoint x={w[0]} y={w[1]} label="Điểm đích w" tone="tot" r={6} step={0.5} constrain={luoi} onChange={(x, y) => setW([x, y])} />
      </Plot>
    </Demo>
  );
}
