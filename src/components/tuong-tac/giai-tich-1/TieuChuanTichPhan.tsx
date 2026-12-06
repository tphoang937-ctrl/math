import { useState } from 'preact/hooks';
import { Plot, FunctionGraph, Polygon, Slider, Toggle, Demo } from '../core';
import { fmt } from '../../../lib/math/format';
import { canTichPhan } from './lib/chuoi';

/** Kẹp tổng riêng của Σ 1/nᵖ giữa hai tích phân của f(x) = 1/xᵖ bằng các hình chữ nhật. */
export default function TieuChuanTichPhan({ p: p0 = 2 }: { p?: number }) {
  const [p, setP] = useState(p0);
  const [N, setN] = useState(10);
  const [trai, setTrai] = useState(false);
  const r = canTichPhan(p, N);
  const f = (x: number) => x ** -p;
  const xMax = Math.min(N, 20) + 1.5;
  // trai = false: hình chữ nhật [n; n + 1] cao f(n) nằm trên đồ thị → S_N ≥ ∫₁^{N+1} f.
  // trai = true: hình chữ nhật [n − 1; n] cao f(n), n ≥ 2, nằm dưới đồ thị → S_N − 1 ≤ ∫₁^N f.
  const hcn = Array.from({ length: N }, (_, k) => k + 1)
    .filter((n) => !trai || n >= 2)
    .map((n) => {
      const a = trai ? n - 1 : n;
      const h = f(n);
      return { n, pts: [[a, 0], [a + 1, 0], [a + 1, h], [a, h]] as [number, number][] };
    });
  return (
    <Demo
      title="Tiêu chuẩn tích phân: tổng riêng và diện tích dưới 1/xᵖ"
      controls={
        <>
          <Slider label="Số mũ p" value={p} min={0.5} max={3} step={0.05} onChange={setP} format={(v) => fmt(v, 2)} />
          <Slider label="Số số hạng N" value={N} min={1} max={50} step={1} onChange={setN} format={(v) => fmt(v, 0)} />
          <Toggle label="Dịch các hình chữ nhật sang trái (cận trên)" checked={trai} onChange={setTrai} />
        </>
      }
      readout={
        <>
          <p>∫ từ 1 tới N + 1 ≈ {fmt(r.duoi, 4)}</p>
          <p>S_N ≈ {fmt(r.tong, 4)}</p>
          <p>1 + ∫ từ 1 tới N ≈ {fmt(r.tren, 4)}</p>
          <p>{p > 1 ? `p > 1: chuỗi hội tụ, tổng không vượt 1 + 1/(p − 1) = ${fmt(1 + 1 / (p - 1), 4)}` : 'p ≤ 1: chuỗi phân kỳ (tích phân từ 1 tới N + 1 tăng không bị chặn)'}</p>
        </>
      }
      note={
        trai
          ? 'Mỗi hình chữ nhật [n − 1; n] cao 1/nᵖ nằm dưới đồ thị, nên a₂ + … + a_N ≤ ∫ từ 1 tới N: tích phân hữu hạn thì tổng riêng bị chặn.'
          : 'Mỗi hình chữ nhật [n; n + 1] cao 1/nᵖ phủ lên đồ thị, nên S_N ≥ ∫ từ 1 tới N + 1: tích phân tiến ra vô cùng thì chuỗi cũng vậy.'
      }
    >
      <Plot x={[0, xMax]} y={[0, 1.15]} height={260} xLabel="x" label="Đồ thị 1/xᵖ và các hình chữ nhật có diện tích bằng số hạng của chuỗi">
        {hcn.filter((h) => h.pts[0]![0] < xMax).map((h) => (
          <Polygon key={h.n} points={h.pts} tone={trai ? 'tot' : 'phu'} opacity={0.35} />
        ))}
        <FunctionGraph f={f} domain={[0.85, xMax]} />
      </Plot>
    </Demo>
  );
}
