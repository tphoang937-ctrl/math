/**
 * Các mệnh đề P(n) mẫu cho minh hoạ quy nạp: kiểm tra từng n bằng số và dựng "dãy domino".
 * Có test: tests/unit/cau-truc-roi-rac/quy-nap.test.ts.
 */

export interface PresetQuyNap {
  /** P(n) dạng LaTeX */
  menh_de: string;
  /** số nguyên nhỏ nhất mà mệnh đề được phát biểu */
  n0: number;
  trai: (n: number) => number;
  phai: (n: number) => number;
  /** quan hệ giữa vế trái và vế phải */
  so_sanh: '=' | '<=' | '>' | 'nguyen-to';
  /** ghi chú hiện dưới minh hoạ */
  ghi_chu: string;
}

const tong = (n: number, f: (i: number) => number) => {
  let s = 0;
  for (let i = 1; i <= n; i++) s += f(i);
  return s;
};

function laNguyenTo(n: number) {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
}

export const PRESET_QUY_NAP: Record<string, PresetQuyNap> = {
  'tong-n': {
    menh_de: '1 + 2 + \\dots + n = \\dfrac{n(n+1)}{2}',
    n0: 1,
    trai: (n) => tong(n, (i) => i),
    phai: (n) => (n * (n + 1)) / 2,
    so_sanh: '=',
    ghi_chu: 'Bước quy nạp: cộng thêm k + 1 vào hai vế của P(k).',
  },
  'tong-binh-phuong': {
    menh_de: '1^2 + 2^2 + \\dots + n^2 = \\dfrac{n(n+1)(2n+1)}{6}',
    n0: 1,
    trai: (n) => tong(n, (i) => i * i),
    phai: (n) => (n * (n + 1) * (2 * n + 1)) / 6,
    so_sanh: '=',
    ghi_chu: 'Bước quy nạp: cộng thêm (k + 1)² rồi đặt nhân tử chung (k + 1).',
  },
  'tong-i-i1': {
    menh_de: '\\sum_{i=1}^{n} i(i+1) = \\dfrac{n(n+1)(n+2)}{3}',
    n0: 1,
    trai: (n) => tong(n, (i) => i * (i + 1)),
    phai: (n) => (n * (n + 1) * (n + 2)) / 3,
    so_sanh: '=',
    ghi_chu: 'Bước quy nạp: cộng thêm (k + 1)(k + 2) rồi đặt nhân tử chung (k + 1)(k + 2).',
  },
  'hai-mu-n': {
    menh_de: '2^n > n^2',
    n0: 5,
    trai: (n) => 2 ** n,
    phai: (n) => n * n,
    so_sanh: '>',
    ghi_chu: 'Đúng với n = 1 nhưng sai với n = 2, 3, 4; chuỗi domino chỉ chạy được khi bắt đầu từ n₀ = 5.',
  },
  'nghich-dao-binh-phuong': {
    menh_de: '\\dfrac{1}{1^2} + \\dfrac{1}{2^2} + \\dots + \\dfrac{1}{n^2} \\le 2 - \\dfrac{1}{n}',
    n0: 1,
    trai: (n) => tong(n, (i) => 1 / (i * i)),
    phai: (n) => 2 - 1 / n,
    so_sanh: '<=',
    ghi_chu: 'Bước quy nạp cần bất đẳng thức 1/(k+1)² ≤ 1/k − 1/(k+1) = 1/(k(k+1)).',
  },
  'sai-co-so': {
    menh_de: '1 + 2 + \\dots + n = \\dfrac{n^2 + n + 2}{2}',
    n0: 1,
    trai: (n) => tong(n, (i) => i),
    phai: (n) => (n * n + n + 2) / 2,
    so_sanh: '=',
    ghi_chu: 'Bước P(k) → P(k+1) chứng minh được, nhưng P(1) sai (1 ≠ 2): không quân nào đổ.',
  },
  'euler-41': {
    menh_de: 'n^2 + n + 41 \\text{ là số nguyên tố}',
    n0: 1,
    trai: (n) => n * n + n + 41,
    phai: () => 0,
    so_sanh: 'nguyen-to',
    ghi_chu: 'Đúng với n = 1, …, 39 nhưng sai với n = 40 (40² + 40 + 41 = 41²): kiểm tra nhiều trường hợp không phải là chứng minh.',
  },
};

const EPS = 1e-12;

export function kiemTra(p: PresetQuyNap, n: number) {
  const trai = p.trai(n);
  const phai = p.phai(n);
  let dung: boolean;
  switch (p.so_sanh) {
    case '=':
      dung = Math.abs(trai - phai) < EPS;
      break;
    case '<=':
      dung = trai <= phai + EPS;
      break;
    case '>':
      dung = trai > phai;
      break;
    case 'nguyen-to':
      dung = laNguyenTo(trai);
      break;
  }
  return { n, trai, phai, dung };
}

/** Các quân domino từ batDau tới den: quân n "đổ" nếu mọi quân từ batDau tới n đều đúng. */
export function dayDomino(p: PresetQuyNap, batDau: number, den: number) {
  const out: { n: number; trai: number; phai: number; dung: boolean; do: boolean }[] = [];
  let conDo = true;
  for (let n = batDau; n <= den; n++) {
    const k = kiemTra(p, n);
    conDo = conDo && k.dung;
    out.push({ ...k, do: conDo });
  }
  return out;
}
