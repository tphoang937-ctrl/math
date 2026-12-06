import { useState } from 'preact/hooks';
import { Demo, Plot, Polygon, FunctionGraph, Slider, Select } from '../core';
import { fmt } from '../../../lib/math/format';
import { binomialPmf, normalPdf } from '../xac-suat/lib/phan-phoi';
import { nhiThucChinhXac, zTiLe, type Phia } from './lib/kiem-dinh';
import { phanVi } from './lib/bang-tra';
import './thong-ke.css';

/**
 * Kiểm định tỉ lệ: cột xác suất nhị thức B(n; p₀) khi H₀ đúng, tô đuôi tính từ số quan sát k
 * (p-value chính xác như Exact Sig. của Binomial Test) và so với xấp xỉ chuẩn.
 */
export default function NhiThucDuoi({ n: n0 = 400, p0: p00 = 0.7, k: k0 = 260, phia: phia0 = 'trai' }: { n?: number; p0?: number; k?: number; phia?: Phia }) {
  const [n, setN] = useState(n0);
  const [p0, setP0] = useState(p00);
  const [k, setK] = useState(k0);
  const [phia, setPhia] = useState<Phia>(phia0);
  const kk = Math.min(k, n);
  const m = n * p0;
  const sd = Math.sqrt(n * p0 * (1 - p0));
  const a = Math.max(0, Math.floor(m - 4.5 * sd));
  const b = Math.min(n, Math.ceil(m + 4.5 * sd));
  const lo = Math.min(a, kk - 2);
  const hi = Math.max(b, kk + 2);
  const p = nhiThucChinhXac(kk, n, p0, phia);
  const z = zTiLe({ k: kk, n, p0 });
  const pz = phia === 'trai' ? z.pTrai : phia === 'phai' ? z.pPhai : z.p2;
  const doiXung = Math.abs(kk - m);
  const trongDuoi = (x: number) => (phia === 'trai' ? x <= kk : phia === 'phai' ? x >= kk : Math.abs(x - m) >= doiXung - 1e-9);
  const yMax = binomialPmf(Math.round(m), n, p0) * 1.15;
  const pTxt = phia === 'trai' ? `P(X ≤ ${kk})` : phia === 'phai' ? `P(X ≥ ${kk})` : `2·min{P(X ≤ ${kk}), P(X ≥ ${kk})}`;
  const dk = n * p0 >= 5 && n * (1 - p0) >= 5;
  return (
    <Demo
      title="Kiểm định tỉ lệ: p-value chính xác theo phân phối nhị thức"
      controls={
        <>
          <Slider label="Cỡ mẫu n" value={n} min={5} max={600} step={1} onChange={(v) => setN(Math.round(v))} />
          <Slider label="Tỉ lệ kiểm định p₀" value={p0} min={0.02} max={0.98} step={0.01} onChange={setP0} format={(v) => fmt(v, 2)} />
          <Slider label="Số quan sát có tính chất k" value={kk} min={0} max={n} step={1} onChange={(v) => setK(Math.round(v))} />
          <Select label="Đối thuyết H₁" value={phia} options={[{ value: 'trai', label: 'p < p₀' }, { value: 'phai', label: 'p > p₀' }, { value: 'hai', label: 'p ≠ p₀' }]} onChange={setPhia} />
        </>
      }
      readout={
        <>
          <p class="tk-so">
            p̂ = {kk}/{n} = {fmt(kk / n, 4)}; khi H₀: p = {fmt(p0, 2)} đúng, X ~ B({n}; {fmt(p0, 2)}), E(X) = {fmt(m, 2)}.
          </p>
          <p>
            <strong>
              Chính xác: {pTxt} = {fmt(p, 4)}
            </strong>
          </p>
          <p class="tk-so">
            Xấp xỉ chuẩn: z = {fmt(z.z, 3)} (bằng (p̂ − p₀)/√(p₀(1 − p₀)/n)), p-value ≈ {fmt(pz, 4)}
            {dk ? '' : ' (không dùng được: cần np₀ ≥ 5 và n(1 − p₀) ≥ 5)'}
          </p>
        </>
      }
      note={`Mỗi cột là P(X = x). Cột đỏ thuộc đuôi được cộng vào p-value. Đường cong là mật độ chuẩn N(np₀; np₀(1 − p₀)) dùng cho xấp xỉ. Với z_{0,05} = ${fmt(phanVi('z', 0.95), 3)}: n nhỏ hoặc p₀ gần 0, 1 thì xấp xỉ kém.`}
    >
      <Plot x={[lo - 0.5, hi + 0.5]} y={[0, yMax]} width={560} height={230} label="Phân phối nhị thức khi H₀ đúng" xLabel="x" yLabel="">
        {Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).map((x) => {
          const h = binomialPmf(x, n, p0);
          if (h < yMax * 0.002 && !trongDuoi(x)) return null;
          const w = Math.min(0.45, 0.45 * Math.max(1, (hi - lo) / 120));
          return <Polygon key={x} points={[[x - w, 0], [x + w, 0], [x + w, h], [x - w, h]]} tone={trongDuoi(x) ? 'xau' : 'chinh'} opacity={trongDuoi(x) ? 0.8 : 0.45} />;
        })}
        <FunctionGraph f={(x) => normalPdf(x, m, sd)} tone="nhan" />
      </Plot>
    </Demo>
  );
}
