import { useState } from 'preact/hooks';
import { Demo, Plot, FunctionGraph, Point, Segment, Slider } from '../core';
import { fmt } from '../../../lib/math/format';
import { logHopLy, uocLuongHopLy, type MoHinh } from './lib/uoc-luong';
import './thong-ke.css';

const CAU_HINH: Record<MoHinh, { ten: string; ky: string; mien: (x: number[]) => [number, number] }> = {
  bernoulli: { ten: 'Bernoulli(p)', ky: 'p', mien: () => [0.01, 0.99] },
  poisson: { ten: 'Poisson(λ)', ky: 'λ', mien: (x) => [0.05, Math.max(...x) + 2] },
  mu: { ten: 'Mũ(λ)', ky: 'λ', mien: (x) => [0.02, 3 / (x.reduce((a, b) => a + b, 0) / x.length)] },
  chuan: { ten: 'Chuẩn N(μ; 1)', ky: 'μ', mien: (x) => [Math.min(...x) - 2, Math.max(...x) + 2] },
};

/** Đường log-hợp lý ln L(θ) theo tham số; kéo θ để thấy đỉnh chính là ước lượng hợp lý cực đại. */
export default function HamHopLy({ mo_hinh = 'bernoulli', du_lieu, theta }: { mo_hinh?: MoHinh; du_lieu: number[]; theta?: number }) {
  const ch = CAU_HINH[mo_hinh];
  const [lo, hi] = ch.mien(du_lieu);
  const [t, setT] = useState(theta ?? (lo + hi) / 2);
  const f = (v: number) => logHopLy(mo_hinh, du_lieu, v);
  const hat = uocLuongHopLy(mo_hinh, du_lieu);
  const ys = Array.from({ length: 120 }, (_, i) => f(lo + ((hi - lo) * i) / 119)).filter(Number.isFinite);
  const yMax = f(hat);
  const yMin = Math.max(Math.min(...ys), yMax - 12);
  const pad = (yMax - yMin) * 0.08;
  const h = (hi - lo) * 1e-4;
  const dao = (f(t + h) - f(t - h)) / (2 * h);
  return (
    <Demo
      title={`Hàm log-hợp lý của mô hình ${ch.ten}`}
      controls={<Slider label={`Tham số ${ch.ky}`} value={t} min={lo} max={hi} step={(hi - lo) / 400} onChange={setT} format={(v) => fmt(v, 3)} />}
      readout={
        <>
          <p class="tk-so">
            Dữ liệu (n = {du_lieu.length}): {du_lieu.map((v) => fmt(v)).join('; ')}
          </p>
          <p class="tk-so">
            ln L({fmt(t, 3)}) = {fmt(f(t), 4)}; đạo hàm d ln L/d{ch.ky} = {fmt(dao, 3)}
          </p>
          <p>
            <strong>
              Giá trị tốt nhất của {ch.ky} (ước lượng hợp lý cực đại = {fmt(hat, 4)})
            </strong>
            : tại đây đạo hàm bằng 0 và ln L lớn nhất, = {fmt(yMax, 4)}.
          </p>
        </>
      }
      note="Mỗi giá trị tham số cho một 'mức độ hợp lý' của dữ liệu đã quan sát. Kéo tham số: bên trái đỉnh đạo hàm dương, bên phải âm; đỉnh là nghiệm của phương trình hợp lý."
    >
      <Plot x={[lo, hi]} y={[yMin - pad, yMax + pad]} width={520} height={240} label="Đường log-hợp lý" xLabel={ch.ky} yLabel="ln L">
        <FunctionGraph f={f} />
        <Segment from={[hat, yMin - pad]} to={[hat, yMax]} tone="tot" dashed />
        {Number.isFinite(f(t)) && <Point x={t} y={Math.max(f(t), yMin - pad)} tone="xau" r={6} />}
      </Plot>
    </Demo>
  );
}
