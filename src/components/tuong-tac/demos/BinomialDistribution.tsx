import { useMemo, useState } from 'preact/hooks';
import { Plot, Polygon, FunctionGraph, Segment, Slider, Toggle, Demo, Label } from '../core';
import { fmt } from '../../../lib/math/format';
import { binomialPmf, binomialRange, normalPdf } from '../../../lib/math/probability';

/** Biểu đồ P(X = k) của X ~ B(n, p); tô miền P(a ≤ X ≤ b); so với xấp xỉ chuẩn. */
export default function BinomialDistribution({ n: n0 = 10, p: p0 = 0.3 }: { n?: number; p?: number }) {
  const [n, setN] = useState(n0);
  const [p, setP] = useState(p0);
  const [lo, setLo] = useState(2);
  const [hi, setHi] = useState(4);
  const [normal, setNormal] = useState(false);
  const pmf = useMemo(() => Array.from({ length: n + 1 }, (_, k) => binomialPmf(n, p, k)), [n, p]);
  const a = Math.min(lo, hi, n);
  const b = Math.min(Math.max(lo, hi), n);
  const prob = binomialRange(n, p, a, b);
  const mu = n * p;
  const sigma = Math.sqrt(n * p * (1 - p));
  const yMax = Math.max(...pmf) * 1.2 || 1;

  return (
    <Demo
      title="Phân phối nhị thức B(n, p)"
      controls={
        <>
          <Slider label="n (số phép thử)" value={n} min={1} max={60} step={1} onChange={(v) => setN(Math.round(v))} format={(v) => String(Math.round(v))} />
          <Slider label="p (xác suất thành công)" value={p} min={0} max={1} step={0.01} onChange={setP} />
          <Slider label="a" value={lo} min={0} max={n} step={1} onChange={(v) => setLo(Math.round(v))} format={(v) => String(Math.round(v))} />
          <Slider label="b" value={hi} min={0} max={n} step={1} onChange={(v) => setHi(Math.round(v))} format={(v) => String(Math.round(v))} />
          <Toggle label="So với phân phối chuẩn N(np, np(1 − p))" checked={normal} onChange={setNormal} />
        </>
      }
      readout={
        <table class="tt-table">
          <tbody>
            <tr>
              <th>
                P({a} ≤ X ≤ {b})
              </th>
              <td>{fmt(prob, 5)}</td>
            </tr>
            <tr>
              <th>E(X) = np</th>
              <td>{fmt(mu, 4)}</td>
            </tr>
            <tr>
              <th>D(X) = np(1 − p)</th>
              <td>
                {fmt(sigma * sigma, 4)} (độ lệch chuẩn {fmt(sigma, 4)})
              </td>
            </tr>
          </tbody>
        </table>
      }
      note="Mỗi cột là P(X = k) = C(n,k)·pᵏ·(1 − p)ⁿ⁻ᵏ. Đường đứt là kỳ vọng np."
    >
      <Plot x={[-0.8, n + 0.8]} y={[-yMax * 0.08, yMax]} label={`Phân phối nhị thức với n = ${n}, p = ${fmt(p)}`} xLabel="k" yLabel="P">
        {pmf.map((q, k) => (
          <Polygon
            key={k}
            tone={k >= a && k <= b ? 'tot' : 'phu'}
            opacity={0.6}
            points={[
              [k - 0.4, 0],
              [k - 0.4, q],
              [k + 0.4, q],
              [k + 0.4, 0],
            ]}
          />
        ))}
        {normal && sigma > 0 && <FunctionGraph f={(x) => normalPdf(x, mu, sigma)} tone="nhan" />}
        <Segment from={[mu, 0]} to={[mu, yMax]} tone="xau" dashed />
        <Label x={mu} y={yMax * 0.93} text=" np" tone="xau" />
      </Plot>
    </Demo>
  );
}
