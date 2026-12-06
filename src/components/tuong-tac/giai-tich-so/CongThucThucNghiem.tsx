import { useMemo, useState } from 'preact/hooks';
import { Plot, FunctionGraph, DraggablePoint, Segment, Select, Demo } from '../core';
import { fmt } from '../../../lib/math/format';
import { bptt, heChuan, tongBinhPhuong, khopMu, khopLuyThua } from './lib/binh-phuong-toi-thieu';

type Diem = [number, number];
interface BoDuLieu {
  id: string;
  ten: string;
  diem: Diem[];
  /** mô hình dạng mũ dùng y − doi (ví dụ nhiệt độ phòng) */
  doi?: number;
  vx: [number, number];
  vy: [number, number];
}
const BO: BoDuLieu[] = [
  { id: 'don-gian', ten: '4 điểm (0; 1), (1; 3), (2; 4), (3; 4)', diem: [[0, 1], [1, 3], [2, 4], [3, 4]], vx: [-0.5, 3.5], vy: [-0.5, 5.5] },
  { id: 'ca-phe', ten: 'Nhiệt độ cốc cà phê theo phút (phòng 25 °C)', diem: [[3, 85], [5, 80], [8, 72], [10, 66], [12, 59], [15, 49]], doi: 25, vx: [0, 17], vy: [25, 100] },
  { id: 'san-luong', ten: 'Sản lượng áo theo ngày (dao động)', diem: [[1, 65], [3, 76], [5, 58], [7, 25], [9, 32], [11, 40], [13, 45], [15, 55], [17, 58], [19, 62], [21, 50]], vx: [0, 22], vy: [10, 90] },
  { id: 'luy-thua', ten: 'Dữ liệu gần y = 2x^1,5', diem: [[0.5, 0.8], [1, 2.1], [2, 5.4], [3, 10.6], [4, 15.8], [5, 22.6]], vx: [0, 5.5], vy: [-1, 25] },
];

type Dang = 'tuyen-tinh' | 'bac-hai' | 'mu' | 'luy-thua' | 'sin';
const TEN_DANG: Record<Dang, string> = {
  'tuyen-tinh': 'y = a + bx',
  'bac-hai': 'y = a + bx + cx²',
  mu: 'y = (dời) + A·e^(Bx), tuyến tính hoá bằng ln',
  'luy-thua': 'y = a·x^b, tuyến tính hoá bằng ln–ln',
  sin: 'y = a·sin x + b',
};

/** Khớp mô hình theo bình phương tối thiểu; trả về hàm, chuỗi công thức và hệ chuẩn (nếu tuyến tính theo hệ số). */
function khop(dang: Dang, xs: number[], ys: number[], doi: number) {
  const s = (v: number) => fmt(v, 4);
  const dau = (v: number) => (v < 0 ? ` − ${s(-v)}` : ` + ${s(v)}`);
  if (dang === 'tuyen-tinh' || dang === 'bac-hai' || dang === 'sin') {
    const coSo = dang === 'sin' ? [Math.sin, () => 1] : dang === 'tuyen-tinh' ? [() => 1, (x: number) => x] : [() => 1, (x: number) => x, (x: number) => x * x];
    const c = bptt(xs, ys, coSo);
    const f = (x: number) => coSo.reduce((t, g, j) => t + c[j]! * g(x), 0);
    const ct =
      dang === 'sin'
        ? `y = ${s(c[0]!)}·sin x${dau(c[1]!)}`
        : dang === 'tuyen-tinh'
          ? `y = ${s(c[0]!)}${dau(c[1]!)}x`
          : `y = ${s(c[0]!)}${dau(c[1]!)}x${dau(c[2]!)}x²`;
    return { f, ct, he: heChuan(xs, ys, coSo) };
  }
  if (dang === 'mu') {
    const ok = ys.every((y) => y - doi > 0);
    if (!ok) return null;
    const { a, b } = khopMu(xs, ys.map((y) => y - doi));
    return { f: (x: number) => doi + a * Math.exp(b * x), ct: `y = ${doi ? `${s(doi)} + ` : ''}${s(a)}·e^(${s(b)}x)`, he: null };
  }
  if (!xs.every((x) => x > 0) || !ys.every((y) => y > 0)) return null;
  const { a, b } = khopLuyThua(xs, ys);
  return { f: (x: number) => a * x ** b, ct: `y = ${s(a)}·x^${s(b)}`, he: null };
}

/**
 * Công thức thực nghiệm: chọn dạng hàm, kéo điểm dữ liệu theo chiều dọc, xem đường khớp theo bình phương
 * tối thiểu, các đoạn sai lệch, tổng bình phương và hệ phương trình chuẩn.
 */
export default function CongThucThucNghiem({ preset = 'don-gian', dang = 'tuyen-tinh' }: { preset?: string; dang?: Dang }) {
  const B0 = BO.find((b) => b.id === preset) ?? BO[0]!;
  const [id, setId] = useState(B0.id);
  const B = BO.find((b) => b.id === id)!;
  const [diem, setDiem] = useState<Diem[]>(B0.diem);
  const [d, setD] = useState<Dang>(dang);
  const xs = diem.map((p) => p[0]);
  const ys = diem.map((p) => p[1]);
  const doi = d === 'mu' ? (B.doi ?? 0) : 0;
  const kq = useMemo(() => khop(d, xs, ys, doi), [diem, d, doi]);
  const sse = kq ? tongBinhPhuong(xs, ys, kq.f) : NaN;

  return (
    <Demo
      title="Bình phương tối thiểu và công thức thực nghiệm"
      controls={
        <>
          <Select
            label="Dữ liệu"
            value={id}
            options={BO.map((b) => ({ value: b.id, label: b.ten }))}
            onChange={(v) => {
              setId(v);
              setDiem(BO.find((b) => b.id === v)!.diem);
            }}
          />
          <Select label="Dạng hàm" value={d} options={(Object.keys(TEN_DANG) as Dang[]).map((k) => ({ value: k, label: TEN_DANG[k] }))} onChange={(v) => setD(v as Dang)} />
        </>
      }
      readout={
        kq ? (
          <>
            <p>
              <strong data-ket-qua="cong-thuc">{kq.ct}</strong>
            </p>
            <p>
              Tổng bình phương sai lệch S = Σ(yᵢ − f(xᵢ))² = <strong data-ket-qua="tong-binh-phuong">{fmt(sse, 4)}</strong>
            </p>
            {kq.he && (
              <p>
                Hệ chuẩn:{' '}
                {kq.he.A.map((h, i) => (
                  <span key={i} style={{ display: 'block', fontFamily: 'var(--font-mono)' }}>
                    {h.map((v) => fmt(v, 4)).join('  ')} | {fmt(kq.he!.b[i]!, 4)}
                  </span>
                ))}
              </p>
            )}
            {!kq.he && <p>Dạng phi tuyến: khớp đường thẳng cho dữ liệu đã lấy ln, nên S ở đây chưa chắc nhỏ nhất theo nghĩa của dữ liệu gốc.</p>}
          </>
        ) : (
          <p data-ket-qua="cong-thuc">Dạng này cần dữ liệu dương (sau khi trừ phần dời) để lấy logarit.</p>
        )
      }
      note="Kéo các điểm theo chiều dọc. Đoạn đỏ là sai lệch yᵢ − f(xᵢ); bình phương tối thiểu chọn hệ số làm tổng bình phương các đoạn đó nhỏ nhất. Thử cùng dữ liệu với nhiều dạng hàm và so S."
    >
      <Plot x={B.vx} y={B.vy} label="Dữ liệu và đường khớp bình phương tối thiểu">
        {kq && <FunctionGraph f={kq.f} width={2.5} />}
        {kq && diem.map((p, i) => <Segment key={`s${i}`} from={[p[0], p[1]]} to={[p[0], kq.f(p[0])]} tone="xau" width={2} />)}
        {diem.map((p, i) => (
          <DraggablePoint
            key={i}
            x={p[0]}
            y={p[1]}
            label={`Điểm dữ liệu thứ ${i + 1}`}
            constrain={(_, y) => [p[0], Math.min(B.vy[1], Math.max(B.vy[0], y))]}
            onChange={(_, y) => setDiem(diem.map((q, j) => (j === i ? [q[0], y] : q)))}
          />
        ))}
      </Plot>
    </Demo>
  );
}
