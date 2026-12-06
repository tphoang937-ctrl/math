/**
 * Dựng bảng kết quả kiểu SPSS từ số liệu tóm tắt, kèm giải thích từng ô (ý nghĩa, công thức,
 * phép thay số). Thành phần BangSPSS chỉ việc vẽ cấu trúc này.
 * Test: tests/unit/thong-ke/spss.test.ts.
 */
import { fmt } from '../../../../lib/math/format';
import { tMotMau, nhiThucChinhXac } from './kiem-dinh';

/** Một ô số: chuỗi hiển thị kiểu SPSS và khoá giải thích. */
export interface O {
  gt: string;
  id?: string;
}

export interface HangSpss {
  /** nhãn đầu hàng (có thể nhiều cấp, ví dụ ["Group 1", "Có Laptop"]) */
  nhan: string[];
  o: (O | null)[];
}

export interface BangSpss {
  tieu_de: string;
  phu_de?: string;
  /** tiêu đề các cột số */
  cot: string[];
  /** số cột nhãn đầu hàng */
  so_cot_nhan: number;
  hang: HangSpss[];
  chu_thich?: string[];
}

export interface GiaiThich {
  ten: string;
  y_nghia: string;
  /** công thức tổng quát (TeX) */
  cong_thuc?: string;
  /** phép thay số (TeX) */
  thay_so?: string;
  /** ô không suy ra được từ bảng: nói rõ vì sao */
  ghi_chu?: string;
}

export interface KetQuaSpss {
  bang: BangSpss[];
  giai_thich: Record<string, GiaiThich>;
}

/** Số kiểu SPSS: dấu chấm thập phân, bỏ 0 đứng đầu (.068, -.31). */
export function soSpss(x: number, d: number): string {
  const s = Math.abs(x).toFixed(d);
  const bo = s.startsWith('0.') ? s.slice(1) : s;
  return (x < 0 && Number(s) !== 0 ? '-' : '') + bo;
}

/** Sig. in 3 chữ số; nhỏ hơn .0005 in .000. */
export const sigSpss = (p: number) => soSpss(p, 3);

/** Số trong TeX theo kiểu Việt Nam: 4{,}2 */
export const tx = (x: number, d = 4) => fmt(x, d).replace(',', '{,}').replace('−', '-');

const SIG_GT =
  'p-value: xác suất (khi H₀ đúng) nhận được giá trị thống kê kiểm định ít nhất là "xa" như giá trị quan sát. So với α: Sig. < α thì bác bỏ H₀. SPSS in .000 nghĩa là p < 0,0005 (viết p < 0,001), không phải bằng 0.';

/** One-Sample Statistics + One-Sample Test. */
export function bangOneSample(o: { ten: string; n: number; mean: number; s: number; mu0: number; doTinCay?: number; so_le?: number }): KetQuaSpss {
  const c = o.doTinCay ?? 0.95;
  const r = tMotMau({ xbar: o.mean, s: o.s, n: o.n, mu0: o.mu0, doTinCay: c });
  const d = o.so_le ?? 2;
  const pc = Math.round(c * 100);
  const g: Record<string, GiaiThich> = {
    n: { ten: 'N (cỡ mẫu)', y_nghia: `Số quan sát hợp lệ của biến ${o.ten}.`, thay_so: `n = ${o.n}` },
    mean: { ten: 'Mean (trung bình mẫu)', y_nghia: 'Trung bình của mẫu, là ước lượng điểm của trung bình tổng thể μ.', cong_thuc: '\\bar x = \\frac{1}{n}\\sum x_i', ghi_chu: 'Cần dữ liệu gốc để tính; đề chỉ cho kết quả.' },
    s: { ten: 'Std. Deviation (độ lệch chuẩn mẫu)', y_nghia: 'Độ phân tán của từng quan sát quanh trung bình mẫu (chia n − 1).', cong_thuc: 'S = \\sqrt{\\frac{1}{n-1}\\sum (x_i - \\bar x)^2}', ghi_chu: 'Cần dữ liệu gốc để tính.' },
    se: { ten: 'Std. Error Mean (sai số chuẩn của trung bình)', y_nghia: 'Độ dao động của trung bình mẫu nếu lặp lại việc lấy mẫu; đo độ chính xác khi ước lượng μ. Không phải độ phân tán của dữ liệu.', cong_thuc: '\\mathrm{SE} = \\frac{S}{\\sqrt n}', thay_so: `\\mathrm{SE} = \\frac{${tx(o.s)}}{\\sqrt{${o.n}}} = ${tx(r.se)}` },
    t: { ten: 't (thống kê kiểm định)', y_nghia: `Chênh lệch giữa trung bình mẫu và giá trị kiểm định ${fmt(o.mu0)}, tính bằng số lần sai số chuẩn. Khi H₀: μ = ${fmt(o.mu0)} đúng, t có phân phối Student với n − 1 bậc tự do.`, cong_thuc: 't = \\frac{\\bar x - \\mu_0}{S/\\sqrt n} = \\frac{\\text{Mean Difference}}{\\mathrm{SE}}', thay_so: `t = \\frac{${tx(r.md)}}{${tx(r.se)}} = ${tx(r.t, 3)}` },
    df: { ten: 'df (bậc tự do)', y_nghia: 'Bậc tự do của phân phối Student dùng để tính Sig. và khoảng tin cậy.', cong_thuc: '\\mathrm{df} = n - 1', thay_so: `\\mathrm{df} = ${o.n} - 1 = ${r.df}` },
    sig: { ten: 'Sig. (2-tailed)', y_nghia: `${SIG_GT} Đây là p-value hai phía cho H₁: μ ≠ ${fmt(o.mu0)}; kiểm định một phía thì chia đôi nếu dấu của t đúng chiều H₁.`, cong_thuc: '\\text{Sig.} = P(|T| \\ge |t|),\\ T \\sim t(n-1)', thay_so: `P(|T| \\ge ${tx(Math.abs(r.t), 3)}) = ${tx(r.p2, 4)}` },
    md: { ten: 'Mean Difference (chênh lệch trung bình)', y_nghia: `Trung bình mẫu trừ giá trị kiểm định. Dương: trung bình mẫu cao hơn ${fmt(o.mu0)}; âm: thấp hơn.`, cong_thuc: '\\text{MD} = \\bar x - \\mu_0', thay_so: `\\text{MD} = ${tx(o.mean)} - ${tx(o.mu0)} = ${tx(r.md)}` },
    ci: { ten: `${pc}% Confidence Interval of the Difference`, y_nghia: `Khoảng tin cậy ${pc}% cho hiệu μ − ${fmt(o.mu0)} (cộng ${fmt(o.mu0)} vào hai đầu để được khoảng cho μ). Khoảng không chứa 0 ⇔ bác bỏ H₀ hai phía ở mức ${fmt(100 - pc)}%.`, cong_thuc: `\\text{MD} \\pm t_{\\alpha/2;\\,n-1}\\cdot \\mathrm{SE}`, thay_so: `${tx(r.md)} \\pm ${tx(r.toiHan, 3)}\\cdot ${tx(r.se)} = (${tx(r.ciDuoi, 3)};\\ ${tx(r.ciTren, 3)})` },
  };
  return {
    giai_thich: g,
    bang: [
      {
        tieu_de: 'One-Sample Statistics',
        cot: ['N', 'Mean', 'Std. Deviation', 'Std. Error Mean'],
        so_cot_nhan: 1,
        hang: [{ nhan: [o.ten], o: [{ gt: String(o.n), id: 'n' }, { gt: soSpss(o.mean, d), id: 'mean' }, { gt: soSpss(o.s, 3), id: 's' }, { gt: soSpss(r.se, 3), id: 'se' }] }],
      },
      {
        tieu_de: 'One-Sample Test',
        phu_de: `Test Value = ${o.mu0}`,
        cot: ['t', 'df', 'Sig. (2-tailed)', 'Mean Difference', `${pc}% CI – Lower`, `${pc}% CI – Upper`],
        so_cot_nhan: 1,
        hang: [
          {
            nhan: [o.ten],
            o: [
              { gt: soSpss(r.t, 3), id: 't' },
              { gt: String(r.df), id: 'df' },
              { gt: sigSpss(r.p2), id: 'sig' },
              { gt: soSpss(r.md, 3), id: 'md' },
              { gt: soSpss(r.ciDuoi, 2), id: 'ci' },
              { gt: soSpss(r.ciTren, 2), id: 'ci' },
            ],
          },
        ],
      },
    ],
  };
}

const soNgan = (x: number) => {
  const s = soSpss(x, 2);
  return s.replace(/0$/, '').replace(/\.$/, '');
};

/** Binomial Test; chiều đối thuyết như SPSS: theo tỉ lệ quan sát của nhóm 1 so với Test Prop. */
export function bangBinomial(o: { ten: string; nhom1: string; nhom2: string; k: number; n: number; p0: number }): KetQuaSpss {
  const phat = o.k / o.n;
  const trai = phat < o.p0;
  const p = nhiThucChinhXac(o.k, o.n, o.p0, trai ? 'trai' : 'phai');
  const g: Record<string, GiaiThich> = {
    n1: { ten: 'N của Group 1', y_nghia: `Số quan sát thuộc nhóm "${o.nhom1}" (nhóm được kiểm định tỉ lệ).`, thay_so: `k = ${o.k}` },
    n2: { ten: 'N của Group 2', y_nghia: `Số quan sát thuộc nhóm "${o.nhom2}".`, thay_so: `${o.n} - ${o.k} = ${o.n - o.k}` },
    nt: { ten: 'N Total', y_nghia: 'Cỡ mẫu.', thay_so: `n = ${o.k} + ${o.n - o.k} = ${o.n}` },
    op1: { ten: 'Observed Prop. (tỉ lệ quan sát)', y_nghia: `Tỉ lệ mẫu của nhóm "${o.nhom1}", ước lượng điểm của tỉ lệ tổng thể p.`, cong_thuc: '\\hat p = \\frac{k}{n}', thay_so: `\\hat p = \\frac{${o.k}}{${o.n}} = ${tx(phat)}` },
    op2: { ten: 'Observed Prop. của Group 2', y_nghia: 'Tỉ lệ còn lại; hai tỉ lệ cộng lại bằng 1.', thay_so: `1 - ${tx(phat)} = ${tx(1 - phat)}` },
    opt: { ten: 'Observed Prop. Total', y_nghia: 'Tổng các tỉ lệ bằng 1.' },
    tp: { ten: 'Test Prop. (tỉ lệ kiểm định)', y_nghia: `Giá trị p₀ trong H₀: p = ${fmt(o.p0)}, áp cho nhóm thứ nhất.`, thay_so: `p_0 = ${tx(o.p0)}` },
    sig: {
      ten: 'Exact Sig. (1-tailed)',
      y_nghia: `${SIG_GT} Đây là p-value MỘT phía, CHÍNH XÁC theo phân phối nhị thức B(n; p₀) (không xấp xỉ chuẩn). Chiều của H₁ ghi ở chú thích a: tỉ lệ nhóm 1 ${trai ? '<' : '>'} ${fmt(o.p0)}.`,
      cong_thuc: trai ? '\\text{Sig.} = P(X \\le k),\\ X \\sim B(n; p_0)' : '\\text{Sig.} = P(X \\ge k),\\ X \\sim B(n; p_0)',
      thay_so: `P(X ${trai ? '\\le' : '\\ge'} ${o.k}) = ${tx(p, 4)},\\ X \\sim B(${o.n}; ${tx(o.p0)})`,
    },
  };
  return {
    giai_thich: g,
    bang: [
      {
        tieu_de: 'Binomial Test',
        cot: ['N', 'Observed Prop.', 'Test Prop.', 'Exact Sig. (1-tailed)'],
        so_cot_nhan: 3,
        hang: [
          { nhan: [o.ten, 'Group 1', o.nhom1], o: [{ gt: String(o.k), id: 'n1' }, { gt: soSpss(phat, 2), id: 'op1' }, { gt: soNgan(o.p0), id: 'tp' }, { gt: `${sigSpss(p)}ᵃ`, id: 'sig' }] },
          { nhan: ['', 'Group 2', o.nhom2], o: [{ gt: String(o.n - o.k), id: 'n2' }, { gt: soSpss(1 - phat, 2), id: 'op2' }, null, null] },
          { nhan: ['', 'Total', ''], o: [{ gt: String(o.n), id: 'nt' }, { gt: '1.00', id: 'opt' }, null, null] },
        ],
        chu_thich: [`a. Alternative hypothesis states that the proportion of cases in the first group ${trai ? '<' : '>'} ${soNgan(o.p0)}.`],
      },
    ],
  };
}
