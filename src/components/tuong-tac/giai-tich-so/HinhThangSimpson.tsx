import { useMemo, useState } from "preact/hooks";
import {
  Plot,
  FunctionGraph,
  Polygon,
  Point,
  Segment,
  Select,
  Slider,
  Demo,
  KhungCho,
  KetQuaCho,
} from "../core";
import { useOHam, OHamSo, MAU_NUT_HAM } from "./OHam";
import { fmt } from "../../../lib/math/format";
import {
  hinhThang,
  simpson,
  gaussLegendre,
  bacHoiTu,
} from "./lib/tich-phan-so";

const PRESET = [
  { id: "sin", ten: "sin x trên [0; π]", f: "sin(x)", a: 0, b: Math.PI },
  { id: "gauss", ten: "e^(−x²) trên [0; 1,2]", f: "exp(-x^2)", a: 0, b: 1.2 },
  {
    id: "arctan",
    ten: "4/(1 + x²) trên [0; 1] (bằng π)",
    f: "4/(1+x^2)",
    a: 0,
    b: 1,
  },
  {
    id: "can",
    ten: "√x trên [0; 1] (đạo hàm vô hạn tại 0)",
    f: "sqrt(x)",
    a: 0,
    b: 1,
  },
  {
    id: "bac-ba",
    ten: "x³ − x trên [0; 2] (Simpson đúng tuyệt đối)",
    f: "x^3 - x",
    a: 0,
    b: 2,
  },
];

/** Giữ tên cũ cho test: mẫu biểu thức của từng nút ký hiệu. */
export const MAU_NUT = MAU_NUT_HAM;

/** Giá trị tham chiếu: Gauss–Legendre 5 điểm trên 200 đoạn con. */
function thamChieu(f: (x: number) => number, a: number, b: number) {
  const m = 200;
  const h = (b - a) / m;
  let s = 0;
  for (let i = 0; i < m; i++)
    s += gaussLegendre(f, a + i * h, a + (i + 1) * h, 5);
  return s;
}

type QuyTac = "hinh-thang" | "simpson";

/**
 * Công thức hình thang và Simpson: hình thang / cung parabol phủ dưới đồ thị, giá trị và sai số;
 * đồ thị dưới là log₁₀ sai số theo log₁₀ h (độ dốc 2 và 4).
 */
export default function HinhThangSimpson({
  preset = "sin",
  n = 4,
  quy_tac = "hinh-thang",
}: {
  preset?: string;
  n?: number;
  quy_tac?: QuyTac;
}) {
  const P0 = PRESET.find((p) => p.id === preset) ?? PRESET[0]!;
  const [id, setId] = useState(P0.id);
  const P = PRESET.find((p) => p.id === id)!;
  const { a, b } = P;
  const o = useOHam(P0.f, a, b);
  const f = o.f ?? ((_: number) => 0);
  const [nn, setN] = useState(n);
  const [qt, setQt] = useState<QuyTac>(quy_tac);

  const I = useMemo(() => thamChieu(f, a, b), [f, a, b]);
  const gt = qt === "simpson" ? simpson(f, a, b, nn) : hinhThang(f, a, b, nn);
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
      return {
        lh: Math.log10((b - a) / m),
        ht: lg(Math.abs(hinhThang(f, a, b, m) - I)),
        sp: lg(Math.abs(simpson(f, a, b, m) - I)),
      };
    });
  }, [f, a, b, I]);
  /** bậc ước lượng giữa n = 8 và n = 16 (trước khi sai số làm tròn chiếm ưu thế) */
  const bac = (key: "ht" | "sp") =>
    bacHoiTu(10 ** duong[2]![key], 10 ** duong[3]![key]);

  const manh = [];
  for (let i = 0; i < nn; i++) {
    if (qt === "hinh-thang") {
      const x0 = a + i * h;
      manh.push(
        <g key={i} data-manh={i}>
          <Polygon
            points={[
              [x0, 0],
              [x0, ys[i]!],
              [x0 + h, ys[i + 1]!],
              [x0 + h, 0],
            ]}
            tone="phu"
            opacity={0.25}
          />
          <Segment
            from={[x0, ys[i]!]}
            to={[x0 + h, ys[i + 1]!]}
            tone="phu"
            width={1.6}
          />
        </g>,
      );
    } else if (i % 2 === 0) {
      const x0 = a + i * h;
      const [y0, y1, y2] = [ys[i]!, ys[i + 1]!, ys[i + 2]!];
      const parabol = (x: number) => {
        const t = (x - x0) / h;
        return (
          (y0 * (t - 1) * (t - 2)) / 2 -
          y1 * t * (t - 2) +
          (y2 * t * (t - 1)) / 2
        );
      };
      const diem: [number, number][] = [[x0, 0]];
      for (let j = 0; j <= 16; j++)
        diem.push([x0 + (2 * h * j) / 16, parabol(x0 + (2 * h * j) / 16)]);
      diem.push([x0 + 2 * h, 0]);
      manh.push(
        <g key={i} data-manh={i / 2}>
          <Polygon points={diem} tone="tot" opacity={0.25} />
          <FunctionGraph
            f={parabol}
            domain={[x0, x0 + 2 * h]}
            tone="tot"
            width={1.6}
          />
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
              o.datChu(Q.f);
            }}
          />
          <OHamSo o={o} />
          <Select
            label="Công thức"
            value={qt}
            options={[
              { value: "hinh-thang", label: "Hình thang" },
              { value: "simpson", label: "Simpson" },
            ]}
            onChange={(v) => setQt(v as QuyTac)}
          />
          <Slider
            label="Số đoạn chia n"
            value={nn}
            min={2}
            max={32}
            step={2}
            onChange={(v) => setN(2 * Math.round(v / 2))}
            format={(v) => String(2 * Math.round(v / 2))}
          />
        </>
      }
      readout={
        <KetQuaCho dang_cho={o.dangCho} loi={o.loi} co_hinh_cu={o.f !== null}>
          <p>
            {qt === "simpson" ? "Simpson" : "Hình thang"} với n = {nn} (h ={" "}
            {fmt(h, 4)}): <strong data-ket-qua="gia-tri">{fmt(gt, 6)}</strong>.
            Giá trị tham chiếu {fmt(I, 10)}, sai số{" "}
            <strong data-ket-qua="sai-so">{fmt(Math.abs(gt - I), 3)}</strong>.
          </p>
          <p>
            Bậc ước lượng từ đồ thị dưới (n = 8 → 16): hình thang{" "}
            <strong data-ket-qua="bac-hinh-thang">{fmt(bac("ht"), 2)}</strong>,
            Simpson{" "}
            <strong data-ket-qua="bac-simpson">{fmt(bac("sp"), 2)}</strong>.
          </p>
        </KetQuaCho>
      }
      note="Đồ thị dưới: trục hoành log₁₀ h, trục tung log₁₀ sai số; chấm đỏ là hình thang, chấm xanh là Simpson (n = 2, 4, …, 256). Đường thẳng dốc 2 nghĩa là chia đôi h thì sai số giảm 4 lần; dốc 4 nghĩa là giảm 16 lần. Sai số dưới 10⁻¹⁵ là mức làm tròn của máy."
    >
      <KhungCho dang_cho={o.dangCho}>
        <Plot
          x={[a - 0.05 * (b - a), b + 0.05 * (b - a)]}
          y={vy}
          label="Diện tích xấp xỉ dưới đồ thị"
        >
          {manh}
          <FunctionGraph f={f} width={2.5} />
          {ys.map((y, i) => (
            <Point key={i} x={a + i * h} y={y} r={3} tone="chinh" />
          ))}
        </Plot>
        <Plot
          x={[Math.log10((b - a) / 300), Math.log10((b - a) / 1.6)]}
          y={[-16.5, 1]}
          height={220}
          label="log₁₀ sai số theo log₁₀ h"
          xLabel="log₁₀ h"
          yLabel="log₁₀ sai số"
        >
          {duong.map((d) => (
            <g key={d.lh}>
              <Point x={d.lh} y={d.ht} r={3.5} tone="xau" />
              <Point x={d.lh} y={d.sp} r={3.5} tone="tot" hollow />
            </g>
          ))}
        </Plot>
      </KhungCho>
    </Demo>
  );
}
