import { useMemo, useState } from 'preact/hooks';
import { Plot, Point, Segment, DraggablePoint, Slider, Demo } from '../core';
import { fmt } from '../../../lib/math/format';
import { chanTienNghiem, diemBatDongAfin, khoangCachP, lapAnhXaAfin, type Diem } from './lib/metric';

const B: Diem = [1, 0.5];
const SUB = '₀₁₂₃₄₅₆₇₈₉';
const chiSo = (n: number) => String(n).replace(/\d/g, (c) => SUB[Number(c)]!);

/**
 * Nguyên lý ánh xạ co trên (R², d₂): T(x) = q·R(θ)·x + b (co hệ số q rồi quay góc θ, tịnh tiến b).
 * Kéo hai điểm xuất phát; cả hai quỹ đạo bị hút về cùng điểm bất động x*, khoảng cách giữa chúng giảm theo qⁿ.
 */
export default function AnhXaCo() {
  const [q, setQ] = useState(0.8);
  const [th, setTh] = useState(0.9);
  const [n, setN] = useState(10);
  const [x0, setX0] = useState<Diem>([-3, 2]);
  const [y0, setY0] = useState<Diem>([3, -2]);
  const xs = useMemo(() => lapAnhXaAfin(q, th, B, x0, n), [q, th, x0, n]);
  const ys = useMemo(() => lapAnhXaAfin(q, th, B, y0, n), [q, th, y0, n]);
  const co = q < 1;
  const xs0 = co ? diemBatDongAfin(q, th, B) : null;
  const xn = xs[n]!;
  const saiSo = xs0 ? khoangCachP(xn, xs0, 2) : NaN;
  const danhGia = co ? chanTienNghiem(q, n, khoangCachP(xs[0]!, xs[1]!, 2)) : NaN;

  return (
    <Demo
      title="Ánh xạ co và điểm bất động"
      controls={
        <>
          <Slider label="Hệ số co q" value={q} min={0.1} max={1} step={0.01} onChange={setQ} />
          <Slider label="Góc quay θ" value={th} min={0} max={3.14} step={0.01} onChange={setTh} />
          <Slider label="Số bước n" value={n} min={0} max={40} step={1} onChange={(v) => setN(Math.round(v))} format={(v) => String(Math.round(v))} />
        </>
      }
      readout={
        co && xs0 ? (
          <>
            <p>
              Điểm bất động x* ≈ ({fmt(xs0[0], 4)}; {fmt(xs0[1], 4)}). Sau n = {n} bước: d(x{chiSo(n)}, x*) = {fmt(saiSo, 4)} ≤ đánh giá
              qⁿ/(1 − q)·d(x₀, x₁) = {fmt(danhGia, 4)}.
            </p>
            <p>
              Hai quỹ đạo: d(x{chiSo(n)}, y{chiSo(n)}) = {fmt(khoangCachP(xn, ys[n]!, 2), 4)} = qⁿ·d(x₀, y₀) ={' '}
              {fmt(q ** n * khoangCachP(x0, y0, 2), 4)}.
            </p>
          </>
        ) : (
          <p>
            q = 1: T giữ nguyên khoảng cách nên không phải ánh xạ co, nguyên lý không áp dụng được.{' '}
            {th === 0
              ? 'Với θ = 0, T là phép tịnh tiến theo b: không có điểm bất động, dãy lặp chạy ra xa mãi theo hướng b.'
              : 'Với θ ≠ 0, T là phép quay góc θ quanh một điểm: điểm đó cố định nhưng dãy lặp từ điểm khác chạy vòng quanh mãi, không hội tụ.'}{' '}
            Khoảng cách giữa hai quỹ đạo không giảm: d(x{chiSo(n)}, y{chiSo(n)}) = {fmt(khoangCachP(xn, ys[n]!, 2), 4)}.
          </p>
        )
      }
      note="Đánh giá tiên nghiệm cho biết trước cần bao nhiêu bước để đạt sai số mong muốn, chỉ từ q và bước đầu tiên, không cần biết x*. Kéo q sát 1 để thấy hội tụ chậm hẳn: đó là lý do thuật toán lặp cần hệ số co nhỏ."
    >
      <Plot x={[-4, 4]} y={[-3, 3]} label="Hai quỹ đạo lặp của ánh xạ co hội tụ về điểm bất động">
        {xs.slice(1).map((p, i) => (
          <Segment key={`x${i}`} from={xs[i]!} to={p} tone="chinh" width={1.6} />
        ))}
        {ys.slice(1).map((p, i) => (
          <Segment key={`y${i}`} from={ys[i]!} to={p} tone="phu" width={1.6} />
        ))}
        {xs.map((p, i) => (
          <Point key={`px${i}`} x={p[0]} y={p[1]} tone="chinh" />
        ))}
        {ys.map((p, i) => (
          <Point key={`py${i}`} x={p[0]} y={p[1]} tone="phu" />
        ))}
        {xs0 && <Point x={xs0[0]} y={xs0[1]} tone="tot" hollow />}
        <DraggablePoint x={x0[0]} y={x0[1]} label="Điểm xuất phát x₀" onChange={(a, b) => setX0([a, b])} />
        <DraggablePoint x={y0[0]} y={y0[1]} label="Điểm xuất phát y₀" onChange={(a, b) => setY0([a, b])} />
      </Plot>
    </Demo>
  );
}
