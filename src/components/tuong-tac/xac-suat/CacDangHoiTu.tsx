import { useState } from 'preact/hooks';
import { Demo, Plot, Point, Segment, Polygon, Select, Slider, Label } from '../core';
import { fmt } from '../../../lib/math/format';
import { cuaSo, giaTriCuaSo, momentLuyThua } from './lib/gioi-han';
import Duong from './Duong';
import './xac-suat.css';

type ViDu = 'luy-thua' | 'cua-so' | 'gai';

const TEN: Record<ViDu, string> = {
  'luy-thua': 'Xₙ = ±n² với xác suất 1/(2n⁵) mỗi phía, còn lại 0',
  'cua-so': 'Cửa sổ trượt trên [0; 1]',
  gai: 'Gai cao dần: Xₙ = n khi ω ≤ 1/n',
};

const N_CS = 63; // 6 tầng cửa sổ: n = 1 … 63
const N_GAI = 30;
const A = 2;
const B = 5;

/**
 * Ba ví dụ phân biệt các dạng hội tụ về 0: theo xác suất, hầu chắc chắn, theo trung bình bậc p.
 * ω là một kết quả của phép thử (chọn ω đều trên [0; 1]); quỹ đạo n ↦ Xₙ(ω) cho thấy hội tụ hầu chắc chắn hay không.
 */
export default function CacDangHoiTu({ vi_du = 'luy-thua', p: p0 = 2, omega: w0 = 0.3 }: { vi_du?: ViDu; p?: number; omega?: number }) {
  const [vd, setVd] = useState<ViDu>(vi_du);
  const [p, setP] = useState(p0);
  const [w, setW] = useState(w0);
  const [n, setN] = useState(10);

  let readout;
  let hinh;
  let dieuKhien;

  if (vd === 'luy-thua') {
    const mu = A * p - B;
    const kl =
      mu < -1e-9
        ? `${A}p − ${B} = ${fmt(mu, 2)} < 0 nên E|Xₙ|^p → 0: hội tụ theo trung bình bậc ${fmt(p, 2)}.`
        : Math.abs(mu) <= 1e-9
          ? `${A}p − ${B} = 0 nên E|Xₙ|^p = 1 với mọi n: không hội tụ theo trung bình bậc ${fmt(p, 2)}.`
          : `${A}p − ${B} = ${fmt(mu, 2)} > 0 nên E|Xₙ|^p → +∞: không hội tụ theo trung bình bậc ${fmt(p, 2)}.`;
    readout = (
      <>
        <p>
          E|Xₙ|^p = (n²)^p · 1/n⁵ = n^({A}p − {B}). Tại n = 10: E|Xₙ|^p = {fmt(momentLuyThua(A, B, p, 10), 4)}.
        </p>
        <p>
          <strong>{kl}</strong>
        </p>
        <p>Với mọi p: P(|Xₙ| &gt; ε) = 1/n⁵ → 0 (hội tụ theo xác suất), và Σ 1/n⁵ &lt; ∞ nên Xₙ → 0 hầu chắc chắn (bổ đề Borel–Cantelli). Ngưỡng p = 5/2: hội tụ bậc p khi và chỉ khi p &lt; 2,5.</p>
      </>
    );
    const pts = (f: (k: number) => number) => Array.from({ length: 30 }, (_, i): [number, number] => [i + 1, f(i + 1)]);
    hinh = (
      <Plot x={[0, 31]} y={[-8, 6]} height={300} label={`log₁₀ E|Xₙ|^p và log₁₀ P(Xₙ ≠ 0) theo n, p = ${fmt(p, 2)}`} xLabel="n" yLabel="log₁₀">
        <Duong pts={pts((k) => (A * p - B) * Math.log10(k))} tone="chinh" width={2.5} />
        <Duong pts={pts((k) => -B * Math.log10(k))} tone="phu" width={2} />
        <Label x={18} y={5} text={`log₁₀ E|Xₙ|^p`} tone="chinh" />
        <Label x={18} y={-7} text="log₁₀ P(Xₙ ≠ 0)" tone="phu" />
      </Plot>
    );
    dieuKhien = <Slider label="p (bậc của trung bình)" value={p} min={0.5} max={4} step={0.1} onChange={setP} format={(v) => fmt(v, 2)} />;
  } else if (vd === 'cua-so') {
    const mot = Array.from({ length: N_CS }, (_, i) => i + 1).filter((k) => giaTriCuaSo(k, w) === 1);
    const [a, b] = cuaSo(n);
    readout = (
      <>
        <p>
          Cửa sổ thứ {n} là [{fmt(a, 4)}; {fmt(b, 4)}], dài {fmt(b - a, 4)}: P(Xₙ = 1) = độ dài cửa sổ → 0, nên Xₙ → 0 theo xác suất và theo trung bình bậc p (E|Xₙ|^p = độ dài cửa sổ).
        </p>
        <p>
          <strong>
            Với ω = {fmt(w, 2)}: Xₙ(ω) = 1 tại n = {mot.join(', ')}
          </strong>{' '}
          — mỗi tầng có đúng một cửa sổ chứa ω, nên Xₙ(ω) = 1 vô hạn lần: dãy Xₙ(ω) không hội tụ, với mọi ω. Không hội tụ hầu chắc chắn.
        </p>
      </>
    );
    hinh = (
      <>
        <Plot x={[-0.05, 1.05]} y={[-0.2, 1.2]} height={110} label={`Cửa sổ thứ ${n} trên [0; 1] và điểm ω`} xLabel="ω" yLabel="">
          <Polygon points={[[a, 0], [b, 0], [b, 1], [a, 1]]} tone="phu" opacity={0.35} />
          <Segment from={[w, -0.2]} to={[w, 1.2]} tone="xau" width={2} />
        </Plot>
        <Plot x={[0, N_CS + 1]} y={[-0.2, 1.3]} height={180} label={`Quỹ đạo n ↦ Xₙ(ω) với ω = ${fmt(w, 2)}`} xLabel="n" yLabel="Xₙ(ω)">
          {Array.from({ length: N_CS }, (_, i) => (
            <Point key={i} x={i + 1} y={giaTriCuaSo(i + 1, w)} r={i + 1 === n ? 5 : 3} tone={giaTriCuaSo(i + 1, w) ? 'xau' : 'nhat'} />
          ))}
        </Plot>
      </>
    );
    dieuKhien = (
      <>
        <Slider label="ω" value={w} min={0} max={1} step={0.01} onChange={setW} format={(v) => fmt(v, 2)} />
        <Slider label="n" value={n} min={1} max={N_CS} step={1} onChange={(v) => setN(Math.round(v))} format={(v) => String(Math.round(v))} />
      </>
    );
  } else {
    // thanh trượt của ví dụ này bắt đầu từ 0,02 (ω = 0 là ngoại lệ xác suất 0); ω có thể đang là 0 khi vừa chuyển từ cửa sổ trượt
    const wg = Math.max(w, 0.02);
    const n0 = Math.floor(1 / wg) + 1;
    readout = (
      <>
        <p>
          <strong>
            Với ω = {fmt(wg, 2)}: Xₙ(ω) = n khi n ≤ {n0 - 1}, và Xₙ(ω) = 0 với mọi n ≥ {n0}.
          </strong>{' '}
          Mọi ω &gt; 0 đều như vậy, nên Xₙ → 0 hầu chắc chắn (chỉ ω = 0, xác suất 0, là ngoại lệ).
        </p>
        <p>Nhưng E(Xₙ) = 1 với mọi n, vì E(Xₙ) = n · P(ω ≤ 1/n) = n · 1/n: không hội tụ theo trung bình bậc 1. Khối lượng xác suất nhỏ dần nhưng giá trị lớn dần, bù trừ đúng nhau.</p>
      </>
    );
    hinh = (
      <Plot x={[0, N_GAI + 1]} y={[-1, N_GAI + 1]} height={260} label={`Quỹ đạo n ↦ Xₙ(ω) với ω = ${fmt(wg, 2)}`} xLabel="n" yLabel="Xₙ(ω)">
        <Segment from={[0, 0]} to={[N_GAI + 1, N_GAI + 1]} tone="nhat" dashed />
        {Array.from({ length: N_GAI }, (_, i) => {
          const k = i + 1;
          const v = wg <= 1 / k ? k : 0;
          return <Point key={k} x={k} y={v} r={3.5} tone={v ? 'xau' : 'chinh'} />;
        })}
      </Plot>
    );
    dieuKhien = <Slider label="ω" value={wg} min={0.02} max={1} step={0.01} onChange={setW} format={(v) => fmt(v, 2)} />;
  }

  return (
    <Demo
      title="Các dạng hội tụ của dãy biến ngẫu nhiên"
      controls={
        <>
          <Select<ViDu> label="Ví dụ" value={vd} options={(Object.keys(TEN) as ViDu[]).map((v) => ({ value: v, label: TEN[v] }))} onChange={setVd} />
          {dieuKhien}
        </>
      }
      readout={readout}
      note="Hội tụ theo xác suất chỉ nhìn từng n riêng lẻ (xác suất lệch xa có nhỏ không); hội tụ hầu chắc chắn nhìn cả quỹ đạo n ↦ Xₙ(ω) của từng ω; hội tụ theo trung bình bậc p còn đòi hỏi các giá trị lớn hiếm hoi không làm E|Xₙ|^p phình ra."
    >
      {hinh}
    </Demo>
  );
}
