/**
 * Mô phỏng lấy mẫu lặp từ một tổng thể đã biết (μ, σ) để thấy phân phối của x̄.
 * Dùng bộ sinh có hạt giống của môn Xác suất để kết quả tái lập được.
 */
import { createRng, sampleNormal, sampleExp, type Rng } from '../../xac-suat/lib/ngau-nhien';

export interface TongThe {
  ten: string;
  mu: number;
  sigma: number;
  /** khoảng vẽ mật độ */
  mien: [number, number];
  sinh: (rng: Rng) => number;
  matDo: (x: number) => number;
}

const SQ2PI = Math.sqrt(2 * Math.PI);
const chuan = (x: number, m: number, s: number) => Math.exp(-(((x - m) / s) ** 2) / 2) / (s * SQ2PI);

export const TONG_THE: Record<'chuan' | 'lech-phai' | 'deu' | 'hai-dinh', TongThe> = {
  chuan: {
    ten: 'Chuẩn N(50; 10²)',
    mu: 50,
    sigma: 10,
    mien: [10, 90],
    sinh: (r) => sampleNormal(r, 50, 10),
    matDo: (x) => chuan(x, 50, 10),
  },
  'lech-phai': {
    // 20 + mũ với kỳ vọng 30: μ = 50, σ = 30 (lệch phải mạnh, như thời gian chờ)
    ten: 'Lệch phải (thời gian chờ): 20 + Mũ(trung bình 30)',
    mu: 50,
    sigma: 30,
    mien: [10, 200],
    sinh: (r) => 20 + sampleExp(r, 1 / 30),
    matDo: (x) => (x < 20 ? 0 : Math.exp(-(x - 20) / 30) / 30),
  },
  deu: {
    ten: 'Đều trên [20; 80]',
    mu: 50,
    sigma: 60 / Math.sqrt(12),
    mien: [10, 90],
    sinh: (r) => 20 + 60 * r(),
    matDo: (x) => (x >= 20 && x <= 80 ? 1 / 60 : 0),
  },
  'hai-dinh': {
    // trộn đều N(35; 6²) và N(65; 6²): μ = 50, σ² = 36 + 15² = 261
    ten: 'Hai đỉnh: trộn N(35; 6²) và N(65; 6²)',
    mu: 50,
    sigma: Math.sqrt(261),
    mien: [10, 90],
    sinh: (r) => (r() < 0.5 ? sampleNormal(r, 35, 6) : sampleNormal(r, 65, 6)),
    matDo: (x) => 0.5 * chuan(x, 35, 6) + 0.5 * chuan(x, 65, 6),
  },
};

/** soLan trung bình mẫu, mỗi trung bình từ một mẫu cỡ n; xác định bởi hạt giống. */
export function layMauTrungBinh(tt: TongThe, n: number, soLan: number, seed: number): number[] {
  const rng = createRng(seed);
  const out: number[] = [];
  for (let i = 0; i < soLan; i++) {
    let s = 0;
    for (let j = 0; j < n; j++) s += tt.sinh(rng);
    out.push(s / n);
  }
  return out;
}

export interface Lop {
  tu: number;
  den: number;
  dem: number;
}

/** Chia [a; b] thành k lớp đều nhau; giá trị bằng b vào lớp cuối, ngoài [a; b] bị bỏ. */
export function chiaLop(xs: number[], a: number, b: number, k: number): Lop[] {
  const w = (b - a) / k;
  const lop: Lop[] = Array.from({ length: k }, (_, i) => ({ tu: a + i * w, den: i === k - 1 ? b : a + (i + 1) * w, dem: 0 }));
  for (const x of xs) {
    if (x < a || x > b) continue;
    const i = Math.min(k - 1, Math.floor((x - a) / w));
    lop[i]!.dem++;
  }
  return lop;
}

/** Như layMauTrungBinh nhưng giữ thêm các giá trị của mẫu cuối cùng (để vẽ). */
export function layMauLap(tt: TongThe, n: number, soLan: number, seed: number): { trungBinh: number[]; mauCuoi: number[] } {
  const rng = createRng(seed);
  const trungBinh: number[] = [];
  let mauCuoi: number[] = [];
  for (let i = 0; i < soLan; i++) {
    const mau = Array.from({ length: n }, () => tt.sinh(rng));
    trungBinh.push(mau.reduce((s, x) => s + x, 0) / n);
    if (i === soLan - 1) mauCuoi = mau;
  }
  return { trungBinh, mauCuoi };
}
