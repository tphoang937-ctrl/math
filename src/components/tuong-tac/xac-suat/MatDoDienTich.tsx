import { useState } from 'preact/hooks';
import { Demo, Plot, FunctionGraph, Polygon, Point, Segment, Select, Slider } from '../core';
import { fmt } from '../../../lib/math/format';
import { MAT_DO, phanVi } from './lib/lien-tuc';
import './xac-suat.css';

type Mau = keyof typeof MAT_DO;

/** Khoảng vẽ hợp lý cho mỗi mật độ (mật độ mũ, chuẩn có đuôi dài: chỉ vẽ phần chứa gần hết xác suất). */
const KHUNG: Record<Mau, [number, number]> = {
  'tam-giac': [-0.3, 2.3],
  'tuyen-tinh': [-0.2, 1.2],
  parabol: [-0.2, 1.2],
  mu: [-0.3, 6],
  chuan: [-4, 4],
};

/**
 * Xác suất là diện tích: tô miền dưới f trên (a; b) và đặt cạnh đồ thị F, trên đó cùng xác suất
 * hiện thành độ chênh F(b) − F(a).
 */
export default function MatDoDienTich({ mau = 'tam-giac', a: a0 = 0.5, b: b0 = 1.5 }: { mau?: Mau; a?: number; b?: number }) {
  const [m, setM] = useState<Mau>(mau);
  const [a, setA] = useState(a0);
  const [b, setB] = useState(b0);
  const d = MAT_DO[m];
  const [x0, x1] = KHUNG[m];
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  const Fa = d.F(lo);
  const Fb = d.F(hi);
  const trungVi = phanVi(d.F, 0.5, d.lo, d.hi);
  const yMax = Math.max(...Array.from({ length: 201 }, (_, i) => d.f(x0 + ((x1 - x0) * i) / 200))) * 1.15;
  const n = 120;
  const vung: [number, number][] = [[lo, 0], ...Array.from({ length: n + 1 }, (_, i): [number, number] => {
    const x = lo + ((hi - lo) * i) / n;
    return [x, d.f(x)];
  }), [hi, 0]];
  const doiMau = (v: Mau) => {
    setM(v);
    const [u0, u1] = KHUNG[v];
    setA(u0 + (u1 - u0) * 0.3);
    setB(u0 + (u1 - u0) * 0.6);
  };

  return (
    <Demo
      title="Xác suất là diện tích dưới đường mật độ"
      controls={
        <>
          <Select
            label="Mật độ"
            value={m}
            options={(Object.keys(MAT_DO) as Mau[]).map((k) => ({ value: k, label: `${MAT_DO[k].ten}: ${MAT_DO[k].cong_thuc}` }))}
            onChange={doiMau}
          />
          <Slider label="a" value={a} min={x0} max={x1} step={0.01} onChange={setA} format={(v) => fmt(v, 2)} />
          <Slider label="b" value={b} min={x0} max={x1} step={0.01} onChange={setB} format={(v) => fmt(v, 2)} />
        </>
      }
      readout={
        <>
          <p>
            <strong>
              P({fmt(lo, 2)} &lt; X &lt; {fmt(hi, 2)}) = {fmt(Fb - Fa, 4)}
            </strong>{' '}
            = F({fmt(hi, 2)}) − F({fmt(lo, 2)}) = {fmt(Fb, 4)} − {fmt(Fa, 4)}
          </p>
          <p>
            E(X) = {fmt(d.kyVong, 4)}; D(X) = {fmt(d.phuongSai, 4)}; trung vị ≈ {fmt(trungVi, 4)}
          </p>
        </>
      }
      note="Bên trái: diện tích tô màu dưới f. Bên phải: cùng con số đó là độ chênh giữa hai chấm trên đồ thị F. Đặt a = b: diện tích bằng 0, tức P(X = a) = 0 với biến liên tục."
    >
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '8px' }}>
        <Plot x={[x0, x1]} y={[-yMax * 0.05, yMax]} width={360} height={260} label="Đồ thị hàm mật độ với miền được tô" xLabel="x" yLabel="f(x)">
          <Polygon points={vung} tone="tot" opacity={0.4} />
          <FunctionGraph f={d.f} />
          <Segment from={[d.kyVong, 0]} to={[d.kyVong, yMax * 0.9]} tone="xau" dashed />
        </Plot>
        <Plot x={[x0, x1]} y={[-0.05, 1.1]} width={360} height={260} label="Đồ thị hàm phân phối" xLabel="x" yLabel="F(x)">
          <FunctionGraph f={d.F} />
          <Segment from={[hi, Fa]} to={[hi, Fb]} tone="tot" width={5} />
          <Segment from={[lo, Fa]} to={[hi, Fa]} tone="nhat" dashed />
          <Point x={lo} y={Fa} r={5} />
          <Point x={hi} y={Fb} r={5} tone="xau" />
        </Plot>
      </div>
    </Demo>
  );
}
