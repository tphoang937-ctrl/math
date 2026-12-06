import { useState } from 'preact/hooks';
import { Demo, Plot, FunctionGraph, Polygon, Segment, Select, Slider } from '../core';
import { fmt } from '../../../lib/math/format';
import { PHAN_PHOI_DUOI, canChebyshev, type LoaiDuoi } from './lib/gioi-han';
import Cot from './Cot';
import './xac-suat.css';

const vung = (f: (x: number) => number, lo: number, hi: number, n = 80): [number, number][] =>
  hi <= lo ? [] : [[lo, 0], ...Array.from({ length: n + 1 }, (_, i): [number, number] => [lo + ((hi - lo) * i) / n, f(lo + ((hi - lo) * i) / n)]), [hi, 0]];

/**
 * Bất đẳng thức Chebyshev: tô phần xác suất nằm ngoài dải μ ± kσ và so với cận 1/k².
 * Cận đúng cho mọi phân phối; với phân phối ba điểm, k = 2 cận đạt dấu bằng.
 */
export default function ChebyshevDuoi({ phan_phoi = 'mu', k: k0 = 2 }: { phan_phoi?: LoaiDuoi; k?: number }) {
  const [loai, setLoai] = useState<LoaiDuoi>(phan_phoi);
  const [k, setK] = useState(k0);
  const d = PHAN_PHOI_DUOI[loai];
  const thuc = d.duoi(k);
  const can = canChebyshev(k);
  const trai = d.mu - k * d.sigma;
  const phai = d.mu + k * d.sigma;
  const bang = can < 1 && Math.abs(thuc - can) < 1e-9;
  const lo = d.matDo ? d.matDo.lo : Math.min(...d.roiRac!.x) - 1;
  const hi = d.matDo ? d.matDo.hi : Math.max(...d.roiRac!.x) + 1;
  const yMax = d.matDo ? Math.max(...Array.from({ length: 200 }, (_, i) => d.matDo!.f(lo + ((hi - lo) * i) / 199))) * 1.2 : Math.max(...d.roiRac!.p) * 1.2;

  return (
    <Demo
      title="Bất đẳng thức Chebyshev: đuôi thật so với cận 1/k²"
      controls={
        <>
          <Select<LoaiDuoi>
            label="Phân phối"
            value={loai}
            options={(Object.keys(PHAN_PHOI_DUOI) as LoaiDuoi[]).map((v) => ({ value: v, label: PHAN_PHOI_DUOI[v].ten }))}
            onChange={setLoai}
          />
          <Slider label="k (số lần độ lệch chuẩn)" value={k} min={0.5} max={4} step={0.05} onChange={setK} format={(v) => fmt(v, 2)} />
        </>
      }
      readout={
        <>
          <p>
            μ = {fmt(d.mu, 4)}; σ = {fmt(d.sigma, 4)}; dải μ ± kσ = [{fmt(trai, 3)}; {fmt(phai, 3)}]
          </p>
          <p>
            <strong>
              P(|X − μ| ≥ kσ) = {fmt(thuc, 4)} ≤ cận Chebyshev min(1; 1/k²) = {fmt(can, 4)}
            </strong>
          </p>
          <p>
            {can >= 1
              ? 'Với k ≤ 1 cận bằng 1: đúng nhưng không cho thông tin gì.'
              : bang
                ? 'Cận đạt dấu bằng: không thể làm tốt hơn 1/k² nếu chỉ biết kỳ vọng và phương sai.'
                : thuc > 0
                  ? `Cận lớn gấp ${fmt(can / thuc, 2)} lần xác suất thật: an toàn nhưng thô.`
                  : 'Xác suất thật bằng 0, cận vẫn dương: cận đúng với mọi phân phối nên phải trả giá bằng độ thô.'}
          </p>
        </>
      }
      note="Phần tô đỏ là xác suất nằm ngoài dải μ ± kσ. Thử nhiều phân phối với cùng k: xác suất thật thay đổi, nhưng không bao giờ vượt cận 1/k². Phân phối ba điểm ở k = 2 cho thấy cận không thể cải thiện."
    >
      <Plot x={[lo, hi]} y={[-yMax * 0.05, yMax]} height={300} label={`${d.ten}: phần ngoài dải μ ± ${fmt(k, 2)}σ`} xLabel="x" yLabel={d.matDo ? 'f(x)' : 'P'}>
        <Polygon points={[[trai, 0], [phai, 0], [phai, yMax], [trai, yMax]]} tone="tot" opacity={0.1} />
        {d.matDo ? (
          <>
            <Polygon points={vung(d.matDo.f, lo, Math.min(trai, hi))} tone="xau" opacity={0.45} />
            <Polygon points={vung(d.matDo.f, Math.max(phai, lo), hi)} tone="xau" opacity={0.45} />
            <FunctionGraph f={d.matDo.f} />
          </>
        ) : (
          <Cot x={d.roiRac!.x} p={d.roiRac!.p} rong={0.6} to={(i) => (Math.abs(d.roiRac!.x[i] - d.mu) >= k * d.sigma - 1e-12 ? 'xau' : 'phu')} />
        )}
        <Segment from={[trai, 0]} to={[trai, yMax]} tone="tot" dashed />
        <Segment from={[phai, 0]} to={[phai, yMax]} tone="tot" dashed />
        <Segment from={[d.mu, 0]} to={[d.mu, yMax]} tone="nhat" />
      </Plot>
    </Demo>
  );
}
