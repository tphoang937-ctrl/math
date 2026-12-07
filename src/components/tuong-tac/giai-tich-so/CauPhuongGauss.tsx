import { useMemo, useState } from 'preact/hooks';
import { Plot, FunctionGraph, Point, Segment, Polygon, DraggablePoint, Select, Demo, KhungCho, KetQuaCho } from '../core';
import { fmt } from '../../../lib/math/format';
import { useOHam, OHamSo } from './OHam';
import { trongSoNoiSuy, bacChinhXac, tichPhanThamChieu } from './lib/tich-phan-so';

const HAM = [
  { id: 'x2', ten: 'x²', f: 'x^2' },
  { id: 'x3', ten: 'x³ + x²', f: 'x^3 + x^2' },
  { id: 'x4', ten: 'x⁴', f: 'x^4' },
  { id: 'exp', ten: 'eˣ', f: 'exp(x)' },
  { id: 'cos', ten: 'cos(2x)', f: 'cos(2*x)' },
];
const MU = ['⁰', '¹', '²', '³', '⁴', '⁵'];
const G = 1 / Math.sqrt(3);
const KHOANG_TOI_THIEU = 0.02;

/**
 * Cầu phương hai nút trên [−1; 1]: kéo hai nút, trọng số chọn để công thức đúng cho 1 và x; xem công thức
 * đúng tới bậc mấy. Hai nút ±1/√3 (Gauss) là cặp duy nhất đúng tới bậc 3.
 */
export default function CauPhuongGauss({ x1 = -0.8, x2 = 0.5, ham = 'x3' }: { x1?: number; x2?: number; ham?: string }) {
  const H0 = HAM.find((h) => h.id === ham) ?? HAM[1]!;
  const [id, setId] = useState(H0.id);
  const o = useOHam(H0.f, -1, 1, true);
  const f = o.f ?? (() => 0);
  const [u, setU] = useState(x1);
  const [v, setV] = useState(x2);

  const w = trongSoNoiSuy([u, v]);
  const bac = bacChinhXac([u, v], w);
  const Q = w[0]! * f(u) + w[1]! * f(v);
  const I = useMemo(() => tichPhanThamChieu(f, -1, 1), [f]);
  const donThuc = MU.map((_, k) => {
    const dung = k % 2 === 1 ? 0 : 2 / (k + 1);
    const q = w[0]! * u ** k + w[1]! * v ** k;
    return { k, dung, q, ok: Math.abs(q - dung) < 1e-10 };
  });

  // đường thẳng nội suy qua hai điểm (u, f(u)), (v, f(v)): công thức hai nút chính là tích phân của nó
  const fu = f(u);
  const fv = f(v);
  const p1 = (x: number) => fu + ((fv - fu) * (x - u)) / (v - u);
  const mau = Array.from({ length: 41 }, (_, i) => -1 + i / 20);
  const ys = mau.map(f).concat(mau.map(p1), [0]);
  const lo = Math.min(...ys);
  const hi = Math.max(...ys);
  const pad = 0.12 * (hi - lo || 1);

  const keo = (dat: (x: number) => void, khac: number) => (x: number) => {
    const xx = Math.max(-1, Math.min(1, x));
    if (Math.abs(xx - khac) >= KHOANG_TOI_THIEU) dat(xx);
  };

  return (
    <Demo
      title="Cầu phương hai nút và nút Gauss"
      controls={
        <>
          <Select
            label="Hàm f"
            value={id}
            options={HAM.map((h) => ({ value: h.id, label: h.ten }))}
            onChange={(k) => {
              setId(k);
              o.datChu(HAM.find((h) => h.id === k)!.f);
            }}
          />
          <OHamSo o={o} />
          <div class="tt-buttons" role="group" aria-label="Đặt nhanh hai nút">
            <button type="button" onClick={() => (setU(-G), setV(G))}>
              Nút Gauss ±1/√3
            </button>
            <button type="button" onClick={() => (setU(-1), setV(1))}>
              Nút hình thang ±1
            </button>
            <button type="button" onClick={() => (setU(-1), setV(1 / 3))}>
              Nút −1 và 1/3
            </button>
          </div>
        </>
      }
      readout={
        <KetQuaCho dang_cho={o.dangCho} loi={o.loi} co_hinh_cu={o.f !== null}>
          <p>
            Nút x₁ = {fmt(u, 4)}, x₂ = {fmt(v, 4)}; trọng số w₁; w₂ = <strong data-ket-qua="trong-so">{`${fmt(w[0]!, 4)}; ${fmt(w[1]!, 4)}`}</strong>. Độ chính xác đại số:{' '}
            <strong data-ket-qua="bac">{bac}</strong>.
          </p>
          <p>
            x₁x₂ = {fmt(u * v, 4)} (bậc ≥ 2 cần −1/3 ≈ −0,3333), x₁ + x₂ = {fmt(u + v, 4)} (bậc 3 cần thêm 0).
          </p>
          <div style={{ overflowX: 'auto' }}>
            <table class="tt-table" style={{ fontVariantNumeric: 'tabular-nums', fontSize: '0.92em' }}>
              <thead>
                <tr>
                  <th scope="col">Đơn thức</th>
                  {donThuc.map((d) => (
                    <th key={d.k} scope="col">
                      x{MU[d.k]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">∫₋₁¹</th>
                  {donThuc.map((d) => (
                    <td key={d.k}>{fmt(d.dung, 4)}</td>
                  ))}
                </tr>
                <tr>
                  <th scope="row">w₁x₁ᵏ + w₂x₂ᵏ</th>
                  {donThuc.map((d) => (
                    <td key={d.k} data-don-thuc={d.k} data-dung={d.ok ? '1' : '0'} style={{ color: d.ok ? 'var(--tot)' : 'var(--xau)' }}>
                      {fmt(d.q, 4)} {d.ok ? '✓' : '✗'}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            Với f đang chọn: w₁f(x₁) + w₂f(x₂) = <strong data-ket-qua="xap-xi">{fmt(Q, 6)}</strong>, ∫₋₁¹ f = {fmt(I, 6)}, sai số {fmt(Math.abs(Q - I), 2)}.
          </p>
        </KetQuaCho>
      }
      note="Kéo hai chấm trên trục hoành (hoặc chọn chấm rồi dùng phím mũi tên). Đường đứt là đường thẳng qua hai điểm của đồ thị; công thức hai nút bằng diện tích dưới đường thẳng đó (vùng tô). Với nút Gauss, phần thừa và phần thiếu so với đồ thị bù trừ nhau cho mọi đa thức bậc ba."
    >
      <KhungCho dang_cho={o.dangCho}>
        <Plot x={[-1.15, 1.15]} y={[lo - pad, hi + pad]} label="Đồ thị f, đường thẳng nội suy qua hai nút và diện tích xấp xỉ">
          <Polygon points={[[-1, 0], ...mau.map((x) => [x, p1(x)] as [number, number]), [1, 0]]} tone="phu" opacity={0.2} />
          <FunctionGraph f={f} domain={[-1, 1]} width={2.5} />
          <FunctionGraph f={p1} domain={[-1, 1]} tone="phu" dashed width={1.6} />
          <Segment from={[u, 0]} to={[u, fu]} tone="nhat" dashed />
          <Segment from={[v, 0]} to={[v, fv]} tone="nhat" dashed />
          <Point x={u} y={fu} r={3.5} tone="phu" />
          <Point x={v} y={fv} r={3.5} tone="phu" />
          <DraggablePoint x={u} y={0} onChange={keo(setU, v)} constrain={(x) => [Math.max(-1, Math.min(1, x)), 0]} label="Nút x₁" tone="xau" step={0.01} />
          <DraggablePoint x={v} y={0} onChange={keo(setV, u)} constrain={(x) => [Math.max(-1, Math.min(1, x)), 0]} label="Nút x₂" tone="xau" step={0.01} />
        </Plot>
      </KhungCho>
    </Demo>
  );
}
