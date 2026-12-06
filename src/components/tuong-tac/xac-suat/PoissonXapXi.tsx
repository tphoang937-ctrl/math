import { useMemo, useState } from 'preact/hooks';
import { Demo, Plot, Point, Slider } from '../core';
import { fmt } from '../../../lib/math/format';
import { binomialPmf, poissonPmf } from './lib/phan-phoi';
import { khoangCachBienPhan } from './lib/roi-rac';
import Cot from './Cot';
import './xac-suat.css';

/**
 * Luật biến cố hiếm: B(n, λ/n) → Poisson(λ) khi n → ∞ với λ = np giữ cố định.
 * Cột: nhị thức; chấm: Poisson. Khoảng cách biến phân đo độ lệch lớn nhất có thể giữa hai phân phối.
 */
export default function PoissonXapXi({ lambda = 3, n: n0 = 10 }: { lambda?: number; n?: number }) {
  const [lam, setLam] = useState(lambda);
  const [n, setN] = useState(n0);
  const nn = Math.max(Math.ceil(lam), Math.round(n));
  const p = lam / nn;
  const kMax = Math.ceil(lam + 5 * Math.sqrt(lam) + 4);
  const { b, q, tv } = useMemo(() => {
    const ks = Array.from({ length: Math.max(kMax, Math.min(nn, 400)) + 1 }, (_, k) => k);
    const b = ks.map((k) => (k <= nn ? binomialPmf(k, nn, p) : 0));
    const q = ks.map((k) => poissonPmf(k, lam));
    return { b, q, tv: khoangCachBienPhan(b, q) };
  }, [lam, nn, p, kMax]);
  const ks = Array.from({ length: kMax + 1 }, (_, k) => k);
  const yMax = Math.max(...b.slice(0, kMax + 1), ...q.slice(0, kMax + 1)) * 1.2;

  return (
    <Demo
      title="Nhị thức với n lớn, p nhỏ ≈ Poisson"
      controls={
        <>
          <Slider label="λ = np" value={lam} min={0.5} max={12} step={0.1} onChange={setLam} format={(v) => fmt(v, 1)} />
          <Slider label="n (số phép thử)" value={nn} min={Math.max(2, Math.ceil(lam))} max={2000} log onChange={(v) => setN(Math.round(v))} format={(v) => String(Math.round(v))} />
        </>
      }
      readout={
        <>
          <p>
            n = {nn}, p = λ/n = {fmt(p, 4)}. Khoảng cách biến phân ½ Σ |P(B = k) − P(Poisson = k)| ≈ <strong>{fmt(tv, 4)}</strong>
          </p>
          <table class="tt-table xs-bang">
            <tbody>
              <tr>
                <th>k</th>
                {ks.slice(0, 8).map((k) => (
                  <td key={k}>{k}</td>
                ))}
              </tr>
              <tr>
                <th>B(n, p)</th>
                {ks.slice(0, 8).map((k) => (
                  <td key={k}>{fmt(b[k], 4)}</td>
                ))}
              </tr>
              <tr>
                <th>Poisson(λ)</th>
                {ks.slice(0, 8).map((k) => (
                  <td key={k}>{fmt(q[k], 4)}</td>
                ))}
              </tr>
            </tbody>
          </table>
        </>
      }
      note="Giữ λ cố định rồi tăng n: các cột nhị thức (xám) khít dần vào các chấm Poisson (đỏ), khoảng cách giảm gần như tỉ lệ với 1/n."
    >
      <Plot x={[-0.8, kMax + 0.8]} y={[-yMax * 0.06, yMax]} height={280} label={`So sánh B(${nn}; ${fmt(p, 4)}) với Poisson(${fmt(lam, 1)})`} xLabel="k" yLabel="P">
        <Cot x={ks} p={b.slice(0, kMax + 1)} />
        {ks.map((k) => (
          <Point key={k} x={k} y={q[k]} r={4} tone="xau" />
        ))}
      </Plot>
    </Demo>
  );
}
