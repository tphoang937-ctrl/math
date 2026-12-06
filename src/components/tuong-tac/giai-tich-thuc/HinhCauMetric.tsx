import { useState } from 'preact/hooks';
import { Plot, Polygon, Point, DraggablePoint, Select, Demo } from '../core';
import { fmt } from '../../../lib/math/format';
import { bienHinhCau, khoangCachP, type Diem } from './lib/metric';

type Ma = '1' | '2' | '3' | 'inf';
const P: Record<Ma, number> = { '1': 1, '2': 2, '3': 3, inf: Infinity };
const TEN: Record<Ma, string> = { '1': 'd₁', '2': 'd₂', '3': 'd₃', inf: 'd∞' };
const HINH: Record<Ma, string> = {
  '1': 'hình thoi (|x| + |y| ≤ 1)',
  '2': 'hình tròn quen thuộc (x² + y² ≤ 1)',
  '3': 'hình vuông bo góc (|x|³ + |y|³ ≤ 1)',
  inf: 'hình vuông (max(|x|, |y|) ≤ 1)',
};

/**
 * Hình cầu đơn vị B(0, 1) trên R² theo các metric d₁, d₂, d₃, d∞. Kéo điểm x để so sánh ba khoảng cách
 * tới gốc và xem x nằm trong hay ngoài hình cầu theo metric đang chọn.
 */
export default function HinhCauMetric({ metric = '2' }: { metric?: Ma }) {
  const [ma, setMa] = useState<Ma>(metric);
  const [x, setX] = useState<Diem>([0.6, 0.6]);
  const O: Diem = [0, 0];
  const d = khoangCachP(x, O, P[ma]);
  const viTri = Math.abs(d - 1) < 0.005 ? 'nằm trên mặt cầu S(0, 1)' : d < 1 ? 'nằm trong hình cầu đơn vị' : 'nằm ngoài hình cầu đơn vị';

  return (
    <Demo
      title="Hình cầu đơn vị theo các metric"
      controls={
        <Select
          label="Metric"
          value={ma}
          options={(['1', '2', '3', 'inf'] as Ma[]).map((m) => ({ value: m, label: TEN[m] }))}
          onChange={setMa}
        />
      }
      readout={
        <>
          <p>
            x = ({fmt(x[0], 2)}; {fmt(x[1], 2)}): d₁ = {fmt(khoangCachP(x, O, 1), 3)}; d₂ = {fmt(khoangCachP(x, O, 2), 3)}; d∞ ={' '}
            {fmt(khoangCachP(x, O, Infinity), 3)}.
          </p>
          <p>
            Theo {TEN[ma]}, hình cầu đơn vị là {HINH[ma]}; điểm x {viTri} ({TEN[ma]}(x, 0) = {fmt(d, 3)}).
          </p>
        </>
      }
      note="Nét mờ là ba hình cầu còn lại: hình thoi d₁ nằm trong hình tròn d₂, hình tròn nằm trong hình vuông d∞. Đó là bất đẳng thức d∞ ≤ d₂ ≤ d₁; ngược lại d₁ ≤ 2·d∞ nên hình vuông thu nhỏ một nửa lại nằm trong hình thoi. Hình dạng khác nhau nhưng dãy hội tụ theo metric này thì cũng hội tụ theo metric kia."
    >
      <Plot x={[-1.8, 1.8]} y={[-1.3, 1.3]} label={`Hình cầu đơn vị theo ${TEN[ma]} và điểm x kéo được`}>
        {(['1', '2', 'inf'] as Ma[])
          .filter((m) => m !== ma)
          .map((m) => (
            <Polygon key={m} points={bienHinhCau(O, 1, P[m], 128)} tone="nhat" opacity={0.12} />
          ))}
        <Polygon points={bienHinhCau(O, 1, P[ma], 128)} tone="chinh" opacity={0.3} />
        <Point x={0} y={0} tone="phu" />
        <DraggablePoint x={x[0]} y={x[1]} label="Điểm x" onChange={(a, b) => setX([a, b])} />
      </Plot>
    </Demo>
  );
}
