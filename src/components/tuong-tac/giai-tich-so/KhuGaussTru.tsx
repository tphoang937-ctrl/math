import { useMemo, useState } from 'preact/hooks';
import { Plot, Point, Line, Slider, Demo } from '../core';
import { fmt } from '../../../lib/math/format';
import { khuGauss } from './lib/he-tuyen-tinh';
import { BangLap } from './BangLap';

/**
 * Vì sao phải chọn trụ: hệ εx + y = 1, x + y = 2 giải trên "máy" t chữ số có nghĩa.
 * Không chọn trụ, hệ số nhân 1/ε khổng lồ nuốt mất thông tin của hàng 2; đổi hàng thì sai số biến mất.
 */
export default function KhuGaussTru({ mu = 4, t = 3 }: { mu?: number; t?: number }) {
  const [m, setM] = useState(mu);
  const [soChuSo, setT] = useState(t);
  const eps = 10 ** -m;
  const A = [
    [eps, 1],
    [1, 1],
  ];
  const b = [1, 2];
  const tt = soChuSo >= 16 ? undefined : soChuSo;
  const kq = useMemo(() => {
    const kt = khuGauss(A, b, { tru: 'khong', t: tt }).x!;
    const ct = khuGauss(A, b, { tru: 'cot', t: tt }).x!;
    return { kt, ct };
  }, [m, tt]);
  const dung = [1 / (1 - eps), (1 - 2 * eps) / (1 - eps)];
  const saiSo = (x: number[]) => Math.max(Math.abs(x[0]! - dung[0]!), Math.abs(x[1]! - dung[1]!));
  const he = tt ? fmt(Number((1 / eps).toPrecision(tt)), 3) : fmt(1 / eps, 3);

  return (
    <Demo
      title="Trụ nhỏ và làm tròn: vì sao phải chọn phần tử trụ"
      controls={
        <>
          <Slider label="ε = 10^−k, k" value={m} min={1} max={12} step={1} onChange={setM} format={(v) => String(v)} />
          <Slider label="Số chữ số có nghĩa t" value={soChuSo} min={2} max={16} step={1} onChange={setT} format={(v) => (v >= 16 ? '16 (số thực máy)' : String(v))} />
        </>
      }
      readout={
        <>
          <p>
            Hệ εx + y = 1, x + y = 2 với ε = 10<sup>−{m}</sup>. Không chọn trụ, hệ số nhân là m = 1/ε = <strong data-ket-qua="he-so-nhan">{he}</strong>.
          </p>
          <BangLap
            cot={['Cách làm', 'x', 'y', 'sai số ‖·‖∞']}
            hang={[
              ['Nghiệm đúng', fmt(dung[0]!, 8), fmt(dung[1]!, 8), '0'],
              [
                'Không chọn trụ',
                <span data-ket-qua="x-khong-tru">{fmt(kq.kt[0]!, 8)}</span>,
                <span data-ket-qua="y-khong-tru">{fmt(kq.kt[1]!, 8)}</span>,
                fmt(saiSo(kq.kt), 2),
              ],
              ['Đổi hàng (trụ = 1)', <span data-ket-qua="x-co-tru">{fmt(kq.ct[0]!, 8)}</span>, fmt(kq.ct[1]!, 8), fmt(saiSo(kq.ct), 2)],
            ]}
          />
        </>
      }
      note="Đường gần nằm ngang là εx + y = 1, đường chéo là x + y = 2. Chấm rỗng: nghiệm đúng; chấm đỏ: không chọn trụ; chấm xanh: có chọn trụ. Với t = 3 và ε = 10⁻⁴, không chọn trụ cho x = 0: sai 100% dù hệ hoàn toàn bình thường (số điều kiện chỉ khoảng 4)."
    >
      <Plot x={[-0.6, 2.6]} y={[-0.4, 2.4]} label="Hai đường thẳng của hệ và các nghiệm tính được">
        <Line x0={0} y0={1} m={-eps} tone="phu" />
        <Line x0={0} y0={2} m={-1} tone="nhan" />
        <Point x={dung[0]!} y={dung[1]!} r={9} tone="tot" hollow />
        <Point x={kq.kt[0]!} y={kq.kt[1]!} tone="xau" label="không chọn trụ" />
        <Point x={kq.ct[0]!} y={kq.ct[1]!} r={4} tone="chinh" />
      </Plot>
    </Demo>
  );
}
