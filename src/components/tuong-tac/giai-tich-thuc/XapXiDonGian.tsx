import { useMemo, useState } from 'preact/hooks';
import { Plot, FunctionGraph, HBand, Slider, Select, Demo } from '../core';
import { compileFn } from '../../../lib/expr';
import { fmt } from '../../../lib/math/format';
import { xapXiDonGian } from './lib/tich-phan';

const MAU = [
  { id: 'song', label: 'f(x) = 1 + sin(3x) trên [0; 3]', g: '1 + sin(3*x)', x: [0, 3] as [number, number], y: [-0.2, 2.4] as [number, number] },
  { id: 'bp', label: 'f(x) = x² trên [0; 2]', g: 'x^2', x: [0, 2] as [number, number], y: [-0.3, 4.4] as [number, number] },
];

/**
 * Xấp xỉ hàm đo được không âm bằng dãy hàm đơn giản tăng φₙ = min(n, ⌊2ⁿ f⌋/2ⁿ): chia **trục tung** thành các mức cách 1/2ⁿ,
 * mỗi điểm x được hạ xuống mức ngay dưới f(x).
 */
export default function XapXiDonGian() {
  const [id, setId] = useState('song');
  const [n, setN] = useState(2);
  const M = MAU.find((m) => m.id === id) ?? MAU[0]!;
  const f = useMemo(() => compileFn(M.g), [M.g]);
  const phi = useMemo(() => (x: number) => xapXiDonGian(Math.max(0, f(x)), n), [f, n]);
  const muc: number[] = [];
  for (let k = 1; k / 2 ** n <= Math.min(n, M.y[1]); k++) muc.push(k / 2 ** n);

  return (
    <Demo
      title="Xấp xỉ bằng hàm đơn giản: chia trục tung"
      controls={
        <>
          <Select label="Hàm" value={M.id} options={MAU.map((m) => ({ value: m.id, label: m.label }))} onChange={setId} />
          <Slider label="n (độ mịn)" value={n} min={1} max={6} step={1} onChange={(v) => setN(Math.round(v))} format={(v) => String(Math.round(v))} />
        </>
      }
      readout={
        <>
          <p>
            Các mức cách nhau một bước 1/{2 ** n}; φₙ chỉ nhận hữu hạn giá trị k/{2 ** n} (và bị cắt ở mức n = {n}).
          </p>
          <p>Tại mọi điểm có f(x) ≤ n: 0 ≤ f(x) − φₙ(x) ≤ {fmt(2 ** -n, 4)}. Tăng n thì φₙ tăng và tiến về f tại mọi điểm.</p>
        </>
      }
      note="Mỗi tập {φₙ = k/2ⁿ} là nghịch ảnh f⁻¹([k/2ⁿ; (k+1)/2ⁿ)) của một khoảng, nên đo được khi f đo được. Đây là lý do định nghĩa hàm đo được bằng nghịch ảnh: nó đúng là điều kiện để cách chia trục tung dùng được."
    >
      <Plot x={[M.x[0] - 0.05, M.x[1] + 0.05]} y={M.y} label={`Đồ thị ${M.label} và hàm đơn giản φ${n}`}>
        {muc.length <= 70 && muc.map((y) => <HBand key={y} y0={y - 0.004} y1={y + 0.004} tone="nhat" />)}
        <FunctionGraph f={f} domain={M.x} tone="phu" />
        <FunctionGraph f={phi} domain={M.x} samples={1200} tone="chinh" />
      </Plot>
    </Demo>
  );
}
