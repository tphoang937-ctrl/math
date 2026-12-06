import { useMemo, useState } from 'preact/hooks';
import { Demo, Plot, FunctionGraph, Polygon, Point, Segment, Select, Slider } from '../core';
import { fmt } from '../../../lib/math/format';
import { poissonProcess } from './lib/lien-tuc';
import Cot from './Cot';
import './xac-suat.css';

type CheDo = 'khong-nho' | 'dong-poisson';

const T = 10;

/**
 * Hai góc nhìn về phân phối mũ:
 *  - tính không nhớ: phần đuôi sau s, chia cho P(X > s) và dời về 0, trùng với mật độ ban đầu;
 *  - dòng Poisson: các biến cố xảy ra ngẫu nhiên với cường độ λ; khoảng cách giữa hai biến cố liên tiếp ~ Exp(λ).
 */
export default function MuPoisson({
  che_do = 'khong-nho',
  lambda = 0.5,
  s: s0 = 2,
  t: t0 = 1,
  hat_giong = 1,
}: {
  che_do?: CheDo;
  lambda?: number;
  s?: number;
  t?: number;
  hat_giong?: number;
}) {
  const [cd, setCd] = useState<CheDo>(che_do);
  const [lam, setLam] = useState(lambda);
  const [s, setS] = useState(s0);
  const [t, setT] = useState(t0);
  const [seed, setSeed] = useState(hat_giong);
  const f = useMemo(() => (x: number) => (x >= 0 ? lam * Math.exp(-lam * x) : 0), [lam]);
  const duoi = (x: number) => Math.exp(-lam * Math.max(0, x));

  const chon = (
    <Select
      label="Chế độ"
      value={cd}
      options={[
        { value: 'khong-nho', label: 'Tính không nhớ' },
        { value: 'dong-poisson', label: 'Dòng Poisson và thời gian chờ' },
      ]}
      onChange={(v) => setCd(v)}
    />
  );
  const lamSlider = <Slider label="λ (cường độ, số biến cố trung bình mỗi đơn vị thời gian)" value={lam} min={0.1} max={3} step={0.05} onChange={setLam} format={(v) => fmt(v, 2)} />;

  if (cd === 'khong-nho') {
    const xMax = Math.max(s + t + 2, 6 / lam);
    const n = 100;
    const vung: [number, number][] = [[s, 0], ...Array.from({ length: n + 1 }, (_, i): [number, number] => {
      const x = s + ((xMax - s) * i) / n;
      return [x, f(x)];
    }), [xMax, 0]];
    return (
      <Demo
        title="Phân phối mũ không nhớ"
        controls={
          <>
            {chon}
            {lamSlider}
            <Slider label="s (đã chờ / đã dùng)" value={s} min={0} max={10} step={0.1} onChange={setS} format={(v) => fmt(v, 1)} />
            <Slider label="t (chờ thêm)" value={t} min={0.1} max={10} step={0.1} onChange={setT} format={(v) => fmt(v, 1)} />
          </>
        }
        readout={
          <>
            <p>
              P(X &gt; {fmt(s + t, 1)} | X &gt; {fmt(s, 1)}) = e<sup>−λ·{fmt(s + t, 1)}</sup> / e<sup>−λ·{fmt(s, 1)}</sup> = <strong>{fmt(duoi(t), 4)}</strong>
            </p>
            <p>
              P(X &gt; {fmt(t, 1)}) = e<sup>−λ·{fmt(t, 1)}</sup> = <strong>{fmt(duoi(t), 4)}</strong>. E(X) = 1/λ = {fmt(1 / lam, 4)}; D(X) = 1/λ² = {fmt(1 / (lam * lam), 4)}.
            </p>
          </>
        }
        note="Miền xanh: phần đuôi X > s. Đường đỏ đứt: phần đuôi đó chia cho P(X > s) rồi dời về gốc; nó trùng khít đường mật độ ban đầu, nghĩa là thời gian chờ còn lại không phụ thuộc đã chờ bao lâu."
      >
        <Plot x={[-0.3, xMax]} y={[-lam * 0.06, lam * 1.15]} height={280} label="Mật độ mũ, phần đuôi sau s và phần đuôi dời về gốc" xLabel="x" yLabel="f(x)">
          <Polygon points={vung} tone="tot" opacity={0.35} />
          <FunctionGraph f={f} domain={[0, xMax]} />
          <FunctionGraph f={(x) => f(x + s) / duoi(s)} domain={[0, xMax - s]} tone="xau" dashed />
          <Segment from={[s, 0]} to={[s, lam * 1.1]} tone="nhat" dashed />
          <Segment from={[s + t, 0]} to={[s + t, f(s + t)]} tone="xau" />
        </Plot>
      </Demo>
    );
  }

  const ts = poissonProcess(seed, lam, T);
  const gaps = ts.map((v, i) => v - (i === 0 ? 0 : ts[i - 1]));
  const tb = gaps.length ? gaps.reduce((u, v) => u + v, 0) / gaps.length : NaN;
  const w = 0.5;
  const soO = Math.ceil(Math.max(4 / lam, ...gaps, 1) / w);
  const dem = Array.from({ length: soO }, () => 0);
  gaps.forEach((g) => (dem[Math.min(soO - 1, Math.floor(g / w))] += 1));
  const matDoMau = dem.map((c) => (gaps.length ? c / (gaps.length * w) : 0));
  const yMax = Math.max(lam, ...matDoMau) * 1.15;
  return (
    <Demo
      title="Dòng Poisson: biến cố đến ngẫu nhiên"
      controls={
        <>
          {chon}
          {lamSlider}
          <div class="xs-hang">
            <button type="button" onClick={() => setSeed(seed + 1)}>
              Lượt mô phỏng khác
            </button>
          </div>
        </>
      }
      readout={
        <>
          <p>
            Trong [0; {T}]: <strong>{ts.length} biến cố</strong> (kỳ vọng λ·{T} = {fmt(lam * T, 2)}; số biến cố ~ Poisson(λ·{T})).
          </p>
          <p>
            Khoảng cách trung bình giữa hai biến cố ≈ {fmt(tb, 3)}; lý thuyết 1/λ = {fmt(1 / lam, 3)}. Lượt mô phỏng số {seed}.
          </p>
        </>
      }
      note="Trên: thời điểm các biến cố (mô phỏng có hạt giống, bấm để xem lượt khác). Dưới: tần suất các khoảng cách (cột) so với mật độ mũ λe^(−λx) (đường cong). Tăng λ: biến cố dày hơn, khoảng chờ ngắn hơn."
    >
      <Plot x={[0, T]} y={[-1, 1]} height={90} grid={false} label="Thời điểm xảy ra biến cố trên trục thời gian" xLabel="thời gian">
        <Segment from={[0, 0]} to={[T, 0]} tone="nhat" />
        {ts.map((v, i) => (
          <Point key={i} x={v} y={0} r={4} tone="xau" />
        ))}
      </Plot>
      <Plot x={[0, soO * w]} y={[-yMax * 0.05, yMax]} height={220} label="Tần suất khoảng cách giữa hai biến cố so với mật độ mũ" xLabel="khoảng cách" yLabel="mật độ">
        <Cot x={dem.map((_, i) => (i + 0.5) * w)} p={matDoMau} rong={w * 0.95} />
        <FunctionGraph f={f} domain={[0, soO * w]} tone="xau" />
      </Plot>
    </Demo>
  );
}
