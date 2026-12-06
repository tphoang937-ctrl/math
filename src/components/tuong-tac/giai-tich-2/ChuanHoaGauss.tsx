/**
 * Tích phân Gauss bằng toạ độ cực: hình vuông [−R; R]² bị kẹp giữa hai hình tròn bán kính R và R√2.
 * Trên hình tròn tích phân của e^(−x²−y²) tính được chính xác: π(1 − e^(−R²)); cho R → ∞ ta được
 * (∫ e^(−x²) dx)² = π, tức hằng số chuẩn hoá của phân phối chuẩn.
 */
import { useState } from 'preact/hooks';
import { Demo, Plot, Polygon, Slider, usePlot } from '../core';
import { fmt } from '../../../lib/math/format';
import { DuongGapKhuc } from './ve2d';
import type { Diem2 } from './lib/mat-cong';
import { gaussHinhTron, gaussHinhVuong } from './lib/tich-phan-boi';

const L = 6;

function BanDoNhiet() {
  const s = usePlot();
  const k = 30;
  const d = (2 * L) / k;
  const o = [];
  for (let i = 0; i < k; i++)
    for (let j = 0; j < k; j++) {
      const x = -L + (i + 0.5) * d;
      const y = -L + (j + 0.5) * d;
      const v = Math.exp(-x * x - y * y);
      if (v < 0.01) continue;
      o.push(
        <rect
          key={`${i}-${j}`}
          x={s.px(x - d / 2)}
          y={s.py(y + d / 2)}
          width={s.px(d) - s.px(0) + 0.5}
          height={s.py(0) - s.py(d) + 0.5}
          style={{ fill: 'var(--chinh)', fillOpacity: 0.75 * v }}
        />,
      );
    }
  return <g>{o}</g>;
}

const duongTron = (R: number): Diem2[] => Array.from({ length: 121 }, (_, i) => [R * Math.cos((i * Math.PI) / 60), R * Math.sin((i * Math.PI) / 60)]);

export default function ChuanHoaGauss({ R: R0 = 1 }: { R?: number }) {
  const [R, setR] = useState(R0);
  const tron = gaussHinhTron(R);
  const vuong = gaussHinhVuong(R);
  const tron2 = gaussHinhTron(R * Math.SQRT2);
  return (
    <Demo
      title="Tích phân Gauss: kẹp hình vuông giữa hai hình tròn"
      controls={<Slider label="R" value={R} min={0.2} max={4} step={0.05} onChange={setR} />}
      readout={
        <>
          <p>Tích phân của e^(−x² − y²) trên:</p>
          <p>• hình tròn bán kính R: ≈ {fmt(tron, 4)} (đúng bằng π(1 − e^(−R²)), tính bằng toạ độ cực);</p>
          <p>• hình vuông [−R; R]²: ≈ {fmt(vuong, 4)} = (∫ từ −R tới R của e^(−x²) dx)², tích phân này ≈ {fmt(Math.sqrt(vuong), 4)};</p>
          <p>• hình tròn bán kính R√2: ≈ {fmt(tron2, 4)}.</p>
          <p>
            Hai cận ngoài cùng tiến về π ≈ {fmt(Math.PI, 4)} khi R tăng, nên giá trị ở giữa cũng vậy: ∫ e^(−x²) dx trên cả ℝ bằng √π ≈ {fmt(Math.sqrt(Math.PI), 4)}.
          </p>
        </>
      }
      note="Kéo R. Màu đậm nhạt là giá trị e^(−x² − y²). Hình vuông [−R; R]² (tô nhạt) luôn chứa hình tròn bán kính R (vòng liền) và nằm trong hình tròn bán kính R√2 (vòng đứt); hàm dưới dấu tích phân dương, nên tích phân trên hình vuông bị kẹp giữa hai tích phân trên hình tròn."
    >
      <Plot x={[-L, L]} y={[-L, L]} width={360} height={360} label="Hàm e^(−x²−y²), hình vuông [−R; R]² và hai hình tròn bán kính R, R√2">
        <BanDoNhiet />
        <Polygon points={[[-R, -R], [R, -R], [R, R], [-R, R]]} tone="phu" opacity={0.15} />
        <DuongGapKhuc diem={[[-R, -R], [R, -R], [R, R], [-R, R], [-R, -R]]} tone="phu" net={2.5} />
        <DuongGapKhuc diem={duongTron(R)} tone="tot" net={2} />
        <DuongGapKhuc diem={duongTron(R * Math.SQRT2)} tone="tot" net={2} dut />
      </Plot>
    </Demo>
  );
}
