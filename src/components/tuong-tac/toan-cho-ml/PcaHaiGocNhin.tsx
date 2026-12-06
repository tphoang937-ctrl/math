/**
 * PCA – hai góc nhìn trên cùng một đám điểm: xoay đường thẳng qua tâm theo hướng w.
 * Phương sai của hình chiếu wᵀSw (góc nhìn cực đại phương sai) và sai số tái tạo trung bình
 * (góc nhìn phép chiếu) luôn có tổng bằng tr S, nên cực đại cái này là cực tiểu cái kia.
 * Thanh đổi đơn vị một đặc trưng cho thấy PCA phụ thuộc thang đo; chuẩn hoá thì không.
 */
import { useState } from 'preact/hooks';
import { Demo, DraggablePoint, Label, Plot, Point, Segment, Slider, Toggle, clamp } from '../core';
import { chuanHoa, haiGocNhinPca, pcaHaiChieu, type V2 } from './lib/du-lieu';
import { so } from './lib/chu';

export interface PcaHaiGocNhinProps {
  diem?: V2[];
  /** góc ban đầu của w (độ) */
  goc?: number;
}

const MAC_DINH: V2[] = [
  [1, 2],
  [2, 1.5],
  [3, 3.5],
  [4, 3],
  [5, 5],
  [6, 4.5],
  [7, 6.5],
  [8, 6],
];

const gocCuaHuong = (h: V2) => {
  let a = (Math.atan2(h[1], h[0]) * 180) / Math.PI;
  if (a < 0) a += 180;
  if (a >= 180) a -= 180;
  return a;
};

export default function PcaHaiGocNhin({ diem: d0 = MAC_DINH, goc: g0 = 0 }: PcaHaiGocNhinProps) {
  const [goc, setGoc] = useState<V2[]>(d0);
  const [theta, setTheta] = useState(g0);
  const [logC, setLogC] = useState(0);
  const [chuan, setChuan] = useState(false);
  const c = Math.exp(logC);

  const doiDonVi = goc.map(([x, y]) => [c * x, y] as V2);
  const X = (chuan ? chuanHoa(doiDonVi) : doiDonVi) as V2[];
  const p = pcaHaiChieu(X);
  const r = (theta * Math.PI) / 180;
  const w: V2 = [Math.cos(r), Math.sin(r)];
  const g = haiGocNhinPca(X, w);
  const gocPc1 = gocCuaHuong(p.huong[0]);

  // khung vuông bao đám điểm
  const xs = X.map((q) => q[0]);
  const ys = X.map((q) => q[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const nua = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), 1) / 2 + 1;
  const mx: [number, number] = [cx - nua, cx + nua];
  const my: [number, number] = [cy - nua, cy + nua];
  const L = 4 * nua;

  const keo = (k: number) => (x: number, y: number) => setGoc((ds) => ds.map((q, t) => (t === k ? [x / c, y] : q)));
  const rang = (x: number, y: number): V2 => [clamp(x, mx[0], mx[1]), clamp(y, my[0], my[1])];

  const tong = g.tongPhuongSai;
  const W = 300;
  const rongPv = tong > 0 ? (W * g.phuongSai) / tong : 0;

  return (
    <Demo
      title="PCA: cực đại phương sai = cực tiểu sai số tái tạo"
      controls={
        <>
          <Slider label="Góc của w (độ)" value={theta} min={0} max={180} step={1} onChange={setTheta} format={(v) => `${so(Math.round(v))}°`} />
          <button type="button" onClick={() => setTheta(gocPc1)}>
            Đặt w theo PC1
          </button>
          <Slider label="Đơn vị đặc trưng 1 (nhân với)" value={logC} min={Math.log(0.25)} max={Math.log(4)} step={0.01} onChange={setLogC} format={(v) => `× ${so(Math.exp(v))}`} />
          <Toggle label="Chuẩn hoá từng đặc trưng" checked={chuan} onChange={setChuan} />
          <button
            type="button"
            onClick={() => {
              setGoc(d0);
              setLogC(0);
            }}
          >
            Đặt lại
          </button>
        </>
      }
      readout={
        <div>
          <svg class="ml-thanh" viewBox={`0 0 ${W} 22`} role="img" aria-label="Phương sai giữ lại và sai số tái tạo cộng lại bằng tổng phương sai">
            <rect x={0} y={2} width={rongPv} height={18} class="ml-thanh-pv" />
            <rect x={rongPv} y={2} width={Math.max(0, W - rongPv)} height={18} class="ml-thanh-ss" />
          </svg>
          <p data-pv={String(g.phuongSai)} data-ss={String(g.saiSo)} data-tong={String(tong)}>
            <span class="ml-cham ml-cham-pv" /> Phương sai giữ lại wᵀSw = <strong>{so(g.phuongSai)}</strong> &nbsp;+&nbsp;
            <span class="ml-cham ml-cham-ss" /> sai số tái tạo trung bình = <strong>{so(g.saiSo)}</strong> &nbsp;=&nbsp; tr S = {so(tong)}
          </p>
          <p data-lambda1={String(p.lambda[0])} data-goc-pc1={String(gocPc1)}>
            λ₁ = {so(p.lambda[0])}, λ₂ = {so(p.lambda[1])}; PC1 nghiêng {so(gocPc1, 1)}°, giải thích {so(100 * p.tiLe, 1)}% phương sai.
            {Math.abs(g.phuongSai - p.lambda[0]) < 1e-3 * Math.max(1, p.lambda[0]) ? ' w đang trùng PC1: phương sai lớn nhất, sai số nhỏ nhất (= λ₂).' : ''}
          </p>
        </div>
      }
      note="Xoay w: đoạn đỏ là phần dư xᵢ − x̂ᵢ, chấm cam là điểm tái tạo x̂ᵢ = x̄ + tᵢw. Kéo thanh đơn vị (ví dụ đổi mét sang centimét) rồi bấm lại “Đặt w theo PC1”: hướng chính đổi theo đơn vị, trừ khi bật chuẩn hoá."
    >
      <Plot x={mx} y={my} width={440} height={440} xLabel={chuan ? 'z₁' : 'x₁'} yLabel={chuan ? 'z₂' : 'x₂'} label="Đám điểm, đường thẳng theo w và các phần dư">
        <Segment from={[p.tam[0] - L * p.huong[0][0], p.tam[1] - L * p.huong[0][1]]} to={[p.tam[0] + L * p.huong[0][0], p.tam[1] + L * p.huong[0][1]]} tone="nhat" dashed />
        <Segment from={[p.tam[0] - L * w[0], p.tam[1] - L * w[1]]} to={[p.tam[0] + L * w[0], p.tam[1] + L * w[1]]} tone="chinh" width={2.5} />
        {X.map((q, k) => (
          <g key={`r${k}`}>
            <Segment from={q} to={g.taiTao[k]} tone="xau" width={2} />
            <Point x={g.taiTao[k][0]} y={g.taiTao[k][1]} r={3} tone="phu" />
          </g>
        ))}
        <Point x={p.tam[0]} y={p.tam[1]} r={5} tone="nhan" />
        <Label x={p.tam[0] + 0.1 * nua} y={p.tam[1] - 0.12 * nua} text="x̄" tone="nhan" />
        {X.map((q, k) =>
          chuan ? (
            <Point key={k} x={q[0]} y={q[1]} r={5} tone="chinh" />
          ) : (
            <DraggablePoint key={k} x={q[0]} y={q[1]} label={`Điểm ${k + 1}`} tone="chinh" step={nua / 20} r={6} constrain={rang} onChange={keo(k)} />
          ),
        )}
      </Plot>
    </Demo>
  );
}
