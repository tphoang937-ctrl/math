import { useMemo, useState } from 'preact/hooks';
import { Demo, Plot, Point, Line, Slider, Toggle } from '../core';
import { fmt } from '../../../lib/math/format';
import { createRng, sampleNormal } from './lib/ngau-nhien';
import { mauChuanHaiChieu, tuongQuanMau } from './lib/vecto';
import './xac-suat.css';

/**
 * Đám mây điểm của (X, Y) chuẩn tắc hai chiều với hệ số tương quan ρ chọn được (mô phỏng có hạt giống).
 * Chế độ phi tuyến Y = X² + nhiễu: Y phụ thuộc chặt vào X nhưng hệ số tương quan gần 0.
 */
export default function DamMayTuongQuan({ rho: rho0 = 0.7, n = 300, hat_giong = 1 }: { rho?: number; n?: number; hat_giong?: number }) {
  const [rho, setRho] = useState(rho0);
  const [seed, setSeed] = useState(hat_giong);
  const [phiTuyen, setPhiTuyen] = useState(false);
  const diem = useMemo((): [number, number][] => {
    if (!phiTuyen) return mauChuanHaiChieu(seed, rho, n);
    const rng = createRng(seed);
    return Array.from({ length: n }, (): [number, number] => {
      const x = sampleNormal(rng);
      return [x, x * x - 1 + 0.3 * sampleNormal(rng)];
    });
  }, [seed, rho, n, phiTuyen]);
  const r = tuongQuanMau(diem);
  // đường hồi quy của Y theo X (chuẩn tắc: hệ số góc = r·sy/sx)
  const mx = diem.reduce((s, [x]) => s + x, 0) / n;
  const my = diem.reduce((s, [, y]) => s + y, 0) / n;
  const sxx = diem.reduce((s, [x]) => s + (x - mx) ** 2, 0);
  const sxy = diem.reduce((s, [x, y]) => s + (x - mx) * (y - my), 0);
  const k = sxy / sxx;

  return (
    <Demo
      title="Hệ số tương quan và đám mây điểm"
      controls={
        <>
          <Slider label="ρ (hệ số tương quan lý thuyết)" value={rho} min={-1} max={1} step={0.05} onChange={setRho} format={(v) => fmt(v, 2)} />
          <Toggle label="Quan hệ phi tuyến Y = X² + nhiễu" checked={phiTuyen} onChange={setPhiTuyen} />
          <div class="xs-hang">
            <button type="button" onClick={() => setSeed(seed + 1)}>
              Lượt mô phỏng khác
            </button>
          </div>
        </>
      }
      readout={
        phiTuyen ? (
          <p>
            Quan hệ phi tuyến: Y gần như xác định bởi X, nhưng hệ số tương quan mẫu <strong>r = {fmt(r, 3)}</strong> ≈ 0. Không tương quan không có nghĩa là độc lập; ρ chỉ đo quan hệ <em>tuyến tính</em>.
          </p>
        ) : (
          <p>
            n = {n} điểm, lượt số {seed}. Hệ số tương quan mẫu <strong>r = {fmt(r, 3)}</strong>, lý thuyết ρ = {fmt(rho, 2)}. Đường thẳng là đường hồi quy của Y theo X, hệ số góc {fmt(k, 3)}.
          </p>
        )
      }
      note="Kéo ρ từ −1 đến 1: đám mây từ dốc xuống, tròn đều (ρ = 0) tới dốc lên; khi |ρ| = 1 mọi điểm nằm trên một đường thẳng. Bấm 'Lượt mô phỏng khác' để thấy r dao động quanh ρ."
    >
      <Plot x={[-3.8, 3.8]} y={[-3.8, 3.8]} height={340} label={`Đám mây ${n} điểm, hệ số tương quan mẫu ${fmt(r, 3)}`} xLabel="X" yLabel="Y">
        {diem.map(([x, y], i) => (
          <Point key={i} x={x} y={y} r={2.5} tone="phu" />
        ))}
        <Line x0={mx} y0={my} m={k} tone="xau" />
      </Plot>
    </Demo>
  );
}
