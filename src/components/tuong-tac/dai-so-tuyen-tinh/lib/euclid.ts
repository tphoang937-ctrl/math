/**
 * Không gian Euclid ℝⁿ: tích vô hướng, chuẩn, góc, phép chiếu trực giao, Gram–Schmidt,
 * bình phương tối thiểu và hồi quy tuyến tính.
 * Bản số thực (number) cho minh hoạ kéo thả; bản phân số (…PS) để hiện kết quả chính xác như khi làm tay.
 */
import { cong, tru, nhan, chia, laKhong, KHONG, type PhanSo } from './phan-so';
import { chuyenVi, nhanMaTran, nghichDao, type MaTran } from './ma-tran';

export type V = number[];

const EPS = 1e-10;

/** ⟨x, y⟩ = Σ wᵢxᵢyᵢ (mặc định mọi trọng số wᵢ = 1: tích vô hướng chính tắc). */
export function tichVoHuong(x: V, y: V, w?: V): number {
  return x.reduce((s, xi, i) => s + (w ? w[i]! : 1) * xi * y[i]!, 0);
}

export const chuan = (x: V, w?: V) => Math.sqrt(tichVoHuong(x, x, w));

const tru2 = (x: V, y: V) => x.map((xi, i) => xi - y[i]!);
const nhanSo = (k: number, x: V) => x.map((xi) => k * xi);

/** Góc θ ∈ [0; π] giữa hai vectơ khác không; NaN nếu có vectơ không. */
export function gocGiua(x: V, y: V, w?: V): number {
  const nx = chuan(x, w);
  const ny = chuan(y, w);
  if (nx < EPS || ny < EPS) return NaN;
  const c = Math.min(1, Math.max(-1, tichVoHuong(x, y, w) / (nx * ny)));
  // làm tròn để hai vectơ cùng phương cho góc đúng 0 hoặc π
  if (1 - c < 1e-12) return 0;
  if (1 + c < 1e-12) return Math.PI;
  return Math.acos(c);
}

/**
 * Chiếu x lên đường thẳng sinh bởi a ≠ 0:
 * hình chiếu = (⟨x, a⟩ / ⟨a, a⟩)·a, phần vuông góc = x − hình chiếu,
 * độ dài có dấu = ⟨x, a⟩ / ‖a‖ (âm khi góc giữa x và a tù).
 */
export function chieuLenVecto(x: V, a: V, w?: V) {
  const aa = tichVoHuong(a, a, w);
  if (aa < EPS) throw new Error('Không chiếu lên vectơ không được');
  const xa = tichVoHuong(x, a, w);
  const heSo = xa / aa;
  const hinhChieu = nhanSo(heSo, a).map((t) => t + 0);
  return { heSo, hinhChieu, vuongGoc: tru2(x, hinhChieu).map((t) => t + 0), doDaiCoDau: xa / Math.sqrt(aa) };
}

/**
 * Gram–Schmidt: uₖ = vₖ − Σ_{j<k} (⟨vₖ, uⱼ⟩/⟨uⱼ, uⱼ⟩) uⱼ.
 * Tính theo dạng "cải biên" (trừ dần, mỗi hệ số lấy từ phần còn lại hiện tại) và trực giao hoá lại một lần:
 * trong số học chính xác cho đúng công thức trên, nhưng giữ được tính trực giao khi hệ gần phụ thuộc
 * (dạng cổ điển có thể sai lệch tới 10⁻²). Vectơ cho uₖ ≈ 0 (phụ thuộc các vectơ trước) bị bỏ qua,
 * chỉ số ghi vào `phuThuoc`. Đây cũng là bản dùng cho phần hình học của minh hoạ (vecto-so.ts).
 */
export function gramSchmidt(he: V[], w?: V) {
  const truc: V[] = [];
  const phuThuoc: number[] = [];
  he.forEach((vk, k) => {
    let u = [...vk];
    for (let lan = 0; lan < 2; lan++)
      for (const uj of truc) u = tru2(u, nhanSo(tichVoHuong(u, uj, w) / tichVoHuong(uj, uj, w), uj));
    const thang = Math.max(1, chuan(vk, w));
    if (chuan(u, w) < 1e-9 * thang) phuThuoc.push(k);
    else truc.push(u.map((t) => t + 0));
  });
  return { truc, trucChuan: truc.map((u) => nhanSo(1 / chuan(u, w), u)), phuThuoc };
}

/** Chiếu b lên không gian con sinh bởi hệ (không cần độc lập): qua cơ sở trực giao Gram–Schmidt. */
export function chieuLenKhongGian(he: V[], b: V, w?: V) {
  const { truc } = gramSchmidt(he, w);
  let p = b.map(() => 0);
  for (const u of truc) p = p.map((pi, i) => pi + (tichVoHuong(b, u, w) / tichVoHuong(u, u, w)) * u[i]!);
  const saiSo = tru2(b, p);
  return { hinhChieu: p, saiSo, khoangCach: chuan(saiSo, w), soChieu: truc.length };
}

/**
 * Hồi quy tuyến tính đơn y ≈ a + b·x theo bình phương tối thiểu.
 * b = Sxy / Sxx, a = ȳ − b·x̄; null khi mọi xᵢ bằng nhau (cột x cùng phương với cột 1).
 */
export function hoiQuyDon(x: V, y: V) {
  const n = x.length;
  if (n < 2) return null;
  const tbx = x.reduce((s, t) => s + t, 0) / n;
  const tby = y.reduce((s, t) => s + t, 0) / n;
  let sxx = 0;
  let sxy = 0;
  let syy = 0;
  for (let i = 0; i < n; i++) {
    sxx += (x[i]! - tbx) ** 2;
    sxy += (x[i]! - tbx) * (y[i]! - tby);
    syy += (y[i]! - tby) ** 2;
  }
  if (sxx < EPS) return null;
  const b = sxy / sxx;
  const a = tby - b * tbx;
  const sse = tongBinhPhuongSaiSo(x, y, a, b);
  return { a, b, sse, r2: syy < EPS ? 1 : 1 - sse / syy, tbx, tby };
}

/** Σ (yᵢ − (a + b·xᵢ))² */
export function tongBinhPhuongSaiSo(x: V, y: V, a: number, b: number): number {
  return x.reduce((s, xi, i) => s + (y[i]! - a - b * xi) ** 2, 0);
}

/* ---------- Bản chính xác bằng phân số ---------- */

type VP = PhanSo[];

export function tichVoHuongPS(x: VP, y: VP): PhanSo {
  return x.reduce((s, xi, i) => cong(s, nhan(xi, y[i]!)), KHONG);
}

const truPS = (x: VP, y: VP) => x.map((xi, i) => tru(xi, y[i]!));
const nhanSoPS = (k: PhanSo, x: VP) => x.map((xi) => nhan(k, xi));

/**
 * Gram–Schmidt chính xác, chưa chuẩn hoá (để tránh căn): trả các uₖ trực giao,
 * ‖uₖ‖² và hệ số ⟨vₖ, uⱼ⟩/‖uⱼ‖² đã dùng ở bước k. Vectơ phụ thuộc bị bỏ qua.
 */
export function gramSchmidtPS(he: VP[]) {
  const truc: VP[] = [];
  const binhPhuongChuan: PhanSo[] = [];
  const heSo: PhanSo[][] = [];
  const phuThuoc: number[] = [];
  he.forEach((vk, k) => {
    const cs = truc.map((uj, j) => chia(tichVoHuongPS(vk, uj), binhPhuongChuan[j]!));
    let u = [...vk];
    truc.forEach((uj, j) => (u = truPS(u, nhanSoPS(cs[j]!, uj))));
    if (u.every(laKhong)) {
      phuThuoc.push(k);
      return;
    }
    heSo.push(cs);
    truc.push(u);
    binhPhuongChuan.push(tichVoHuongPS(u, u));
  });
  return { truc, binhPhuongChuan, heSo, phuThuoc };
}

export function chieuLenKhongGianPS(he: VP[], b: VP) {
  const { truc, binhPhuongChuan } = gramSchmidtPS(he);
  let p = b.map(() => KHONG);
  truc.forEach((u, j) => {
    const c = chia(tichVoHuongPS(b, u), binhPhuongChuan[j]!);
    p = p.map((pi, i) => cong(pi, nhan(c, u[i]!)));
  });
  return { hinhChieu: p, saiSo: truPS(b, p) };
}

/**
 * Nghiệm bình phương tối thiểu của Ax ≈ b (A có các cột độc lập) từ phương trình chuẩn
 * AᵀA x̂ = Aᵀb. Trả x̂, AᵀA, Aᵀb và ‖b − Ax̂‖²; null nếu AᵀA suy biến.
 */
export function binhPhuongToiThieuPS(A: MaTran, b: VP) {
  const At = chuyenVi(A);
  const AtA = nhanMaTran(At, A);
  const Atb = nhanMaTran(At, b.map((t) => [t])).map((h) => h[0]!);
  const N = nghichDao(AtA);
  if (!N) return null;
  const x = nhanMaTran(N, Atb.map((t) => [t])).map((h) => h[0]!);
  const Ax = nhanMaTran(A, x.map((t) => [t])).map((h) => h[0]!);
  const e = truPS(b, Ax);
  return { x, AtA, Atb, hinhChieu: Ax, saiSo: e, binhPhuongSaiSo: tichVoHuongPS(e, e) };
}

/**
 * Từng bước Gram–Schmidt cho mỗi vectơ đầu vào (kể cả vectơ phụ thuộc, khi đó u = 0):
 * hệ số ⟨vₖ, uⱼ⟩/‖uⱼ‖² với các uⱼ khác 0 đã có, hình chiếu lên span các uⱼ và uₖ = vₖ − hình chiếu.
 */
export function cacBuocGramSchmidtPS(he: VP[]) {
  const truoc: { u: VP; bp: PhanSo; chiSo: number }[] = [];
  return he.map((vk, k) => {
    const heSo = truoc.map((t) => chia(tichVoHuongPS(vk, t.u), t.bp));
    let hinhChieu = vk.map(() => KHONG);
    truoc.forEach((t, j) => (hinhChieu = hinhChieu.map((x, i) => cong(x, nhan(heSo[j]!, t.u[i]!)))));
    const u = truPS(vk, hinhChieu);
    const phuThuoc = u.every(laKhong);
    const dung = truoc.map((t) => t.chiSo);
    if (!phuThuoc) truoc.push({ u, bp: tichVoHuongPS(u, u), chiSo: k });
    return { heSo, dung, hinhChieu, u, phuThuoc, binhPhuongChuan: tichVoHuongPS(u, u) };
  });
}
