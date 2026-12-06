import { useMemo, useState } from 'preact/hooks';
import { Plot, FunctionGraph, Polygon, Slider, Select, Demo } from '../core';
import { compileFn } from '../../../lib/expr';
import { fmt } from '../../../lib/math/format';
import { cacKhoangTren, tichPhanSo, tongLebesgue, tongRiemannDuoi } from './lib/tich-phan';

type Cach = 'riemann' | 'lebesgue';
const MAU = [
  { id: 'bp', label: 'f(x) = x²', g: 'x^2' },
  { id: 'song', label: 'f(x) = 0,5 + 0,4 sin(6x)', g: '0.5 + 0.4*sin(6*x)' },
];

/** Cùng một diện tích dưới đồ thị trên [0; 1], cắt theo hai cách: dải dọc (Riemann) và lát ngang theo mức (Lebesgue). */
export default function RiemannLebesgue() {
  const [cach, setCach] = useState<Cach>('riemann');
  const [id, setId] = useState('bp');
  const [N, setN] = useState(6);
  const M = MAU.find((m) => m.id === id) ?? MAU[0]!;
  const f = useMemo(() => compileFn(M.g), [M.g]);
  const dung = useMemo(() => tichPhanSo(f, 0, 1), [f]);
  const ymax = useMemo(() => {
    let m = 0;
    for (let i = 0; i <= 400; i++) m = Math.max(m, f(i / 400));
    return m;
  }, [f]);

  const hinh: [number, number][][] = [];
  let tong: number;
  if (cach === 'riemann') {
    tong = tongRiemannDuoi(f, 0, 1, N);
    const h = 1 / N;
    for (let i = 0; i < N; i++) {
      let m = Infinity;
      for (let j = 0; j <= 32; j++) m = Math.min(m, f(i * h + (j / 32) * h));
      hinh.push([
        [i * h, 0],
        [(i + 1) * h, 0],
        [(i + 1) * h, m],
        [i * h, m],
      ]);
    }
  } else {
    tong = tongLebesgue(f, 0, 1, N);
    const h = ymax / N;
    for (let k = 1; k <= N; k++)
      for (const [a, b] of cacKhoangTren(f, 0, 1, k * h, 800))
        hinh.push([
          [a, (k - 1) * h],
          [b, (k - 1) * h],
          [b, k * h],
          [a, k * h],
        ]);
  }

  return (
    <Demo
      title="Hai cách cắt diện tích: dải dọc và lát ngang"
      controls={
        <>
          <Select
            label="Cách chia"
            value={cach}
            options={[
              { value: 'riemann', label: 'Riemann (dải dọc)' },
              { value: 'lebesgue', label: 'Lebesgue (lát ngang)' },
            ]}
            onChange={setCach}
          />
          <Select label="Hàm" value={M.id} options={MAU.map((m) => ({ value: m.id, label: m.label }))} onChange={setId} />
          <Slider label="Số phần N" value={N} min={2} max={40} step={1} onChange={(v) => setN(Math.round(v))} format={(v) => String(Math.round(v))} />
        </>
      }
      readout={
        <>
          <p>
            {cach === 'riemann'
              ? `Riemann chia trục hoành thành ${N} khoảng bằng nhau, mỗi dải cao bằng inf của f trên khoảng: tổng dưới = ${fmt(tong, 4)}.`
              : `Lebesgue chia trục tung thành ${N} mức yₖ, cộng (bề dày mức) × λ({f > yₖ}): tổng = ${fmt(tong, 4)}.`}
          </p>
          <p>Giá trị đúng của tích phân trên [0; 1]: {fmt(dung, 4)}.</p>
        </>
      }
      note="Với lát ngang, ta chỉ cần biết “độ dài” của tập {f > y} với từng mức y, không cần tập đó là một khoảng. Vì vậy cách chia này vẫn chạy với những hàm nhảy loạn (như hàm Dirichlet), miễn các tập mức đo được."
    >
      <Plot x={[-0.03, 1.03]} y={[-0.1, Math.max(1.05, ymax + 0.1)]} label={`Diện tích dưới ${M.label}, chia ${N} phần theo cách ${cach}`}>
        {hinh.map((p, i) => (
          <Polygon key={i} points={p} tone={cach === 'riemann' ? 'chinh' : 'nhan'} opacity={0.35} />
        ))}
        <FunctionGraph f={f} domain={[0, 1]} tone="phu" />
      </Plot>
    </Demo>
  );
}
