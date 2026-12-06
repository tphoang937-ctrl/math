import { useMemo, useState } from 'preact/hooks';
import { Plot, FunctionGraph, Point, Select, Slider, Toggle, Demo } from '../core';
import { fmt } from '../../../lib/math/format';
import { lagrange, mocDeu, mocChebyshev, saiSoCucDai } from './lib/noi-suy';

const HAM: Record<string, { ten: string; f: (x: number) => number; vy: [number, number] }> = {
  runge: { ten: 'f(x) = 1/(1 + 25x²) (hàm Runge)', f: (x) => 1 / (1 + 25 * x * x), vy: [-1, 2] },
  abs: { ten: 'f(x) = |x| (không khả vi tại 0)', f: Math.abs, vy: [-0.8, 1.8] },
  sin: { ten: 'f(x) = sin(πx) (rất trơn)', f: (x) => Math.sin(Math.PI * x), vy: [-1.6, 1.6] },
};
const N_MAX = 20;

/**
 * Hiện tượng Runge: nội suy trên [−1; 1] với n + 1 mốc cách đều (đỏ) và n + 1 mốc Chebyshev (xanh).
 * Đồ thị dưới: log₁₀ sai số cực đại theo n cho cả hai loại mốc.
 */
export default function HienTuongRunge({ ham = 'runge', n = 10 }: { ham?: string; n?: number }) {
  const [h, setH] = useState(HAM[ham] ? ham : 'runge');
  const H = HAM[h]!;
  const [nn, setN] = useState(n);
  const [hienDeu, setHienDeu] = useState(true);
  const [hienCheb, setHienCheb] = useState(true);
  const xe = mocDeu(nn, -1, 1);
  const xc = mocChebyshev(nn, -1, 1);
  const pe = useMemo(() => {
    const ye = xe.map(H.f);
    return (x: number) => lagrange(xe, ye, x);
  }, [h, nn]);
  const pc = useMemo(() => {
    const yc = xc.map(H.f);
    return (x: number) => lagrange(xc, yc, x);
  }, [h, nn]);
  const ee = useMemo(() => saiSoCucDai(H.f, pe, -1, 1, 4000), [pe]);
  const ec = useMemo(() => saiSoCucDai(H.f, pc, -1, 1, 4000), [pc]);
  const duong = useMemo(
    () =>
      Array.from({ length: N_MAX - 1 }, (_, i) => {
        const m = i + 2;
        const a = mocDeu(m, -1, 1);
        const b = mocChebyshev(m, -1, 1);
        const ya = a.map(H.f);
        const yb = b.map(H.f);
        const lg = (e: number) => Math.max(-12, Math.log10(Math.max(e, 1e-12)));
        return { m, deu: lg(saiSoCucDai(H.f, (x) => lagrange(a, ya, x), -1, 1, 800)), cheb: lg(saiSoCucDai(H.f, (x) => lagrange(b, yb, x), -1, 1, 800)) };
      }),
    [h],
  );

  return (
    <Demo
      title="Hiện tượng Runge và mốc Chebyshev"
      controls={
        <>
          <Select label="Hàm" value={h} options={Object.entries(HAM).map(([v, o]) => ({ value: v, label: o.ten }))} onChange={setH} />
          <Slider label="Bậc n (số mốc n + 1)" value={nn} min={2} max={N_MAX} step={1} onChange={(v) => setN(Math.round(v))} format={(v) => String(Math.round(v))} />
          <Toggle label="Mốc cách đều" checked={hienDeu} onChange={setHienDeu} />
          <Toggle label="Mốc Chebyshev" checked={hienCheb} onChange={setHienCheb} />
        </>
      }
      readout={
        <p>
          Sai số cực đại trên [−1; 1] với n = {nn}: mốc cách đều <strong data-ket-qua="sai-so-deu">{fmt(ee, 3)}</strong>, mốc Chebyshev{' '}
          <strong data-ket-qua="sai-so-cheb">{fmt(ec, 3)}</strong>.
        </p>
      }
      note="Mốc Chebyshev xₖ = cos((2k + 1)π/(2n + 2)) dồn về hai đầu đoạn. Với hàm Runge, mốc đều cho sai số tăng vọt ở gần hai đầu khi n tăng, mốc Chebyshev cho sai số giảm. Đồ thị dưới: trục tung là log₁₀ của sai số cực đại (−3 nghĩa là sai khoảng 10⁻³)."
    >
      <Plot x={[-1.05, 1.05]} y={H.vy} label="Hàm và hai đa thức nội suy trên [−1; 1]">
        <FunctionGraph f={H.f} tone="nhat" width={4} />
        {hienDeu && <FunctionGraph f={pe} tone="xau" width={2} samples={1200} />}
        {hienCheb && <FunctionGraph f={pc} tone="tot" width={2} samples={1200} />}
        {hienDeu && xe.map((x, i) => <Point key={`e${i}`} x={x} y={H.f(x)} r={3.5} tone="xau" />)}
        {hienCheb && xc.map((x, i) => <Point key={`c${i}`} x={x} y={H.f(x)} r={3.5} tone="tot" hollow />)}
      </Plot>
      <Plot x={[1, N_MAX + 1]} y={[-12.5, 2.5]} height={220} label="log₁₀ sai số cực đại theo bậc n" xLabel="n" yLabel="log₁₀ sai số">
        {duong.map((d) => (
          <g key={d.m}>
            <Point x={d.m} y={d.deu} r={d.m === nn ? 5 : 3} tone="xau" />
            <Point x={d.m} y={d.cheb} r={d.m === nn ? 5 : 3} tone="tot" hollow />
          </g>
        ))}
      </Plot>
    </Demo>
  );
}
