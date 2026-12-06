import { useMemo, useRef, useState } from 'preact/hooks';
import { Plot, FunctionGraph, Polygon, Point, Segment, Select, Slider, Demo, BanPhimKyHieu, KY_HIEU, type KyHieu } from '../core';
import { compileFn } from '../../../lib/expr';
import { fmt } from '../../../lib/math/format';
import { hinhThang, simpson, gaussLegendre, bacHoiTu } from './lib/tich-phan-so';

const PRESET = [
  { id: 'sin', ten: 'sin x trên [0; π]', f: 'sin(x)', a: 0, b: Math.PI },
  { id: 'gauss', ten: 'e^(−x²) trên [0; 1,2]', f: 'exp(-x^2)', a: 0, b: 1.2 },
  { id: 'arctan', ten: '4/(1 + x²) trên [0; 1] (bằng π)', f: '4/(1+x^2)', a: 0, b: 1 },
  { id: 'can', ten: '√x trên [0; 1] (đạo hàm vô hạn tại 0)', f: 'sqrt(x)', a: 0, b: 1 },
  { id: 'bac-ba', ten: 'x³ − x trên [0; 2] (Simpson đúng tuyệt đối)', f: 'x^3 - x', a: 0, b: 2 },
];

/** Nút ký hiệu cho ô nhập hàm (cú pháp src/lib/expr.ts) và một biểu thức mẫu dùng mỗi nút (để test). */
const k = (nhan: string, chen: string, ten: string, con_tro?: number): KyHieu => ({ nhan, chen, ten, con_tro });
const NUT: KyHieu[] = [
  KY_HIEU.luyThua,
  KY_HIEU.canMay,
  k('sin', 'sin()', 'Chèn hàm sin()', 4),
  k('cos', 'cos()', 'Chèn hàm cos()', 4),
  k('eˣ', 'exp()', 'Chèn hàm mũ exp()', 4),
  k('ln', 'ln()', 'Chèn logarit tự nhiên ln()', 3),
  k('π', 'pi', 'Chèn số pi'),
  KY_HIEU.phanSo,
  KY_HIEU.moNgoac,
  KY_HIEU.dongNgoac,
];
export const MAU_NUT: Record<string, string> = {
  '^': 'x^2',
  'sqrt()': 'sqrt(x)',
  'sin()': 'sin(x)',
  'cos()': 'cos(x)',
  'exp()': 'exp(x)',
  'ln()': 'ln(x)',
  pi: 'pi*x',
  '/': '1/(1+x)',
  '(': '(x+1)',
  ')': '(x+1)',
};

/** Đọc biểu thức; trả về null nếu chưa hợp lệ hoặc không cho số hữu hạn trên lưới thử của [a; b]. */
function docHam(s: string, a: number, b: number): ((x: number) => number) | null {
  try {
    const f = compileFn(s);
    for (let i = 1; i < 8; i++) if (!Number.isFinite(f(a + ((b - a) * i) / 8))) return null;
    return f;
  } catch {
    return null;
  }
}

/** Giá trị tham chiếu: Gauss–Legendre 5 điểm trên 200 đoạn con. */
function thamChieu(f: (x: number) => number, a: number, b: number) {
  const m = 200;
  const h = (b - a) / m;
  let s = 0;
  for (let i = 0; i < m; i++) s += gaussLegendre(f, a + i * h, a + (i + 1) * h, 5);
  return s;
}

type QuyTac = 'hinh-thang' | 'simpson';

/**
 * Công thức hình thang và Simpson: hình thang / cung parabol phủ dưới đồ thị, giá trị và sai số;
 * đồ thị dưới là log₁₀ sai số theo log₁₀ h (độ dốc 2 và 4).
 */
export default function HinhThangSimpson({ preset = 'sin', n = 4, quy_tac = 'hinh-thang' }: { preset?: string; n?: number; quy_tac?: QuyTac }) {
  const P0 = PRESET.find((p) => p.id === preset) ?? PRESET[0]!;
  const [id, setId] = useState(P0.id);
  const P = PRESET.find((p) => p.id === id)!;
  const { a, b } = P;
  const [chu, setChu] = useState(P0.f);
  const [f, setF] = useState<(x: number) => number>(() => compileFn(P0.f));
  const [hopLe, setHopLe] = useState(true);
  const [nn, setN] = useState(n);
  const [qt, setQt] = useState<QuyTac>(quy_tac);
  const o = useRef<HTMLInputElement>(null);

  const go = (s: string) => {
    setChu(s);
    const g = docHam(s, a, b);
    setHopLe(!!g);
    if (g) setF(() => g);
  };

  const I = useMemo(() => thamChieu(f, a, b), [f, a, b]);
  const gt = qt === 'simpson' ? simpson(f, a, b, nn) : hinhThang(f, a, b, nn);
  const h = (b - a) / nn;
  const ys = Array.from({ length: nn + 1 }, (_, i) => f(a + i * h));
  const lo = Math.min(0, ...ys);
  const hi = Math.max(0, ...ys);
  const pad = 0.15 * (hi - lo || 1);
  const vy: [number, number] = [lo - pad, hi + pad];

  const duong = useMemo(() => {
    const ds = [2, 4, 8, 16, 32, 64, 128, 256];
    return ds.map((m) => {
      const lg = (e: number) => Math.log10(Math.max(e, 1e-16));
      return { lh: Math.log10((b - a) / m), ht: lg(Math.abs(hinhThang(f, a, b, m) - I)), sp: lg(Math.abs(simpson(f, a, b, m) - I)) };
    });
  }, [f, a, b, I]);
  /** bậc ước lượng giữa n = 8 và n = 16 (trước khi sai số làm tròn chiếm ưu thế) */
  const bac = (key: 'ht' | 'sp') => bacHoiTu(10 ** duong[2]![key], 10 ** duong[3]![key]);

  const manh = [];
  for (let i = 0; i < nn; i++) {
    if (qt === 'hinh-thang') {
      const x0 = a + i * h;
      manh.push(
        <g key={i} data-manh={i}>
          <Polygon points={[[x0, 0], [x0, ys[i]!], [x0 + h, ys[i + 1]!], [x0 + h, 0]]} tone="phu" opacity={0.25} />
          <Segment from={[x0, ys[i]!]} to={[x0 + h, ys[i + 1]!]} tone="phu" width={1.6} />
        </g>,
      );
    } else if (i % 2 === 0) {
      const x0 = a + i * h;
      const [y0, y1, y2] = [ys[i]!, ys[i + 1]!, ys[i + 2]!];
      const parabol = (x: number) => {
        const t = (x - x0) / h;
        return (y0 * (t - 1) * (t - 2)) / 2 - y1 * t * (t - 2) + (y2 * t * (t - 1)) / 2;
      };
      const diem: [number, number][] = [[x0, 0]];
      for (let j = 0; j <= 16; j++) diem.push([x0 + (2 * h * j) / 16, parabol(x0 + (2 * h * j) / 16)]);
      diem.push([x0 + 2 * h, 0]);
      manh.push(
        <g key={i} data-manh={i / 2}>
          <Polygon points={diem} tone="tot" opacity={0.25} />
          <FunctionGraph f={parabol} domain={[x0, x0 + 2 * h]} tone="tot" width={1.6} />
        </g>,
      );
    }
  }

  return (
    <Demo
      title="Công thức hình thang và công thức Simpson"
      controls={
        <>
          <Select
            label="Ví dụ"
            value={id}
            options={PRESET.map((p) => ({ value: p.id, label: p.ten }))}
            onChange={(v) => {
              const Q = PRESET.find((p) => p.id === v)!;
              setId(v);
              setChu(Q.f);
              setHopLe(true);
              setF(() => compileFn(Q.f));
            }}
          />
          <label class="tt-number">
            <span>f(x) =</span>
            <input ref={o} data-o="ham" type="text" value={chu} spellcheck={false} aria-invalid={!hopLe} onInput={(e) => go((e.target as HTMLInputElement).value)} />
          </label>
          <BanPhimKyHieu ky_hieu={NUT} o_nhap={o} nhan="Chèn ký hiệu vào biểu thức f(x)" />
          <Select label="Công thức" value={qt} options={[{ value: 'hinh-thang', label: 'Hình thang' }, { value: 'simpson', label: 'Simpson' }]} onChange={(v) => setQt(v as QuyTac)} />
          <Slider label="Số đoạn chia n" value={nn} min={2} max={32} step={2} onChange={(v) => setN(2 * Math.round(v / 2))} format={(v) => String(2 * Math.round(v / 2))} />
        </>
      }
      readout={
        <>
          {!hopLe && <p class="tt-note">Biểu thức chưa hoàn chỉnh: đang giữ hình của biểu thức hợp lệ gần nhất.</p>}
          <p>
            {qt === 'simpson' ? 'Simpson' : 'Hình thang'} với n = {nn} (h = {fmt(h, 4)}): <strong data-ket-qua="gia-tri">{fmt(gt, 6)}</strong>. Giá trị tham chiếu {fmt(I, 10)}, sai số{' '}
            <strong data-ket-qua="sai-so">{fmt(Math.abs(gt - I), 3)}</strong>.
          </p>
          <p>
            Bậc ước lượng từ đồ thị dưới (n = 8 → 16): hình thang <strong data-ket-qua="bac-hinh-thang">{fmt(bac('ht'), 2)}</strong>, Simpson{' '}
            <strong data-ket-qua="bac-simpson">{fmt(bac('sp'), 2)}</strong>.
          </p>
        </>
      }
      note="Đồ thị dưới: trục hoành log₁₀ h, trục tung log₁₀ sai số; chấm đỏ là hình thang, chấm xanh là Simpson (n = 2, 4, …, 256). Đường thẳng dốc 2 nghĩa là chia đôi h thì sai số giảm 4 lần; dốc 4 nghĩa là giảm 16 lần. Sai số dưới 10⁻¹⁵ là mức làm tròn của máy."
    >
      <Plot x={[a - 0.05 * (b - a), b + 0.05 * (b - a)]} y={vy} label="Diện tích xấp xỉ dưới đồ thị">
        {manh}
        <FunctionGraph f={f} width={2.5} />
        {ys.map((y, i) => (
          <Point key={i} x={a + i * h} y={y} r={3} tone="chinh" />
        ))}
      </Plot>
      <Plot x={[Math.log10((b - a) / 300), Math.log10((b - a) / 1.6)]} y={[-16.5, 1]} height={220} label="log₁₀ sai số theo log₁₀ h" xLabel="log₁₀ h" yLabel="log₁₀ sai số">
        {duong.map((d) => (
          <g key={d.lh}>
            <Point x={d.lh} y={d.ht} r={3.5} tone="xau" />
            <Point x={d.lh} y={d.sp} r={3.5} tone="tot" hollow />
          </g>
        ))}
      </Plot>
    </Demo>
  );
}
