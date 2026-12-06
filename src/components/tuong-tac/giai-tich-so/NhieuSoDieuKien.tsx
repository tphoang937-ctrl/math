import { useState } from 'preact/hooks';
import { Plot, Point, Line, Segment, Slider, Demo } from '../core';
import { fmt } from '../../../lib/math/format';
import { khuGauss, soDieuKien, chuanVecto } from './lib/he-tuyen-tinh';
import { BangLap } from './BangLap';

/**
 * Số điều kiện bằng hình học: hệ x + y = 2, x + (1 + δ)y = 2 + δ (nghiệm (1; 1)). δ nhỏ thì hai đường gần song song;
 * nhiễu η ở vế phải thứ hai đẩy giao điểm đi xa. So sai số tương đối của nghiệm với cận κ∞(A)·(sai số tương đối của b).
 */
export default function NhieuSoDieuKien({ delta = 0.05, eta = 0.01 }: { delta?: number; eta?: number }) {
  const [d, setD] = useState(delta);
  const [e, setE] = useState(eta);
  const A = [
    [1, 1],
    [1, 1 + d],
  ];
  const b = [2, 2 + d];
  const x = [1, 1];
  const xn = khuGauss(A, [b[0]!, b[1]! + e], { tru: 'cot' }).x ?? [NaN, NaN];
  const kappa = soDieuKien(A, 'vc');
  const vao = Math.abs(e) / chuanVecto(b, 'vc');
  const ra = chuanVecto([xn[0]! - x[0]!, xn[1]! - x[1]!], 'vc') / chuanVecto(x, 'vc');
  const khuechDai = vao === 0 ? 0 : ra / vao;
  const tron = (v: number) => (Math.abs(v - Math.round(v)) < 1e-9 ? Math.round(v) : v);

  return (
    <Demo
      title="Số điều kiện: hai đường gần song song"
      controls={
        <>
          <Slider label="δ (độ lệch hệ số)" value={d} min={0.001} max={2} log onChange={setD} format={(v) => fmt(v, 4)} />
          <Slider label="η (nhiễu vế phải thứ hai)" value={e} min={-0.2} max={0.2} step={0.005} onChange={setE} format={(v) => fmt(v, 3)} />
        </>
      }
      readout={
        <>
          <p>
            κ∞(A) = ‖A‖∞·‖A⁻¹‖∞ = <strong data-ket-qua="kappa">{fmt(kappa, 2)}</strong>. Nghiệm khi có nhiễu:{' '}
            <strong data-ket-qua="nghiem-nhieu">
              ({fmt(tron(xn[0]!), 4)}; {fmt(tron(xn[1]!), 4)})
            </strong>
            , nghiệm đúng (1; 1).
          </p>
          <BangLap
            cot={['Đại lượng', 'Giá trị']}
            hang={[
              ['Sai số tương đối của vế phải ‖δb‖∞/‖b‖∞', fmt(vao, 6)],
              ['Sai số tương đối của nghiệm ‖δx‖∞/‖x‖∞', <span data-ket-qua="sai-so-ra">{fmt(ra, 6)}</span>],
              ['Hệ số khuếch đại thật (tỷ số hai dòng trên)', <span data-ket-qua="khuech-dai">{fmt(tron(khuechDai), 4)}</span>],
              ['Cận trên κ∞(A)·‖δb‖∞/‖b‖∞', <span data-ket-qua="can-tren">{fmt(kappa * vao, 6)}</span>],
            ]}
          />
        </>
      }
      note="Kéo δ về 0: hai đường gần trùng nhau, κ tăng như 4/δ, và một nhiễu rất nhỏ ở vế phải làm giao điểm chạy dọc theo hai đường đi rất xa. Hệ số khuếch đại thật không bao giờ vượt κ; với nhiễu đặt đúng hướng xấu nhất thì nó xấp xỉ κ."
    >
      <Plot x={[-2.5, 4.5]} y={[-1.5, 3.5]} label="Hai đường thẳng của hệ và giao điểm khi có nhiễu">
        <Line x0={0} y0={2} m={-1} tone="phu" />
        <Line x0={0} y0={(2 + d) / (1 + d)} m={-1 / (1 + d)} tone="nhan" />
        <Line x0={0} y0={(2 + d + e) / (1 + d)} m={-1 / (1 + d)} tone="nhan" dashed />
        <Segment from={[1, 1]} to={[xn[0]!, xn[1]!]} tone="xau" dashed />
        <Point x={1} y={1} r={7} tone="tot" hollow />
        <Point x={xn[0]!} y={xn[1]!} tone="xau" label="có nhiễu" />
      </Plot>
    </Demo>
  );
}
