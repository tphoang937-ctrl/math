import { useState } from 'preact/hooks';
import { Demo, Plot, Point, Segment, Select, Slider } from '../core';
import { fmt } from '../../../lib/math/format';
import { binomialPmf, geometricPmf, hypergeomPmf } from './lib/phan-phoi';
import { khoangCachBienPhan } from './lib/roi-rac';
import Cot from './Cot';
import './xac-suat.css';

type CheDo = 'sieu-boi' | 'hinh-hoc';

const nguyen = (v: number) => String(Math.round(v));

/**
 * Hai chế độ:
 *  - siêu bội H(N, K, n) (lấy không hoàn lại) so với nhị thức B(n, K/N) (có hoàn lại);
 *  - hình học G(p): tính không nhớ, phần đuôi sau m "thu nhỏ" lại đúng thành phân phối ban đầu.
 */
export default function SieuBoiHinhHoc({
  che_do = 'sieu-boi',
  N: N0 = 50,
  K: K0 = 20,
  n: n0 = 10,
  p: p0 = 0.2,
  m: m0 = 3,
  k: k0 = 2,
}: {
  che_do?: CheDo;
  N?: number;
  K?: number;
  n?: number;
  p?: number;
  m?: number;
  k?: number;
}) {
  const [cd, setCd] = useState<CheDo>(che_do);
  const [N, setN] = useState(N0);
  const [K, setK] = useState(K0);
  const [n, setn] = useState(n0);
  const [p, setP] = useState(p0);
  const [m, setM] = useState(m0);
  const [k, setK2] = useState(k0);

  const chon = <Select label="Phân phối" value={cd} options={[{ value: 'sieu-boi', label: 'Siêu bội so với nhị thức' }, { value: 'hinh-hoc', label: 'Hình học và tính không nhớ' }]} onChange={(v) => setCd(v)} />;

  if (cd === 'sieu-boi') {
    const KK = Math.min(K, N);
    const nn = Math.min(n, N);
    const ti = KK / N;
    const ks = Array.from({ length: nn + 1 }, (_, i) => i);
    const h = ks.map((i) => hypergeomPmf(i, N, KK, nn));
    const b = ks.map((i) => binomialPmf(i, nn, ti));
    const E = nn * ti;
    const Db = nn * ti * (1 - ti);
    const hs = N > 1 ? (N - nn) / (N - 1) : 0;
    const yMax = Math.max(...h, ...b) * 1.2 || 1;
    return (
      <Demo
        title="Lấy không hoàn lại (siêu bội) và có hoàn lại (nhị thức)"
        controls={
          <>
            {chon}
            <Slider label="N (số phần tử của tổng thể)" value={N} min={2} max={500} step={1} onChange={(v) => setN(Math.round(v))} format={nguyen} />
            <Slider label="K (số phần tử loại A)" value={KK} min={0} max={N} step={1} onChange={(v) => setK(Math.round(v))} format={nguyen} />
            <Slider label="n (số phần tử lấy ra)" value={nn} min={1} max={Math.min(N, 40)} step={1} onChange={(v) => setn(Math.round(v))} format={nguyen} />
          </>
        }
        readout={
          <>
            <p>
              Cả hai: <strong>E(X) = {fmt(E, 4)}</strong> (= nK/N).
            </p>
            <p>
              Siêu bội: D(X) = np(1 − p)·(N − n)/(N − 1) = {fmt(Db, 4)} · {fmt(hs, 4)} = <strong>{fmt(Db * hs, 4)}</strong>; nhị thức: D(X) = np(1 − p) = {fmt(Db, 4)}.
            </p>
            <p>Khoảng cách biến phân giữa hai phân phối ≈ {fmt(khoangCachBienPhan(h, b), 4)}.</p>
          </>
        }
        note="Cột xám: siêu bội; chấm đỏ: nhị thức cùng tỉ lệ p = K/N. Lấy không hoàn lại làm phân phối gọn hơn (phương sai nhân với hệ số hiệu chỉnh nhỏ hơn 1). Tăng N với n cố định: hai phân phối gần như trùng nhau."
      >
        <Plot x={[-0.8, nn + 0.8]} y={[-yMax * 0.06, yMax]} height={280} label="So sánh phân phối siêu bội và nhị thức" xLabel="k" yLabel="P(X = k)">
          <Cot x={ks} p={h} />
          {ks.map((i) => (
            <Point key={i} x={i} y={b[i]} r={4} tone="xau" />
          ))}
        </Plot>
      </Demo>
    );
  }

  const kMax = Math.max(m + k + 3, Math.ceil(Math.log(0.01) / Math.log(1 - p)) + 1);
  const ks = Array.from({ length: kMax }, (_, i) => i + 1);
  const g = ks.map((i) => geometricPmf(i, p));
  const duoi = (t: number) => (1 - p) ** t; // P(X > t)
  const yMax = p * 1.2;
  return (
    <Demo
      title="Phân phối hình học: chờ lần thành công đầu tiên"
      controls={
        <>
          {chon}
          <Slider label="p (xác suất thành công mỗi lần)" value={p} min={0.05} max={0.9} step={0.01} onChange={setP} />
          <Slider label="m (đã thất bại m lần đầu)" value={m} min={0} max={15} step={1} onChange={(v) => setM(Math.round(v))} format={nguyen} />
          <Slider label="k (chờ thêm quá k lần)" value={k} min={1} max={15} step={1} onChange={(v) => setK2(Math.round(v))} format={nguyen} />
        </>
      }
      readout={
        <>
          <p>
            P(X &gt; {m + k} | X &gt; {m}) = P(X &gt; {m + k}) / P(X &gt; {m}) = {fmt(duoi(m + k), 4)} / {fmt(duoi(m), 4)} = <strong>{fmt(duoi(k), 4)}</strong>
          </p>
          <p>
            P(X &gt; {k}) = (1 − p)<sup>{k}</sup> = <strong>{fmt(duoi(k), 4)}</strong>: bằng nhau, quá khứ không làm thay đổi thời gian chờ còn lại.
          </p>
          <p>
            E(X) = 1/p = {fmt(1 / p, 4)}; D(X) = (1 − p)/p² = {fmt((1 - p) / (p * p), 4)}.
          </p>
        </>
      }
      note="Cột xanh: các giá trị lớn hơn m (biết đã thất bại m lần). Chấm đỏ: các cột xanh chia cho P(X > m) và dời về đầu; chúng trùng khít với phân phối ban đầu."
    >
      <Plot x={[0.2, kMax + 0.8]} y={[-yMax * 0.06, yMax]} height={280} label="Phân phối hình học và tính không nhớ" xLabel="k" yLabel="P(X = k)">
        <Cot x={ks} p={g} to={(i) => (ks[i] > m ? 'tot' : 'phu')} />
        {ks
          .filter((i) => i > m)
          .map((i) => (
            <Point key={i} x={i - m} y={geometricPmf(i, p) / duoi(m)} r={4} tone="xau" />
          ))}
        <Segment from={[m + 0.5, 0]} to={[m + 0.5, yMax]} tone="xau" dashed />
      </Plot>
    </Demo>
  );
}
