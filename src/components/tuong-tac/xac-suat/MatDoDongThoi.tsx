import { useMemo, useState } from 'preact/hooks';
import { Demo, Plot, Polygon, FunctionGraph, Segment, Select, Slider, Tex } from '../core';
import { fmt } from '../../../lib/math/format';
import { MAT_DO_2, xacSuatMien, hiepPhuongSaiLienTuc, type SuKien2 } from './lib/dong-thoi';
import './xac-suat.css';

type Mau = keyof typeof MAT_DO_2;
type Loai = SuKien2['loai'];

const O = 20; // số ô mỗi chiều của bản đồ nhiệt

/** Miền của biến cố, cắt trong hình vuông [0; 1]². */
function mien(e: SuKien2): [number, number][] {
  if (e.loai === 'goc') return [[0, 0], [e.a, 0], [e.a, e.b], [0, e.b]];
  const t = e.t;
  if (t <= 1) return [[0, 0], [t, 0], [0, t]];
  return [[0, 0], [1, 0], [1, t - 1], [t - 1, 1], [0, 1]];
}

/**
 * Mật độ đồng thời f(x, y) trên [0; 1]² dạng bản đồ nhiệt; tô miền của một biến cố và tính xác suất bằng
 * tích phân kép. Hai đồ thị nhỏ là mật độ biên f_X, f_Y (tích phân f theo biến còn lại).
 */
export default function MatDoDongThoi({
  mau = 'tong',
  su_kien = 'goc',
  a: a0 = 0.5,
  b: b0 = 0.5,
  t: t0 = 1,
}: {
  mau?: Mau;
  su_kien?: Loai;
  a?: number;
  b?: number;
  t?: number;
}) {
  const [m, setM] = useState<Mau>(mau);
  const [loai, setLoai] = useState<Loai>(su_kien);
  const [a, setA] = useState(a0);
  const [b, setB] = useState(b0);
  const [t, setT] = useState(t0);
  const d = MAT_DO_2[m];
  const e: SuKien2 = loai === 'goc' ? { loai, a, b } : { loai, t };
  const p = xacSuatMien(d, e);
  const cov = useMemo(() => hiepPhuongSaiLienTuc(d, 200), [m]);
  const fMax = m === 'tich' ? 4 : 2;
  const o = useMemo(() => {
    const out: { x: number; y: number; v: number }[] = [];
    for (let i = 0; i < O; i++) for (let j = 0; j < O; j++) out.push({ x: i / O, y: j / O, v: d.f((i + 0.5) / O, (j + 0.5) / O) });
    return out;
  }, [m]);
  const bieuThuc = loai === 'goc' ? `P(X ≤ ${fmt(a, 2)}; Y ≤ ${fmt(b, 2)})` : `P(X + Y ≤ ${fmt(t, 2)})`;

  return (
    <Demo
      title="Mật độ đồng thời, xác suất của miền và mật độ biên"
      controls={
        <>
          <Select
            label="Mật độ đồng thời"
            value={m}
            options={(Object.keys(MAT_DO_2) as Mau[]).map((k) => ({ value: k, label: MAT_DO_2[k].ten }))}
            onChange={setM}
          />
          <Select
            label="Biến cố"
            value={loai}
            options={[
              { value: 'goc', label: 'X ≤ a và Y ≤ b' },
              { value: 'tong', label: 'X + Y ≤ t' },
            ]}
            onChange={setLoai}
          />
          {loai === 'goc' ? (
            <>
              <Slider label="a" value={a} min={0} max={1} step={0.01} onChange={setA} format={(v) => fmt(v, 2)} />
              <Slider label="b" value={b} min={0} max={1} step={0.01} onChange={setB} format={(v) => fmt(v, 2)} />
            </>
          ) : (
            <Slider label="t" value={t} min={0} max={2} step={0.01} onChange={setT} format={(v) => fmt(v, 2)} />
          )}
        </>
      }
      readout={
        <>
          <p>
            <Tex tex={d.tex} />
          </p>
          <p>
            <strong>
              {bieuThuc} = {fmt(p, 4)}
            </strong>{' '}
            (tích phân kép của f trên miền được tô)
          </p>
          <p>
            Mật độ biên: <Tex tex={`${d.fxTex},\\quad ${d.fyTex}`} /> trên [0; 1].{' '}
            {d.docLap ? (
              <span class="xs-tot">X và Y độc lập: f(x, y) = f_X(x)·f_Y(y) tại mọi điểm.</span>
            ) : (
              <span class="xs-canh-bao">X và Y không độc lập: f(x, y) ≠ f_X(x)·f_Y(y).</span>
            )}{' '}
            cov(X, Y) = {fmt(Math.abs(cov) < 5e-5 ? 0 : cov, 4)}
          </p>
        </>
      }
      note="Màu càng đậm mật độ càng lớn; ngoài vùng có màu mật độ bằng 0. Xác suất của một miền là thể tích dưới mặt z = f(x, y) trên miền đó, không phải diện tích miền. Mật độ biên f_X(x) là tích phân của f dọc theo đường thẳng đứng qua x."
    >
      <div class="xs-dd">
        <Plot x={[-0.05, 1.05]} y={[-0.05, 1.05]} width={340} height={340} label={`Bản đồ nhiệt của mật độ đồng thời, miền ${bieuThuc}`} xLabel="x" yLabel="y">
          {o.map((c) =>
            c.v > 0 ? (
              <Polygon key={`${c.x}-${c.y}`} tone="chinh" opacity={(0.7 * c.v) / fMax + 0.05} points={[[c.x, c.y], [c.x + 1 / O, c.y], [c.x + 1 / O, c.y + 1 / O], [c.x, c.y + 1 / O]]} />
            ) : null,
          )}
          <Polygon points={mien(e)} tone="xau" opacity={0.3} />
          {loai === 'goc' ? (
            <>
              <Segment from={[a, 0]} to={[a, Math.min(b, 1)]} tone="xau" />
              <Segment from={[0, b]} to={[Math.min(a, 1), b]} tone="xau" />
            </>
          ) : (
            <Segment from={[Math.max(0, t - 1), Math.min(1, t)]} to={[Math.min(1, t), Math.max(0, t - 1)]} tone="xau" />
          )}
        </Plot>
        <div class="xs-dd-bien">
          <Plot x={[-0.05, 1.05]} y={[-0.1, 2.3]} width={300} height={150} label={`Mật độ biên của X: ${d.fxTex}`} xLabel="x" yLabel="f_X">
            <FunctionGraph f={d.fx} domain={[0, 1]} />
          </Plot>
          <Plot x={[-0.05, 1.05]} y={[-0.1, 2.3]} width={300} height={150} label={`Mật độ biên của Y: ${d.fyTex}`} xLabel="y" yLabel="f_Y">
            <FunctionGraph f={d.fy} domain={[0, 1]} tone="phu" />
          </Plot>
        </div>
      </div>
    </Demo>
  );
}
