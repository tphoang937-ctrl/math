import { useState } from 'preact/hooks';
import { Demo, DraggablePoint, Label, Plot, Point, Segment, Slider, Tex, clamp } from '../../core';
import { pca2, phuongSaiTheoHuong, type V2 } from '../lib/doi-xung';
import { so } from './chung/chu';

export interface PcaDamDiemProps {
  diem?: V2[];
}

const MAC_DINH: V2[] = [
  [1, 1.5],
  [2, 2.5],
  [2.5, 2],
  [3.5, 4],
  [4, 3.5],
  [5, 5.5],
  [6, 5],
  [7, 6.5],
];
const LO = -1;
const HI = 9;
const lam = (x: number) => Math.round(x * 100) / 100 + 0;
const s2 = (x: number) => so(lam(x));
const texSo = (x: number) => String(lam(x)).replace('.', '{,}');
const phanTram = (x: number) => (x * 100).toFixed(1).replace('.', ',');

/**
 * PCA trong mặt phẳng: thành phần chính thứ nhất là hướng w (|w| = 1) làm phương sai hình chiếu wᵀSw lớn nhất,
 * tức vectơ riêng ứng với trị riêng lớn nhất của ma trận hiệp phương sai S.
 */
export default function PcaDamDiem({ diem: d0 = MAC_DINH }: PcaDamDiemProps) {
  const [diem, setDiem] = useState<V2[]>(d0);
  const [goc, setGoc] = useState(0);
  const p = pca2(diem);
  const g = (goc * Math.PI) / 180;
  const w: V2 = [Math.cos(g), Math.sin(g)];
  const pvW = phuongSaiTheoHuong(diem, w);
  const [h1, h2] = p.huong;
  const gocPc1 = (() => {
    let a = (Math.atan2(h1[1], h1[0]) * 180) / Math.PI;
    if (a < 0) a += 180;
    if (a >= 180) a -= 180;
    return a;
  })();
  const L = 20;
  const chieu = (q: V2): V2 => {
    const t = (q[0] - p.tam[0]) * w[0] + (q[1] - p.tam[1]) * w[1];
    return [p.tam[0] + t * w[0], p.tam[1] + t * w[1]];
  };
  const doi = (i: number) => (x: number, y: number) => setDiem((ds) => ds.map((q, j) => (j === i ? [x, y] : q)));
  const rang = (x: number, y: number): V2 => [clamp(Math.round(x * 4) / 4, LO, HI), clamp(Math.round(y * 4) / 4, LO, HI)];

  return (
    <Demo
      title="PCA: hướng có phương sai lớn nhất"
      controls={
        <>
          <Slider label="Góc của w (độ)" value={goc} min={0} max={180} step={1} onChange={setGoc} format={(v) => `${so(Math.round(v))}°`} />
          <button type="button" onClick={() => setGoc(gocPc1)}>
            Đặt w theo thành phần chính
          </button>
          <button type="button" onClick={() => setDiem(d0)}>
            Đặt lại các điểm
          </button>
        </>
      }
      readout={
        <div>
          <p>
            Tâm dữ liệu x̄ = ({s2(p.tam[0])}; {s2(p.tam[1])}). Ma trận hiệp phương sai mẫu{' '}
            <Tex tex={`S = \\frac{1}{n-1}\\sum (x_i - \\bar x)(x_i - \\bar x)^T = \\begin{pmatrix} ${texSo(p.S[0][0])} & ${texSo(p.S[0][1])} \\\\ ${texSo(p.S[1][0])} & ${texSo(p.S[1][1])} \\end{pmatrix}`} />
          </p>
          <p data-lambda1={String(p.lambda[0])} data-ti-le={String(p.tiLe)}>
            Trị riêng của S: λ₁ = {s2(p.lambda[0])}, λ₂ = {s2(p.lambda[1])}. Thành phần chính thứ nhất (PC1) theo q₁ = ({s2(h1[0])}; {s2(h1[1])}), giải thích{' '}
            <strong>{phanTram(p.tiLe)}%</strong> tổng phương sai λ₁ + λ₂ = {s2(p.lambda[0] + p.lambda[1])}.
          </p>
          <p data-pv-w={String(pvW)}>
            Phương sai của hình chiếu lên w = ({s2(w[0])}; {s2(w[1])}): wᵀSw = <strong>{s2(pvW)}</strong> ≤ λ₁ = {s2(p.lambda[0])}
            {Math.abs(pvW - p.lambda[0]) < 1e-3 * Math.max(1, p.lambda[0]) ? ' (đạt cực đại: w trùng PC1).' : '.'}
          </p>
        </div>
      }
      note="Kéo các điểm dữ liệu, xoay w (nét cam) để hình chiếu (chấm nhỏ) trải rộng nhất. Nét xanh liền: PC1; nét chấm: PC2."
    >
      <Plot x={[LO, HI]} y={[LO, HI]} width={480} height={480} label="Đám điểm, hướng w và thành phần chính">
        <Segment from={[p.tam[0] - L * h1[0], p.tam[1] - L * h1[1]]} to={[p.tam[0] + L * h1[0], p.tam[1] + L * h1[1]]} tone="chinh" width={2.5} />
        <Segment from={[p.tam[0] - L * h2[0], p.tam[1] - L * h2[1]]} to={[p.tam[0] + L * h2[0], p.tam[1] + L * h2[1]]} tone="chinh" dashed />
        <Segment from={[p.tam[0] - L * w[0], p.tam[1] - L * w[1]]} to={[p.tam[0] + L * w[0], p.tam[1] + L * w[1]]} tone="phu" width={2} />
        {diem.map((q, i) => {
          const c = chieu(q);
          return (
            <g key={`c${i}`}>
              <Segment from={q} to={c} tone="nhat" dashed />
              <Point x={c[0]} y={c[1]} r={3} tone="phu" />
            </g>
          );
        })}
        <Point x={p.tam[0]} y={p.tam[1]} r={5} tone="nhan" />
        <Label x={p.tam[0] + 0.2} y={p.tam[1] - 0.4} text="x̄" tone="nhan" />
        {diem.map((q, i) => (
          <DraggablePoint key={`d${i}`} x={q[0]} y={q[1]} label={`Điểm ${i + 1}`} tone="chinh" step={0.25} r={6} constrain={rang} onChange={doi(i)} />
        ))}
      </Plot>
    </Demo>
  );
}
