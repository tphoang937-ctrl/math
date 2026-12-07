/**
 * Ô nhập hàm f(x) dùng chung cho các minh hoạ chương 5 (đạo hàm số, tích phân số):
 * phân tích biểu thức (src/lib/expr.ts), hàng nút ký hiệu, giữ hàm hợp lệ gần nhất khi gõ dở.
 * Test: tests/unit/giai-tich-so/o-ham.test.tsx
 */
import { useMemo, useRef, useState } from "preact/hooks";
import type { RefObject } from "preact";
import { BanPhimKyHieu, KY_HIEU, useHopLeGanNhat, type KyHieu } from "../core";
import { compileFn } from "../../../lib/expr";

type Ham = (x: number) => number;

const k = (
  nhan: string,
  chen: string,
  ten: string,
  con_tro?: number,
): KyHieu => ({ nhan, chen, ten, con_tro });

/** Nút ký hiệu: chỉ những chuỗi mà src/lib/expr.ts chấp nhận. */
export const NUT_HAM: KyHieu[] = [
  KY_HIEU.luyThua,
  KY_HIEU.canMay,
  k("sin", "sin()", "Chèn hàm sin()", 4),
  k("cos", "cos()", "Chèn hàm cos()", 4),
  k("eˣ", "exp()", "Chèn hàm mũ exp()", 4),
  k("ln", "ln()", "Chèn logarit tự nhiên ln()", 3),
  k("π", "pi", "Chèn số pi"),
  KY_HIEU.phanSo,
  KY_HIEU.moNgoac,
  KY_HIEU.dongNgoac,
];

/** Một biểu thức mẫu dùng mỗi nút (để test rằng nút chèn chuỗi hợp lệ). */
export const MAU_NUT_HAM: Record<string, string> = {
  "^": "x^2",
  "sqrt()": "sqrt(x)",
  "sin()": "sin(x)",
  "cos()": "cos(x)",
  "exp()": "exp(x)",
  "ln()": "ln(x)",
  pi: "pi*x",
  "/": "1/(1+x)",
  "(": "(x+1)",
  ")": "(x+1)",
};

/** Đọc biểu thức; hàm phải cho số hữu hạn tại 9 điểm cách đều trên [a; b] (kể cả hai đầu mút nếu `dau_mut`). */
export function docHam(
  s: string,
  a: number,
  b: number,
  dau_mut = false,
): { f: Ham } | { loi: string } {
  let f: Ham;
  try {
    f = compileFn(s);
  } catch (e) {
    return { loi: (e as Error).message };
  }
  const tu = dau_mut ? 0 : 1;
  const den = dau_mut ? 8 : 7;
  for (let i = tu; i <= den; i++) {
    if (!Number.isFinite(f(a + ((b - a) * i) / 8)))
      return {
        loi: "Hàm không xác định (hoặc vô hạn) tại một điểm của đoạn đang xét.",
      };
  }
  return { f };
}

export interface OHam {
  chu: string;
  datChu: (s: string) => void;
  /** hàm của biểu thức hợp lệ gần nhất (null nếu chưa từng hợp lệ) */
  f: Ham | null;
  dangCho: boolean;
  loi: string | null;
  ref: RefObject<HTMLInputElement | null>;
}

export function useOHam(
  ban_dau: string,
  a: number,
  b: number,
  dau_mut = false,
): OHam {
  const [chu, datChu] = useState(ban_dau);
  const ket = useMemo(() => docHam(chu, a, b, dau_mut), [chu, a, b, dau_mut]);
  const { giaTri: f, dangCho } = useHopLeGanNhat("f" in ket ? ket.f : null);
  const ref = useRef<HTMLInputElement>(null);
  return { chu, datChu, f, dangCho, loi: "loi" in ket ? ket.loi : null, ref };
}

/** Ô nhập f(x) kèm hàng nút ký hiệu chiếm trọn một hàng ngay dưới. */
export function OHamSo({ o, nhan = "f(x) =" }: { o: OHam; nhan?: string }) {
  return (
    <>
      <label class="tt-number">
        <span>{nhan}</span>
        <input
          ref={o.ref}
          data-o="ham"
          type="text"
          value={o.chu}
          spellcheck={false}
          aria-invalid={o.dangCho}
          onInput={(e) => o.datChu((e.target as HTMLInputElement).value)}
        />
      </label>
      <BanPhimKyHieu
        ky_hieu={NUT_HAM}
        o_nhap={o.ref}
        nhan={`Chèn ký hiệu vào biểu thức ${nhan.replace(/\s*=\s*$/, "")}`}
      />
    </>
  );
}
