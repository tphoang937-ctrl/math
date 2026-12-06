import { useState } from 'preact/hooks';
import { Demo, Plot, FunctionGraph, Polygon, Segment, Label, Slider, Toggle } from '../core';
import { fmt } from '../../../lib/math/format';
import { normalPdf, laplace } from './lib/phan-phoi';
import './xac-suat.css';

const vungDuoi = (f: (x: number) => number, lo: number, hi: number, n = 120): [number, number][] => [
  [lo, 0],
  ...Array.from({ length: n + 1 }, (_, i): [number, number] => {
    const x = lo + ((hi - lo) * i) / n;
    return [x, f(x)];
  }),
  [hi, 0],
];

/**
 * N(μ, σ²): tô P(a < X < b) và cùng diện tích trên N(0, 1) sau khi chuẩn hoá z = (x − μ)/σ.
 * Xác suất đọc qua hàm Laplace φ(z) = Φ(z) − 0,5 như bảng tra trong giáo trình.
 */
export default function PhanPhoiChuan({ mu: mu0 = 100, sigma: s0 = 15, a: a0 = 85, b: b0 = 130 }: { mu?: number; sigma?: number; a?: number; b?: number }) {
  const [mu, setMu] = useState(mu0);
  const [sigma, setSigma] = useState(s0);
  const [a, setA] = useState(a0);
  const [b, setB] = useState(b0);
  const [dai, setDai] = useState(false);
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  const z1 = (lo - mu) / sigma;
  const z2 = (hi - mu) / sigma;
  const p = laplace(z2) - laplace(z1);
  // khung cố định theo giá trị ban đầu để thấy rõ khi kéo μ, σ
  const x0 = mu0 - 4.5 * s0 * 2;
  const x1 = mu0 + 4.5 * s0 * 2;
  const f = (x: number) => normalPdf(x, mu, sigma);
  const yMax = normalPdf(0, 0, Math.min(sigma, s0)) * 1.15;
  const zc = (z: number) => Math.max(-4.5, Math.min(4.5, z));

  return (
    <Demo
      title="Phân phối chuẩn và chuẩn hoá"
      controls={
        <>
          <Slider label="μ (kỳ vọng)" value={mu} min={mu0 - 3 * s0} max={mu0 + 3 * s0} step={s0 / 50} onChange={setMu} format={(v) => fmt(v, 2)} />
          <Slider label="σ (độ lệch chuẩn)" value={sigma} min={s0 / 5} max={s0 * 3} step={s0 / 100} onChange={setSigma} format={(v) => fmt(v, 2)} />
          <Slider label="a" value={a} min={x0} max={x1} step={s0 / 50} onChange={setA} format={(v) => fmt(v, 2)} />
          <Slider label="b" value={b} min={x0} max={x1} step={s0 / 50} onChange={setB} format={(v) => fmt(v, 2)} />
          <Toggle label="Hiện các dải μ ± σ, μ ± 2σ, μ ± 3σ" checked={dai} onChange={setDai} />
        </>
      }
      readout={
        <>
          <p>
            z₁ = {fmt(z1, 4)}; z₂ = {fmt(z2, 4)} (chuẩn hoá z = (x − μ)/σ)
          </p>
          <p>
            <strong>
              P({fmt(lo, 2)} &lt; X &lt; {fmt(hi, 2)}) = φ({fmt(z2, 2)}) − φ({fmt(z1, 2)}) = {fmt(laplace(z2), 4)} − ({fmt(laplace(z1), 4)}) = {fmt(p, 4)}
            </strong>
          </p>
          {dai && <p>Quy tắc 68–95–99,7: P(|X − μ| &lt; σ) ≈ 0,6827; P(|X − μ| &lt; 2σ) ≈ 0,9545; P(|X − μ| &lt; 3σ) ≈ 0,9973.</p>}
        </>
      }
      note="φ(z) = Φ(z) − 0,5 là hàm Laplace của bảng tra; φ là hàm lẻ: φ(−z) = −φ(z). Kéo μ: cả đường cong tịnh tiến, z đổi. Kéo σ: đường cong bè ra hoặc nhọn lên nhưng diện tích luôn bằng 1."
    >
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '8px' }}>
        <Plot x={[x0, x1]} y={[-yMax * 0.05, yMax]} width={360} height={260} label="Mật độ chuẩn N(μ, σ²) với miền được tô" xLabel="x">
          {dai &&
            [3, 2, 1].map((k) => <Polygon key={k} points={[[mu - k * sigma, 0], [mu + k * sigma, 0], [mu + k * sigma, yMax], [mu - k * sigma, yMax]]} tone="nhan" opacity={0.08} />)}
          <Polygon points={vungDuoi(f, Math.max(lo, x0), Math.min(hi, x1))} tone="tot" opacity={0.45} />
          <FunctionGraph f={f} />
          <Segment from={[mu, 0]} to={[mu, f(mu)]} tone="xau" dashed />
        </Plot>
        <Plot x={[-4.5, 4.5]} y={[-0.02, 0.46]} width={360} height={260} label="Cùng diện tích trên phân phối chuẩn tắc N(0, 1)" xLabel="z">
          <Polygon points={vungDuoi((z) => normalPdf(z), zc(z1), zc(z2))} tone="tot" opacity={0.45} />
          <FunctionGraph f={(z) => normalPdf(z)} />
          <Label x={-4.3} y={0.42} text="N(0; 1)" />
        </Plot>
      </div>
    </Demo>
  );
}
