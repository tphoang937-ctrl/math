/**
 * Dựng bảng kết quả kiểu SPSS từ số liệu tóm tắt, kèm giải thích từng ô (ý nghĩa, công thức,
 * phép thay số). Thành phần BangSPSS chỉ việc vẽ cấu trúc này.
 * Test: tests/unit/thong-ke/spss.test.ts.
 */
import { fmt } from '../../../../lib/math/format';
import { tMotMau, nhiThucChinhXac, pValue } from './kiem-dinh';
import { tCap, sdHieu, tHaiMau, anova, tukey, qtukey } from './so-sanh';
import { phanVi } from './bang-tra';
import { bangCheo } from './dinh-tinh';
import { mannWhitney, wilcoxon, kruskal } from './phi-tham-so';
import { hoiQuy, kiemDinhR } from './hoi-quy';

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

const dfSpss = (df: number) => (Math.abs(df - Math.round(df)) < 1e-9 ? String(Math.round(df)) : soSpss(df, 3));

/** Paired-Samples T Test: Statistics, (Correlations nếu có r), Test (nếu có S_d hoặc r). */
export function bangPaired(o: { ten1: string; ten2: string; n: number; m1: number; s1: number; m2: number; s2: number; r?: number; sd?: number; dbar?: number; doTinCay?: number; so_le?: number }): KetQuaSpss {
  const d = o.so_le ?? 2;
  const c = o.doTinCay ?? 0.95;
  const pc = Math.round(c * 100);
  const rn = Math.sqrt(o.n);
  const se1 = o.s1 / rn;
  const se2 = o.s2 / rn;
  const dbar = o.dbar ?? o.m1 - o.m2;
  const sd = o.sd ?? (o.r !== undefined ? sdHieu(o.s1, o.s2, o.r) : undefined);
  const g: Record<string, GiaiThich> = {
    p_m1: { ten: `Mean – ${o.ten1}`, y_nghia: `Trung bình của biến "${o.ten1}" trên ${o.n} đối tượng.`, ghi_chu: 'Cần dữ liệu gốc.' },
    p_m2: { ten: `Mean – ${o.ten2}`, y_nghia: `Trung bình của biến "${o.ten2}" trên cùng ${o.n} đối tượng.`, ghi_chu: 'Cần dữ liệu gốc.' },
    p_n1: { ten: 'N (số cặp)', y_nghia: 'Số đối tượng có đủ cả hai lần đo. Hai biến cùng N vì dữ liệu theo cặp.', thay_so: `n = ${o.n}` },
    p_s1: { ten: `Std. Deviation – ${o.ten1}`, y_nghia: 'Độ lệch chuẩn của riêng biến này (không phải của hiệu).', ghi_chu: 'Cần dữ liệu gốc.' },
    p_s2: { ten: `Std. Deviation – ${o.ten2}`, y_nghia: 'Độ lệch chuẩn của riêng biến này (không phải của hiệu).', ghi_chu: 'Cần dữ liệu gốc.' },
    p_se1: { ten: `Std. Error Mean – ${o.ten1}`, y_nghia: 'Sai số chuẩn của trung bình biến này.', cong_thuc: '\\frac{S_1}{\\sqrt n}', thay_so: `\\frac{${tx(o.s1)}}{\\sqrt{${o.n}}} = ${tx(se1, 3)}` },
    p_se2: { ten: `Std. Error Mean – ${o.ten2}`, y_nghia: 'Sai số chuẩn của trung bình biến này.', cong_thuc: '\\frac{S_2}{\\sqrt n}', thay_so: `\\frac{${tx(o.s2)}}{\\sqrt{${o.n}}} = ${tx(se2, 3)}` },
  };
  const bang: BangSpss[] = [
    {
      tieu_de: 'Paired Samples Statistics',
      cot: ['Mean', 'N', 'Std. Deviation', 'Std. Error Mean'],
      so_cot_nhan: 2,
      hang: [
        { nhan: ['Pair 1', o.ten1], o: [{ gt: soSpss(o.m1, d), id: 'p_m1' }, { gt: String(o.n), id: 'p_n1' }, { gt: soSpss(o.s1, 3), id: 'p_s1' }, { gt: soSpss(se1, 3), id: 'p_se1' }] },
        { nhan: ['', o.ten2], o: [{ gt: soSpss(o.m2, d), id: 'p_m2' }, { gt: String(o.n), id: 'p_n1' }, { gt: soSpss(o.s2, 3), id: 'p_s2' }, { gt: soSpss(se2, 3), id: 'p_se2' }] },
      ],
    },
  ];
  if (o.r !== undefined) {
    const tr = (o.r * Math.sqrt(o.n - 2)) / Math.sqrt(1 - o.r * o.r);
    const pr = pValue(tr, 'hai', 't', o.n - 2);
    g.r = { ten: 'Correlation (hệ số tương quan Pearson)', y_nghia: 'Mức độ hai lần đo trên cùng đối tượng đi cùng nhau. r > 0 càng lớn thì S_d càng nhỏ, kiểm định cặp càng mạnh hơn so với coi hai mẫu độc lập.', cong_thuc: 'S_d^2 = S_1^2 + S_2^2 - 2rS_1S_2', ghi_chu: 'Cần dữ liệu gốc để tính r.' };
    g.r_sig = { ten: 'Sig. của hệ số tương quan', y_nghia: 'p-value của kiểm định H₀: hệ số tương quan tổng thể bằng 0. Không phải kết luận về hai trung bình.', cong_thuc: 't = \\frac{r\\sqrt{n-2}}{\\sqrt{1-r^2}},\\ \\mathrm{df} = n - 2', thay_so: `t = ${tx(tr, 3)},\\ \\text{Sig.} = ${tx(pr, 4)}` };
    bang.push({ tieu_de: 'Paired Samples Correlations', cot: ['N', 'Correlation', 'Sig.'], so_cot_nhan: 2, hang: [{ nhan: ['Pair 1', `${o.ten1} & ${o.ten2}`], o: [{ gt: String(o.n), id: 'p_n1' }, { gt: soSpss(o.r, 3), id: 'r' }, { gt: sigSpss(pr), id: 'r_sig' }] }] });
  }
  if (sd !== undefined) {
    const k = tCap({ dbar, sd, n: o.n, doTinCay: c });
    g.d = { ten: 'Mean của hiệu (Paired Differences)', y_nghia: `Trung bình của hiệu d = ${o.ten1} − ${o.ten2} trên từng đối tượng; âm nghĩa là ${o.ten2} cao hơn.`, cong_thuc: '\\bar d = \\bar x_1 - \\bar x_2', thay_so: `\\bar d = ${tx(o.m1)} - ${tx(o.m2)} = ${tx(o.m1 - o.m2)}`, ghi_chu: o.dbar !== undefined ? 'SPSS dùng trung bình chưa làm tròn nên có thể lệch chữ số cuối.' : undefined };
    g.sd = o.sd !== undefined
      ? { ten: 'Std. Deviation của hiệu (S_d)', y_nghia: 'Độ phân tán của các hiệu d. Không suy ra được từ hai độ lệch chuẩn riêng nếu không biết hệ số tương quan.', cong_thuc: 'S_d = \\sqrt{\\frac{1}{n-1}\\sum (d_i - \\bar d)^2}', ghi_chu: 'Cần dữ liệu gốc hoặc hệ số tương quan.' }
      : { ten: 'Std. Deviation của hiệu (S_d)', y_nghia: 'Độ phân tán của các hiệu d, suy từ hai độ lệch chuẩn và hệ số tương quan.', cong_thuc: 'S_d = \\sqrt{S_1^2 + S_2^2 - 2rS_1S_2}', thay_so: `\\sqrt{${tx(o.s1)}^2 + ${tx(o.s2)}^2 - 2\\cdot ${tx(o.r!)}\\cdot ${tx(o.s1)}\\cdot ${tx(o.s2)}} = ${tx(sd, 3)}` };
    g.sed = { ten: 'Std. Error Mean của hiệu', y_nghia: 'Sai số chuẩn của d̄.', cong_thuc: '\\mathrm{SE}_d = \\frac{S_d}{\\sqrt n}', thay_so: `\\frac{${tx(sd, 3)}}{\\sqrt{${o.n}}} = ${tx(k.se, 3)}` };
    g.ci = { ten: `${pc}% Confidence Interval of the Difference`, y_nghia: 'Khoảng tin cậy cho trung bình tổng thể của hiệu μ_d = μ₁ − μ₂. Không chứa 0 ⇔ bác bỏ H₀ hai phía.', cong_thuc: '\\bar d \\pm t_{\\alpha/2;\\,n-1}\\cdot \\mathrm{SE}_d', thay_so: `${tx(dbar, 3)} \\pm ${tx(k.toiHan, 3)}\\cdot ${tx(k.se, 3)} = (${tx(k.ciDuoi, 3)};\\ ${tx(k.ciTren, 3)})` };
    g.t = { ten: 't (thống kê kiểm định)', y_nghia: 'Khi H₀: μ_d = 0 đúng, t có phân phối Student với n − 1 bậc tự do (n là số cặp).', cong_thuc: 't = \\frac{\\bar d}{S_d/\\sqrt n}', thay_so: `t = \\frac{${tx(dbar, 3)}}{${tx(k.se, 4)}} = ${tx(k.t, 3)}` };
    g.df = { ten: 'df (bậc tự do)', y_nghia: 'Số cặp trừ 1.', cong_thuc: '\\mathrm{df} = n - 1', thay_so: `${o.n} - 1 = ${k.df}` };
    g.sig = { ten: 'Sig. (2-tailed)', y_nghia: `${SIG_GT} Kiểm định một phía thì chia đôi nếu dấu của t đúng chiều H₁ (chú ý hiệu lấy ${o.ten1} trừ ${o.ten2}).`, cong_thuc: 'P(|T| \\ge |t|),\\ T \\sim t(n-1)', thay_so: `P(|T| \\ge ${tx(Math.abs(k.t), 3)}) = ${tx(k.p2, 4)}` };
    bang.push({
      tieu_de: 'Paired Samples Test',
      phu_de: 'Paired Differences',
      cot: ['Mean', 'Std. Deviation', 'Std. Error Mean', `${pc}% CI – Lower`, `${pc}% CI – Upper`, 't', 'df', 'Sig. (2-tailed)'],
      so_cot_nhan: 2,
      hang: [{ nhan: ['Pair 1', `${o.ten1} - ${o.ten2}`], o: [{ gt: soSpss(dbar, 3), id: 'd' }, { gt: soSpss(sd, 3), id: 'sd' }, { gt: soSpss(k.se, 3), id: 'sed' }, { gt: soSpss(k.ciDuoi, 3), id: 'ci' }, { gt: soSpss(k.ciTren, 3), id: 'ci' }, { gt: soSpss(k.t, 3), id: 't' }, { gt: String(k.df), id: 'df' }, { gt: sigSpss(k.p2), id: 'sig' }] }],
    });
  }
  return { bang, giai_thich: g };
}

/** Independent-Samples T Test: Group Statistics + bảng kiểm định hai hàng (Levene nhập từ đề, vì cần dữ liệu gốc). */
export function bangIndependent(o: { ten: string; nhom1: string; nhom2: string; n1: number; m1: number; s1: number; n2: number; m2: number; s2: number; levene?: { F: number; sig: number }; doTinCay?: number; so_le?: number }): KetQuaSpss {
  const d = o.so_le ?? 2;
  const c = o.doTinCay ?? 0.95;
  const pc = Math.round(c * 100);
  const r = tHaiMau(o);
  const G = r.gop;
  const W = r.welch;
  const v1 = (o.s1 * o.s1) / o.n1;
  const v2 = (o.s2 * o.s2) / o.n2;
  const g: Record<string, GiaiThich> = {
    n1: { ten: 'N', y_nghia: `Cỡ mẫu nhóm "${o.nhom1}".`, thay_so: `n_1 = ${o.n1}` },
    n2: { ten: 'N', y_nghia: `Cỡ mẫu nhóm "${o.nhom2}".`, thay_so: `n_2 = ${o.n2}` },
    m1: { ten: 'Mean', y_nghia: `Trung bình mẫu nhóm "${o.nhom1}".`, ghi_chu: 'Cần dữ liệu gốc.' },
    m2: { ten: 'Mean', y_nghia: `Trung bình mẫu nhóm "${o.nhom2}".`, ghi_chu: 'Cần dữ liệu gốc.' },
    s1: { ten: 'Std. Deviation', y_nghia: `Độ lệch chuẩn mẫu nhóm "${o.nhom1}".`, ghi_chu: 'Cần dữ liệu gốc.' },
    s2: { ten: 'Std. Deviation', y_nghia: `Độ lệch chuẩn mẫu nhóm "${o.nhom2}".`, ghi_chu: 'Cần dữ liệu gốc.' },
    se1: { ten: 'Std. Error Mean', y_nghia: 'Sai số chuẩn của trung bình nhóm.', cong_thuc: '\\frac{S_1}{\\sqrt{n_1}}', thay_so: `\\frac{${tx(o.s1)}}{\\sqrt{${o.n1}}} = ${tx(r.se1)}` },
    se2: { ten: 'Std. Error Mean', y_nghia: 'Sai số chuẩn của trung bình nhóm.', cong_thuc: '\\frac{S_2}{\\sqrt{n_2}}', thay_so: `\\frac{${tx(o.s2)}}{\\sqrt{${o.n2}}} = ${tx(r.se2)}` },
    lev_f: { ten: "Levene's Test – F", y_nghia: 'Thống kê kiểm định H₀: σ₁² = σ₂² (hai phương sai tổng thể bằng nhau).', ghi_chu: 'Tính trên |x − x̄ nhóm| của từng quan sát, cần dữ liệu gốc.' },
    lev_sig: { ten: "Levene's Test – Sig.", y_nghia: `Sig. > 0,05: chưa bác bỏ phương sai bằng nhau → đọc hàng "Equal variances assumed". Sig. ≤ 0,05: phương sai khác nhau → đọc hàng "Equal variances not assumed" (Welch).${o.levene ? ` Ở đây Sig. = ${fmt(o.levene.sig, 3)} ${o.levene.sig > 0.05 ? '> 0,05: đọc hàng trên.' : '≤ 0,05: đọc hàng dưới.'}` : ''}` },
    md: { ten: 'Mean Difference', y_nghia: `Trung bình nhóm "${o.nhom1}" trừ trung bình nhóm "${o.nhom2}" (giống nhau ở hai hàng). Âm: nhóm thứ hai cao hơn.`, cong_thuc: '\\bar x_1 - \\bar x_2', thay_so: `${tx(o.m1)} - ${tx(o.m2)} = ${tx(r.md)}` },
    g_se: { ten: 'Std. Error Difference (phương sai gộp)', y_nghia: 'Sai số chuẩn của hiệu hai trung bình khi giả định σ₁ = σ₂.', cong_thuc: 'S_p^2 = \\frac{(n_1-1)S_1^2 + (n_2-1)S_2^2}{n_1+n_2-2},\\quad \\mathrm{SE} = \\sqrt{S_p^2\\left(\\frac1{n_1}+\\frac1{n_2}\\right)}', thay_so: `S_p^2 = ${tx(G.sp2)},\\ \\mathrm{SE} = ${tx(G.se, 5)}` },
    g_t: { ten: 't (phương sai gộp)', y_nghia: 'Khi H₀: μ₁ = μ₂ đúng và hai phương sai bằng nhau, t ~ Student(n₁ + n₂ − 2).', cong_thuc: 't = \\frac{\\bar x_1 - \\bar x_2}{\\mathrm{SE}}', thay_so: `t = \\frac{${tx(r.md)}}{${tx(G.se, 5)}} = ${tx(G.t, 3)}` },
    g_df: { ten: 'df (phương sai gộp)', y_nghia: 'Bậc tự do của kiểm định t gộp.', cong_thuc: 'n_1 + n_2 - 2', thay_so: `${o.n1} + ${o.n2} - 2 = ${G.df}` },
    g_sig: { ten: 'Sig. (2-tailed)', y_nghia: `${SIG_GT} Đây là p-value hai phía của H₁: μ₁ ≠ μ₂ (hàng phương sai bằng nhau).`, thay_so: `P(|T| \\ge ${tx(Math.abs(G.t), 3)}) = ${tx(G.p2, 4)}` },
    g_ci: { ten: `${pc}% CI of the Difference (gộp)`, y_nghia: 'Khoảng tin cậy cho μ₁ − μ₂. Không chứa 0 ⇔ bác bỏ H₀ hai phía.', cong_thuc: '(\\bar x_1 - \\bar x_2) \\pm t_{\\alpha/2;\\,n_1+n_2-2}\\cdot \\mathrm{SE}', thay_so: `${tx(r.md)} \\pm ${tx(G.toiHan, 3)}\\cdot ${tx(G.se, 5)} = (${tx(G.ciDuoi, 3)};\\ ${tx(G.ciTren, 3)})` },
    w_se: { ten: 'Std. Error Difference (Welch)', y_nghia: 'Sai số chuẩn của hiệu khi không giả định phương sai bằng nhau.', cong_thuc: '\\sqrt{\\frac{S_1^2}{n_1} + \\frac{S_2^2}{n_2}}', thay_so: `\\sqrt{${tx(v1)} + ${tx(v2)}} = ${tx(W.se, 5)}` },
    w_t: { ten: 't (Welch)', y_nghia: 'Thống kê t với sai số chuẩn không gộp.', cong_thuc: 't = \\frac{\\bar x_1 - \\bar x_2}{\\sqrt{S_1^2/n_1 + S_2^2/n_2}}', thay_so: `t = \\frac{${tx(r.md)}}{${tx(W.se, 5)}} = ${tx(W.t, 3)}` },
    w_df: { ten: 'df (Welch–Satterthwaite)', y_nghia: 'Bậc tự do xấp xỉ, thường không nguyên.', cong_thuc: '\\mathrm{df} = \\frac{\\left(\\frac{S_1^2}{n_1}+\\frac{S_2^2}{n_2}\\right)^2}{\\frac{(S_1^2/n_1)^2}{n_1-1}+\\frac{(S_2^2/n_2)^2}{n_2-1}}', thay_so: `\\mathrm{df} = \\frac{(${tx(v1)} + ${tx(v2)})^2}{${tx(v1)}^2/${o.n1 - 1} + ${tx(v2)}^2/${o.n2 - 1}} = ${tx(W.df, 3)}` },
    w_sig: { ten: 'Sig. (2-tailed) (Welch)', y_nghia: `${SIG_GT} Hàng Welch, dùng khi Levene bác bỏ phương sai bằng nhau.`, thay_so: `P(|T| \\ge ${tx(Math.abs(W.t), 3)}) = ${tx(W.p2, 4)}` },
    w_ci: { ten: `${pc}% CI of the Difference (Welch)`, y_nghia: 'Khoảng tin cậy cho μ₁ − μ₂ theo Welch.', cong_thuc: '(\\bar x_1 - \\bar x_2) \\pm t_{\\alpha/2;\\,\\mathrm{df}}\\cdot \\mathrm{SE}', thay_so: `${tx(r.md)} \\pm ${tx(W.toiHan, 3)}\\cdot ${tx(W.se, 5)} = (${tx(W.ciDuoi, 3)};\\ ${tx(W.ciTren, 3)})` },
  };
  const L = o.levene;
  return {
    giai_thich: g,
    bang: [
      {
        tieu_de: 'Group Statistics',
        cot: ['N', 'Mean', 'Std. Deviation', 'Std. Error Mean'],
        so_cot_nhan: 2,
        hang: [
          { nhan: [o.ten, o.nhom1], o: [{ gt: String(o.n1), id: 'n1' }, { gt: soSpss(o.m1, d), id: 'm1' }, { gt: soSpss(o.s1, 3), id: 's1' }, { gt: soSpss(r.se1, 3), id: 'se1' }] },
          { nhan: ['', o.nhom2], o: [{ gt: String(o.n2), id: 'n2' }, { gt: soSpss(o.m2, d), id: 'm2' }, { gt: soSpss(o.s2, 3), id: 's2' }, { gt: soSpss(r.se2, 3), id: 'se2' }] },
        ],
      },
      {
        tieu_de: 'Independent Samples Test',
        cot: ['Levene F', 'Levene Sig.', 't', 'df', 'Sig. (2-tailed)', 'Mean Difference', 'Std. Error Difference', `${pc}% CI – Lower`, `${pc}% CI – Upper`],
        so_cot_nhan: 2,
        hang: [
          { nhan: [o.ten, 'Equal variances assumed'], o: [L ? { gt: soSpss(L.F, 3), id: 'lev_f' } : null, L ? { gt: sigSpss(L.sig), id: 'lev_sig' } : null, { gt: soSpss(G.t, 3), id: 'g_t' }, { gt: dfSpss(G.df), id: 'g_df' }, { gt: sigSpss(G.p2), id: 'g_sig' }, { gt: soSpss(r.md, 5), id: 'md' }, { gt: soSpss(G.se, 5), id: 'g_se' }, { gt: soSpss(G.ciDuoi, 5), id: 'g_ci' }, { gt: soSpss(G.ciTren, 5), id: 'g_ci' }] },
          { nhan: ['', 'Equal variances not assumed'], o: [null, null, { gt: soSpss(W.t, 3), id: 'w_t' }, { gt: dfSpss(W.df), id: 'w_df' }, { gt: sigSpss(W.p2), id: 'w_sig' }, { gt: soSpss(r.md, 5), id: 'md' }, { gt: soSpss(W.se, 5), id: 'w_se' }, { gt: soSpss(W.ciDuoi, 5), id: 'w_ci' }, { gt: soSpss(W.ciTren, 5), id: 'w_ci' }] },
        ],
      },
    ],
  };
}

/** One-Way ANOVA: Descriptives, (Levene nhập từ đề), ANOVA, (Tukey HSD). */
export function bangAnova(o: { ten: string; nhom: { ten: string; n: number; mean: number; s: number }[]; levene?: { F: number; sig: number }; tukey?: boolean; doTinCay?: number; so_le?: number }): KetQuaSpss {
  const d = o.so_le ?? 2;
  const c = o.doTinCay ?? 0.95;
  const pc = Math.round(c * 100);
  const a = anova(o.nhom);
  const sdT = Math.sqrt(a.sst / (a.N - 1));
  const g: Record<string, GiaiThich> = {
    d_n: { ten: 'N', y_nghia: 'Cỡ mẫu của nhóm; hàng Total là tổng các nhóm.' },
    d_m: { ten: 'Mean', y_nghia: 'Trung bình nhóm. Hàng Total là trung bình chung, bằng trung bình có trọng số của các trung bình nhóm.', cong_thuc: '\\bar{\\bar x} = \\frac{\\sum n_i \\bar x_i}{N}', thay_so: `\\bar{\\bar x} = ${tx(a.tb, 3)}` },
    d_s: { ten: 'Std. Deviation', y_nghia: 'Độ lệch chuẩn trong nhóm. Hàng Total là độ lệch chuẩn của toàn bộ N quan sát.', cong_thuc: 'S_{\\text{Total}} = \\sqrt{\\frac{SST}{N-1}}', thay_so: `\\sqrt{\\frac{${tx(a.sst, 3)}}{${a.N - 1}}} = ${tx(sdT, 3)}` },
    d_se: { ten: 'Std. Error', y_nghia: 'Sai số chuẩn của trung bình nhóm.', cong_thuc: 'S_i/\\sqrt{n_i}' },
    d_ci: { ten: `${pc}% Confidence Interval for Mean`, y_nghia: 'Khoảng tin cậy cho trung bình của từng nhóm (dùng S của riêng nhóm).', cong_thuc: '\\bar x_i \\pm t_{\\alpha/2;\\,n_i-1}\\cdot \\frac{S_i}{\\sqrt{n_i}}' },
    lev_f: { ten: 'Levene Statistic', y_nghia: 'Kiểm định H₀: phương sai các nhóm bằng nhau (điều kiện của ANOVA).', ghi_chu: 'Cần dữ liệu gốc.' },
    lev_df: { ten: 'df1, df2 của Levene', y_nghia: 'Giống bậc tự do của ANOVA.', thay_so: `k - 1 = ${a.dfb},\\ N - k = ${a.dfw}` },
    lev_sig: { ten: 'Sig. của Levene', y_nghia: `Sig. > 0,05: chưa bác bỏ phương sai bằng nhau, điều kiện của ANOVA được thoả và hậu kiểm dùng Tukey. Sig. ≤ 0,05: nên dùng Welch ANOVA / hậu kiểm Games-Howell.${o.levene ? ` Ở đây Sig. = ${fmt(o.levene.sig, 3)}.` : ''}` },
    ssb: { ten: 'Sum of Squares – Between Groups (SSB)', y_nghia: 'Biến thiên giữa các nhóm: các trung bình nhóm cách trung bình chung bao xa.', cong_thuc: 'SSB = \\sum n_i(\\bar x_i - \\bar{\\bar x})^2', thay_so: `${o.nhom.map((x) => `${x.n}(${tx(x.mean, 3)} - ${tx(a.tb, 3)})^2`).join(' + ')} = ${tx(a.ssb, 3)}` },
    ssw: { ten: 'Sum of Squares – Within Groups (SSW)', y_nghia: 'Biến thiên trong nội bộ các nhóm (phần ngẫu nhiên).', cong_thuc: 'SSW = \\sum (n_i - 1)S_i^2', thay_so: `${o.nhom.map((x) => `${x.n - 1}\\cdot ${tx(x.s, 3)}^2`).join(' + ')} = ${tx(a.ssw, 3)}` },
    sst: { ten: 'Sum of Squares – Total (SST)', y_nghia: 'Tổng biến thiên = SSB + SSW.', cong_thuc: 'SST = SSB + SSW', thay_so: `${tx(a.ssb, 3)} + ${tx(a.ssw, 3)} = ${tx(a.sst, 3)}` },
    dfb: { ten: 'df – Between Groups', y_nghia: 'Số nhóm trừ 1.', cong_thuc: 'k - 1', thay_so: `${a.k} - 1 = ${a.dfb}` },
    dfw: { ten: 'df – Within Groups', y_nghia: 'Tổng cỡ mẫu trừ số nhóm.', cong_thuc: 'N - k', thay_so: `${a.N} - ${a.k} = ${a.dfw}` },
    dft: { ten: 'df – Total', y_nghia: 'N − 1 = (k − 1) + (N − k).', thay_so: `${a.N} - 1 = ${a.dft}` },
    msb: { ten: 'Mean Square – Between (MSB)', y_nghia: 'Phương sai giữa các nhóm.', cong_thuc: 'MSB = \\frac{SSB}{k-1}', thay_so: `\\frac{${tx(a.ssb, 3)}}{${a.dfb}} = ${tx(a.msb, 3)}` },
    msw: { ten: 'Mean Square – Within (MSW)', y_nghia: 'Phương sai trong nhóm, ước lượng chung của σ² (phương sai gộp).', cong_thuc: 'MSW = \\frac{SSW}{N-k}', thay_so: `\\frac{${tx(a.ssw, 3)}}{${a.dfw}} = ${tx(a.msw, 3)}` },
    F: { ten: 'F (thống kê kiểm định)', y_nghia: 'Tỉ số giữa phương sai giữa nhóm và trong nhóm. Khi H₀: μ₁ = … = μ_k đúng, F ~ F(k − 1; N − k), giá trị gần 1.', cong_thuc: 'F = \\frac{MSB}{MSW}', thay_so: `F = \\frac{${tx(a.msb, 3)}}{${tx(a.msw, 3)}} = ${tx(a.F, 3)}` },
    sig: { ten: 'Sig. của ANOVA', y_nghia: `${SIG_GT} Bác bỏ H₀ chỉ nói có ít nhất hai nhóm khác nhau; muốn biết nhóm nào thì xem hậu kiểm (Tukey).`, cong_thuc: 'P(F_{k-1,\\,N-k} \\ge F)', thay_so: `P(F \\ge ${tx(a.F, 3)}) = ${tx(a.p, 4)}` },
  };
  const tcrit = (n: number) => phanVi('t', 1 - (1 - c) / 2, n - 1);
  const hangD = o.nhom.map((x) => {
    const se = x.s / Math.sqrt(x.n);
    const h = tcrit(x.n) * se;
    return { nhan: [x.ten], o: [{ gt: String(x.n), id: 'd_n' }, { gt: soSpss(x.mean, d), id: 'd_m' }, { gt: soSpss(x.s, 3), id: 'd_s' }, { gt: soSpss(se, 3), id: 'd_se' }, { gt: soSpss(x.mean - h, d), id: 'd_ci' }, { gt: soSpss(x.mean + h, d), id: 'd_ci' }] };
  });
  const seT = sdT / Math.sqrt(a.N);
  const hT = tcrit(a.N) * seT;
  hangD.push({ nhan: ['Total'], o: [{ gt: String(a.N), id: 'd_n' }, { gt: soSpss(a.tb, d), id: 'd_m' }, { gt: soSpss(sdT, 3), id: 'd_s' }, { gt: soSpss(seT, 3), id: 'd_se' }, { gt: soSpss(a.tb - hT, d), id: 'd_ci' }, { gt: soSpss(a.tb + hT, d), id: 'd_ci' }] });
  const bang: BangSpss[] = [{ tieu_de: 'Descriptives', phu_de: o.ten, cot: ['N', 'Mean', 'Std. Deviation', 'Std. Error', `${pc}% CI – Lower`, `${pc}% CI – Upper`], so_cot_nhan: 1, hang: hangD }];
  if (o.levene) bang.push({ tieu_de: 'Test of Homogeneity of Variances', phu_de: o.ten, cot: ['Levene Statistic', 'df1', 'df2', 'Sig.'], so_cot_nhan: 1, hang: [{ nhan: ['Based on Mean'], o: [{ gt: soSpss(o.levene.F, 3), id: 'lev_f' }, { gt: String(a.dfb), id: 'lev_df' }, { gt: String(a.dfw), id: 'lev_df' }, { gt: sigSpss(o.levene.sig), id: 'lev_sig' }] }] });
  bang.push({
    tieu_de: 'ANOVA',
    phu_de: o.ten,
    cot: ['Sum of Squares', 'df', 'Mean Square', 'F', 'Sig.'],
    so_cot_nhan: 1,
    hang: [
      { nhan: ['Between Groups'], o: [{ gt: soSpss(a.ssb, 3), id: 'ssb' }, { gt: String(a.dfb), id: 'dfb' }, { gt: soSpss(a.msb, 3), id: 'msb' }, { gt: soSpss(a.F, 3), id: 'F' }, { gt: sigSpss(a.p), id: 'sig' }] },
      { nhan: ['Within Groups'], o: [{ gt: soSpss(a.ssw, 3), id: 'ssw' }, { gt: String(a.dfw), id: 'dfw' }, { gt: soSpss(a.msw, 3), id: 'msw' }, null, null] },
      { nhan: ['Total'], o: [{ gt: soSpss(a.sst, 3), id: 'sst' }, { gt: String(a.dft), id: 'dft' }, null, null, null] },
    ],
  });
  if (o.tukey) {
    const cs = tukey(o.nhom, c);
    g.tk_md = { ten: 'Mean Difference (I-J)', y_nghia: 'Trung bình nhóm I trừ nhóm J. Dấu * khi Sig. < 0,05: hai nhóm khác nhau có ý nghĩa.', cong_thuc: '\\bar x_I - \\bar x_J' };
    g.tk_se = { ten: 'Std. Error (Tukey)', y_nghia: 'Sai số chuẩn của hiệu hai trung bình, dùng MSW chung của mọi nhóm.', cong_thuc: '\\sqrt{MSW\\left(\\frac1{n_I}+\\frac1{n_J}\\right)}', thay_so: `MSW = ${tx(a.msw, 3)}` };
    g.tk_sig = { ten: 'Sig. (Tukey HSD)', y_nghia: 'p-value của so sánh cặp đã hiệu chỉnh cho việc so sánh nhiều cặp cùng lúc (phân phối khoảng biến thiên chuẩn hoá), nên lớn hơn p-value của kiểm định t riêng lẻ.', cong_thuc: 'q = \\frac{|\\bar x_I - \\bar x_J|}{\\mathrm{SE}/\\sqrt 2},\\ \\text{Sig.} = P(Q_{k,\\,N-k} \\ge q)', ghi_chu: 'Cần bảng phân phối Q hoặc máy tính.' };
    g.tk_ci = { ten: `${pc}% CI (Tukey)`, y_nghia: 'Khoảng tin cậy đồng thời cho hiệu hai trung bình. Không chứa 0 ⇔ cặp đó khác nhau.', cong_thuc: '(\\bar x_I - \\bar x_J) \\pm \\frac{q_{\\alpha;\\,k,\\,N-k}}{\\sqrt 2}\\,\\mathrm{SE}', thay_so: `q_{${tx(1 - c, 2)};\\,${a.k},\\,${a.dfw}} = ${tx(qtukey(c, a.k, a.dfw), 3)}` };
    bang.push({
      tieu_de: 'Multiple Comparisons',
      phu_de: `${o.ten} – Tukey HSD`,
      cot: ['Mean Difference (I-J)', 'Std. Error', 'Sig.', `${pc}% CI – Lower`, `${pc}% CI – Upper`],
      so_cot_nhan: 2,
      hang: cs.map((x, idx) => ({
        nhan: [idx % (a.k - 1) === 0 ? o.nhom[x.i]!.ten : '', o.nhom[x.j]!.ten],
        o: [{ gt: soSpss(x.md, 3) + (x.p < 1 - c ? '*' : ''), id: 'tk_md' }, { gt: soSpss(x.se, 3), id: 'tk_se' }, { gt: sigSpss(x.p), id: 'tk_sig' }, { gt: soSpss(x.ciDuoi, 3), id: 'tk_ci' }, { gt: soSpss(x.ciTren, 3), id: 'tk_ci' }],
      })),
      chu_thich: [`*. The mean difference is significant at the ${fmt(1 - c, 2).replace(',', '.')} level.`],
    });
  }
  return { bang, giai_thich: g };
}


const pt = (x: number) => `${(x * 100).toFixed(1)}%`;

/** Crosstabs + Chi-Square Tests (Pearson, [Yates], Likelihood Ratio, [Fisher], Linear-by-Linear). */
export function bangCrosstabs(o: { bien_hang: string; bien_cot: string; ten_hang: string[]; ten_cot: string[]; O: number[][] }): KetQuaSpss {
  const b = bangCheo(o.O);
  const r = o.O.length;
  const c = o.O[0]!.length;
  const hai = r === 2 && c === 2;
  const g: Record<string, GiaiThich> = {
    ct_o: { ten: 'Count (tần số quan sát O)', y_nghia: 'Số đối tượng thuộc đồng thời mức hàng và mức cột này.', ghi_chu: 'Đếm từ dữ liệu.' },
    ct_t: { ten: 'Total (tổng hàng / tổng cột)', y_nghia: 'Cộng các Count theo hàng hoặc theo cột; ô góc là N.' },
    ct_e: { ten: 'Expected Count (tần số kỳ vọng E)', y_nghia: 'Số đối tượng kỳ vọng ở ô này nếu hai biến độc lập (H₀ đúng). So Count với Expected Count để thấy xu hướng: Count lớn hơn E nghĩa là tổ hợp này xuất hiện nhiều hơn mức độc lập.', cong_thuc: 'E_{ij} = \\frac{(\\text{tổng hàng } i)(\\text{tổng cột } j)}{N}', thay_so: `E_{11} = \\frac{${b.tongHang[0]}\\cdot ${b.tongCot[0]}}{${b.N}} = ${tx(b.E[0]![0]!, 3)}` },
    ct_p: { ten: `% within ${o.bien_hang}`, y_nghia: 'Tỉ lệ của từng mức cột trong mỗi hàng (phân phối có điều kiện theo hàng). So các hàng với nhau, và với hàng Total, để mô tả xu hướng.', cong_thuc: '\\frac{O_{ij}}{\\text{tổng hàng } i}' },
    pearson: { ten: 'Pearson Chi-Square', y_nghia: 'Thống kê kiểm định H₀: hai biến độc lập. Càng lớn khi Count càng lệch Expected Count.', cong_thuc: '\\chi^2 = \\sum \\frac{(O_{ij} - E_{ij})^2}{E_{ij}}', thay_so: `\\chi^2 = ${tx(b.chi2, 3)}` },
    df: { ten: 'df', y_nghia: 'Bậc tự do của χ² trong bảng r × c.', cong_thuc: '(r - 1)(c - 1)', thay_so: `(${r} - 1)(${c} - 1) = ${b.df}` },
    sig: { ten: 'Asymptotic Significance (2-sided)', y_nghia: `${SIG_GT} Tính theo phân phối χ² xấp xỉ, cần điều kiện về tần số kỳ vọng (chú thích a).`, cong_thuc: 'P(\\chi^2_{\\mathrm{df}} \\ge \\chi^2)', thay_so: `P(\\chi^2_{${b.df}} \\ge ${tx(b.chi2, 3)}) = ${tx(b.p, 4)}` },
    lr: { ten: 'Likelihood Ratio (G²)', y_nghia: 'Một thống kê khác cho cùng giả thuyết độc lập; thường gần Pearson χ² và cho cùng kết luận.', cong_thuc: 'G^2 = 2\\sum O_{ij}\\ln\\frac{O_{ij}}{E_{ij}}', thay_so: `G^2 = ${tx(b.G2, 3)}` },
    lbl: { ten: 'Linear-by-Linear Association', y_nghia: 'Kiểm định xu hướng tuyến tính giữa hai biến có thứ bậc (mã hoá 1, 2, …), df = 1. Chỉ có ý nghĩa khi cả hai biến là thứ bậc.', cong_thuc: 'M^2 = (N - 1)r^2', thay_so: `(${b.N} - 1)\\cdot ${tx(b.hsTuongQuan, 4)}^2 = ${tx(b.linear, 3)}`, ghi_chu: 'r là hệ số tương quan giữa mã hàng và mã cột, cần tính trên từng đối tượng.' },
    n: { ten: 'N of Valid Cases', y_nghia: 'Số đối tượng có đủ dữ liệu hai biến.', thay_so: `N = ${b.N}` },
  };
  const hang: HangSpss[] = [];
  o.ten_hang.forEach((t, i) => {
    hang.push({ nhan: [t, 'Count'], o: [...o.O[i]!.map((x) => ({ gt: String(x), id: 'ct_o' })), { gt: String(b.tongHang[i]), id: 'ct_t' }] });
    hang.push({ nhan: ['', 'Expected Count'], o: [...b.E[i]!.map((x) => ({ gt: x.toFixed(1), id: 'ct_e' })), { gt: b.tongHang[i]!.toFixed(1), id: 'ct_t' }] });
    hang.push({ nhan: ['', `% within ${o.bien_hang}`], o: [...o.O[i]!.map((x) => ({ gt: pt(x / b.tongHang[i]!), id: 'ct_p' })), { gt: '100.0%', id: 'ct_p' }] });
  });
  hang.push({ nhan: ['Total', 'Count'], o: [...b.tongCot.map((x) => ({ gt: String(x), id: 'ct_t' })), { gt: String(b.N), id: 'ct_t' }] });
  hang.push({ nhan: ['', `% within ${o.bien_hang}`], o: [...b.tongCot.map((x) => ({ gt: pt(x / b.N), id: 'ct_p' })), { gt: '100.0%', id: 'ct_p' }] });
  const t: HangSpss[] = [{ nhan: ['Pearson Chi-Square'], o: [{ gt: `${soSpss(b.chi2, 3)}ᵃ`, id: 'pearson' }, { gt: String(b.df), id: 'df' }, { gt: sigSpss(b.p), id: 'sig' }, ...(hai ? [null] : [])] }];
  if (hai) {
    g.yates = { ten: 'Continuity Correction (Yates)', y_nghia: 'Pearson χ² có hiệu chỉnh liên tục cho bảng 2×2, thận trọng hơn khi mẫu nhỏ.', cong_thuc: '\\chi^2_Y = \\frac{N(|ad - bc| - N/2)^2}{(a+b)(c+d)(a+c)(b+d)}', thay_so: `\\chi^2_Y = ${tx(b.yates!, 4)}` };
    g.fisher = { ten: "Fisher's Exact Test", y_nghia: 'p-value chính xác (phân phối siêu bội) cho bảng 2×2, dùng khi có ô kỳ vọng nhỏ hơn 5.', ghi_chu: 'Cộng xác suất các bảng cùng tổng hàng, tổng cột nhưng "cực đoan" hơn bảng quan sát.' };
    t.push({ nhan: ['Continuity Correctionᵇ'], o: [{ gt: soSpss(b.yates!, 3), id: 'yates' }, { gt: '1', id: 'df' }, { gt: sigSpss(b.pYates!), id: 'yates' }, null] });
  }
  t.push({ nhan: ['Likelihood Ratio'], o: [{ gt: soSpss(b.G2, 3), id: 'lr' }, { gt: String(b.df), id: 'df' }, { gt: sigSpss(b.pG2), id: 'lr' }, ...(hai ? [null] : [])] });
  if (hai) t.push({ nhan: ["Fisher's Exact Test"], o: [null, null, null, { gt: sigSpss(b.fisher!), id: 'fisher' }] });
  t.push({ nhan: ['Linear-by-Linear Association'], o: [{ gt: soSpss(b.linear, 3), id: 'lbl' }, { gt: '1', id: 'df' }, { gt: sigSpss(b.pLinear), id: 'lbl' }, ...(hai ? [null] : [])] });
  t.push({ nhan: ['N of Valid Cases'], o: [{ gt: String(b.N), id: 'n' }, null, null, ...(hai ? [null] : [])] });
  g.chu_thich = { ten: 'Chú thích a', y_nghia: 'Điều kiện dùng χ²: không quá 20% số ô có E < 5 và mọi E ≥ 1. Vi phạm thì gộp mức hoặc dùng Fisher (2×2).' };
  return {
    giai_thich: g,
    bang: [
      { tieu_de: `${o.bien_hang} * ${o.bien_cot} Crosstabulation`, phu_de: o.bien_cot, cot: [...o.ten_cot, 'Total'], so_cot_nhan: 2, hang },
      {
        tieu_de: 'Chi-Square Tests',
        cot: ['Value', 'df', 'Asymptotic Significance (2-sided)', ...(hai ? ['Exact Sig. (2-sided)'] : [])],
        so_cot_nhan: 1,
        hang: t,
        chu_thich: [
          `a. ${b.soONho5} cells (${(b.tiLeONho5 * 100).toFixed(1)}%) have expected count less than 5. The minimum expected count is ${b.minE.toFixed(2)}.`,
          ...(hai ? ['b. Computed only for a 2x2 table'] : []),
        ],
      },
    ],
  };
}

const MW_GT = (ten: string): Record<string, GiaiThich> => ({
  rk_n: { ten: 'N', y_nghia: 'Cỡ mẫu từng nhóm.' },
  rk_m: { ten: 'Mean Rank (hạng trung bình)', y_nghia: `Xếp hạng chung mọi quan sát của ${ten} từ nhỏ đến lớn (trùng nhau lấy hạng trung bình) rồi lấy trung bình hạng của từng nhóm. Nhóm có hạng trung bình lớn hơn có xu hướng nhận giá trị lớn hơn.`, cong_thuc: '\\bar R_i = R_i/n_i' },
  rk_s: { ten: 'Sum of Ranks', y_nghia: 'Tổng hạng của nhóm.', cong_thuc: 'R_1 + R_2 = \\frac{N(N+1)}{2}' },
});

/** Mann–Whitney U: Ranks + Test Statistics. */
export function bangMannWhitney(o: { ten: string; nhom1: string; nhom2: string; a: number[]; b: number[] }): KetQuaSpss {
  const m = mannWhitney(o.a, o.b);
  const N = m.n1 + m.n2;
  const g: Record<string, GiaiThich> = {
    ...MW_GT(o.ten),
    u: { ten: 'Mann-Whitney U', y_nghia: 'Số cặp (một quan sát nhóm này, một nhóm kia) mà quan sát của nhóm này nhỏ hơn; SPSS in giá trị nhỏ hơn của U₁, U₂.', cong_thuc: 'U_1 = n_1n_2 + \\frac{n_1(n_1+1)}{2} - R_1,\\ U = \\min(U_1, n_1n_2 - U_1)', thay_so: `U_1 = ${m.n1}\\cdot ${m.n2} + \\frac{${m.n1}\\cdot ${m.n1 + 1}}{2} - ${tx(m.R1, 1)} = ${tx(m.U1, 1)},\\ U = ${tx(m.U, 1)}` },
    w: { ten: 'Wilcoxon W', y_nghia: 'Tổng hạng của nhóm có cỡ nhỏ hơn (thống kê tương đương U).', thay_so: `W = ${tx(m.W, 1)}` },
    z: { ten: 'Z', y_nghia: 'Chuẩn hoá U theo xấp xỉ chuẩn (có hiệu chỉnh trùng hạng).', cong_thuc: 'Z = \\frac{U - n_1n_2/2}{\\sqrt{\\frac{n_1n_2}{12}\\left(N + 1 - \\frac{\\sum (t^3 - t)}{N(N-1)}\\right)}}', thay_so: `Z = ${tx(m.z, 3)}` },
    sig: { ten: 'Asymp. Sig. (2-tailed)', y_nghia: `${SIG_GT} H₀: hai tổng thể có cùng phân phối (cùng trung vị khi hai phân phối cùng dạng).`, thay_so: `2P(Z \\ge ${tx(Math.abs(m.z), 3)}) = ${tx(m.p2, 4)}` },
  };
  return {
    giai_thich: g,
    bang: [
      {
        tieu_de: 'Ranks',
        cot: ['N', 'Mean Rank', 'Sum of Ranks'],
        so_cot_nhan: 2,
        hang: [
          { nhan: [o.ten, o.nhom1], o: [{ gt: String(m.n1), id: 'rk_n' }, { gt: soSpss(m.hangTB1, 2), id: 'rk_m' }, { gt: soSpss(m.R1, 2), id: 'rk_s' }] },
          { nhan: ['', o.nhom2], o: [{ gt: String(m.n2), id: 'rk_n' }, { gt: soSpss(m.hangTB2, 2), id: 'rk_m' }, { gt: soSpss(m.R2, 2), id: 'rk_s' }] },
          { nhan: ['', 'Total'], o: [{ gt: String(N), id: 'rk_n' }, null, null] },
        ],
      },
      {
        tieu_de: 'Test Statistics',
        cot: [o.ten],
        so_cot_nhan: 1,
        hang: [
          { nhan: ['Mann-Whitney U'], o: [{ gt: soSpss(m.U, 3), id: 'u' }] },
          { nhan: ['Wilcoxon W'], o: [{ gt: soSpss(m.W, 3), id: 'w' }] },
          { nhan: ['Z'], o: [{ gt: soSpss(m.z, 3), id: 'z' }] },
          { nhan: ['Asymp. Sig. (2-tailed)'], o: [{ gt: sigSpss(m.p2), id: 'sig' }] },
        ],
      },
    ],
  };
}

/** Wilcoxon Signed Ranks: hiệu = biến thứ hai − biến thứ nhất (như SPSS). */
export function bangWilcoxon(o: { ten1: string; ten2: string; x: number[]; y: number[] }): KetQuaSpss {
  const w = wilcoxon(o.y, o.x);
  const cap = `${o.ten2} - ${o.ten1}`;
  const amNho = w.Ttru <= w.Tcong;
  const g: Record<string, GiaiThich> = {
    rk_n: { ten: 'N', y_nghia: `Negative Ranks: số đối tượng có ${o.ten2} < ${o.ten1}; Positive Ranks: ${o.ten2} > ${o.ten1}; Ties: bằng nhau (bị loại khỏi phép tính).` },
    rk_m: { ten: 'Mean Rank', y_nghia: 'Xếp hạng giá trị tuyệt đối của các hiệu khác 0, rồi lấy trung bình hạng của nhóm hiệu âm / dương.' },
    rk_s: { ten: 'Sum of Ranks', y_nghia: 'Tổng hạng của các hiệu âm (T₋) và dương (T₊).', cong_thuc: 'T_+ + T_- = \\frac{n(n+1)}{2}', thay_so: `${tx(w.Tcong, 1)} + ${tx(w.Ttru, 1)} = ${tx((w.n * (w.n + 1)) / 2, 1)}` },
    z: { ten: 'Z', y_nghia: 'Chuẩn hoá tổng hạng nhỏ hơn theo xấp xỉ chuẩn (hiệu chỉnh trùng hạng).', cong_thuc: 'Z = \\frac{\\min(T_+, T_-) - n(n+1)/4}{\\sqrt{\\frac{n(n+1)(2n+1)}{24} - \\frac{\\sum(t^3-t)}{48}}}', thay_so: `Z = ${tx(w.z, 3)}` },
    sig: { ten: 'Asymp. Sig. (2-tailed)', y_nghia: `${SIG_GT} H₀: trung vị của hiệu bằng 0 (hai lần đo như nhau).`, thay_so: `${tx(w.p2, 4)}` },
  };
  return {
    giai_thich: g,
    bang: [
      {
        tieu_de: 'Ranks',
        cot: ['N', 'Mean Rank', 'Sum of Ranks'],
        so_cot_nhan: 2,
        hang: [
          { nhan: [cap, 'Negative Ranks'], o: [{ gt: `${w.soAm}ᵃ`, id: 'rk_n' }, { gt: soSpss(w.soAm ? w.Ttru / w.soAm : 0, 2), id: 'rk_m' }, { gt: soSpss(w.Ttru, 2), id: 'rk_s' }] },
          { nhan: ['', 'Positive Ranks'], o: [{ gt: `${w.soDuong}ᵇ`, id: 'rk_n' }, { gt: soSpss(w.soDuong ? w.Tcong / w.soDuong : 0, 2), id: 'rk_m' }, { gt: soSpss(w.Tcong, 2), id: 'rk_s' }] },
          { nhan: ['', 'Ties'], o: [{ gt: `${w.soBang}ᶜ`, id: 'rk_n' }, null, null] },
          { nhan: ['', 'Total'], o: [{ gt: String(o.x.length), id: 'rk_n' }, null, null] },
        ],
        chu_thich: [`a. ${o.ten2} < ${o.ten1}`, `b. ${o.ten2} > ${o.ten1}`, `c. ${o.ten2} = ${o.ten1}`],
      },
      {
        tieu_de: 'Test Statistics',
        cot: [cap],
        so_cot_nhan: 1,
        hang: [
          { nhan: ['Z'], o: [{ gt: `${soSpss(w.z, 3)}ᵈ`, id: 'z' }] },
          { nhan: ['Asymp. Sig. (2-tailed)'], o: [{ gt: sigSpss(w.p2), id: 'sig' }] },
        ],
        chu_thich: [`d. Based on ${amNho ? 'negative' : 'positive'} ranks.`],
      },
    ],
  };
}

/** Kruskal–Wallis H: Ranks + Test Statistics. */
export function bangKruskal(o: { ten: string; nhom: { ten: string; x: number[] }[] }): KetQuaSpss {
  const k = kruskal(o.nhom.map((x) => x.x));
  const g: Record<string, GiaiThich> = {
    ...MW_GT(o.ten),
    h: { ten: 'Kruskal-Wallis H', y_nghia: 'Đo mức chênh lệch giữa các hạng trung bình của k nhóm; khi H₀ (k nhóm cùng phân phối) đúng, H xấp xỉ χ² với k − 1 bậc tự do.', cong_thuc: 'H = \\frac{12}{N(N+1)}\\sum \\frac{R_i^2}{n_i} - 3(N+1)\\ \\text{(chia thêm hệ số hiệu chỉnh trùng hạng)}', thay_so: `H = ${tx(k.H, 3)}` },
    df: { ten: 'df', y_nghia: 'Số nhóm trừ 1.', thay_so: `${o.nhom.length} - 1 = ${k.df}` },
    sig: { ten: 'Asymp. Sig.', y_nghia: `${SIG_GT} Bác bỏ thì có ít nhất hai nhóm khác nhau (giống ANOVA nhưng dựa trên hạng).`, thay_so: `P(\\chi^2_{${k.df}} \\ge ${tx(k.H, 3)}) = ${tx(k.p, 4)}` },
  };
  return {
    giai_thich: g,
    bang: [
      {
        tieu_de: 'Ranks',
        cot: ['N', 'Mean Rank'],
        so_cot_nhan: 2,
        hang: [
          ...o.nhom.map((x, i) => ({ nhan: [i === 0 ? o.ten : '', x.ten], o: [{ gt: String(x.x.length), id: 'rk_n' }, { gt: soSpss(k.hangTB[i]!, 2), id: 'rk_m' }] })),
          { nhan: ['', 'Total'], o: [{ gt: String(k.N), id: 'rk_n' }, null] },
        ],
      },
      {
        tieu_de: 'Test Statistics',
        cot: [o.ten],
        so_cot_nhan: 1,
        hang: [
          { nhan: ['Kruskal-Wallis H'], o: [{ gt: soSpss(k.H, 3), id: 'h' }] },
          { nhan: ['df'], o: [{ gt: String(k.df), id: 'df' }] },
          { nhan: ['Asymp. Sig.'], o: [{ gt: sigSpss(k.p), id: 'sig' }] },
        ],
      },
    ],
  };
}

/** Correlations (Pearson) giữa hai biến. */
export function bangCorrelations(o: { ten_x: string; ten_y: string; x: number[]; y: number[] }): KetQuaSpss {
  const m = hoiQuy(o.x, o.y);
  const k = kiemDinhR(m.r, m.n);
  const sao = k.p < 0.01 ? '**' : k.p < 0.05 ? '*' : '';
  const r = { gt: soSpss(m.r, 3) + sao, id: 'r' };
  const g: Record<string, GiaiThich> = {
    r1: { ten: 'Pearson Correlation = 1', y_nghia: 'Tương quan của một biến với chính nó luôn bằng 1 (đường chéo của ma trận).' },
    r: {
      ten: 'Pearson Correlation',
      y_nghia: 'Hệ số tương quan tuyến tính r ∈ [−1; 1]: dấu cho chiều (cùng tăng hay ngược chiều), độ lớn cho mức độ chặt của quan hệ tuyến tính. Ma trận đối xứng nên số này in hai lần.',
      cong_thuc: 'r = \\frac{S_{xy}}{\\sqrt{S_{xx}S_{yy}}}',
      thay_so: `r = \\frac{${tx(m.Sxy, 3)}}{\\sqrt{${tx(m.Sxx, 3)}\\cdot ${tx(m.Syy, 3)}}} = ${tx(m.r, 4)}`,
    },
    sig: {
      ten: 'Sig. (2-tailed)',
      y_nghia: `${SIG_GT} H₀: ρ = 0 (hai biến không tương quan tuyến tính).`,
      cong_thuc: 't = \\frac{r\\sqrt{n-2}}{\\sqrt{1-r^2}},\\ df = n - 2',
      thay_so: `t = \\frac{${tx(m.r, 4)}\\sqrt{${m.n - 2}}}{\\sqrt{1 - ${tx(m.r, 4)}^2}} = ${tx(k.t, 3)},\\ p = ${tx(k.p, 4)}`,
    },
    n: { ten: 'N', y_nghia: 'Số cặp quan sát có đủ cả hai biến.' },
  };
  const khoi = (ten: string, laX: boolean) => [
    { nhan: [ten, 'Pearson Correlation'], o: laX ? [{ gt: '1', id: 'r1' }, r] : [r, { gt: '1', id: 'r1' }] },
    { nhan: ['', 'Sig. (2-tailed)'], o: laX ? [null, { gt: sigSpss(k.p), id: 'sig' }] : [{ gt: sigSpss(k.p), id: 'sig' }, null] },
    { nhan: ['', 'N'], o: [{ gt: String(m.n), id: 'n' }, { gt: String(m.n), id: 'n' }] },
  ];
  const chu_thich = sao === '**' ? ['**. Correlation is significant at the 0.01 level (2-tailed).'] : sao === '*' ? ['*. Correlation is significant at the 0.05 level (2-tailed).'] : undefined;
  return {
    giai_thich: g,
    bang: [{ tieu_de: 'Correlations', cot: [o.ten_x, o.ten_y], so_cot_nhan: 2, hang: [...khoi(o.ten_x, true), ...khoi(o.ten_y, false)], chu_thich }],
  };
}

/** Linear Regression: Model Summary, ANOVA, Coefficients (một biến độc lập). */
export function bangRegression(o: { ten_x: string; ten_y: string; x: number[]; y: number[] }): KetQuaSpss {
  const m = hoiQuy(o.x, o.y);
  const pred = `a. Predictors: (Constant), ${o.ten_x}`;
  const g: Record<string, GiaiThich> = {
    R: { ten: 'R', y_nghia: 'Hệ số tương quan bội giữa y và ŷ; với một biến độc lập, R = |r|.', thay_so: `R = |r| = ${tx(Math.abs(m.r), 4)}` },
    r2: {
      ten: 'R Square',
      y_nghia: `Hệ số xác định: tỉ lệ biến thiên của ${o.ten_y} được mô hình giải thích. Ở đây mô hình giải thích ${fmt(m.r2 * 100, 1)}% biến thiên.`,
      cong_thuc: 'R^2 = \\frac{SSR}{SST} = 1 - \\frac{SSE}{SST}',
      thay_so: `R^2 = \\frac{${tx(m.SSR, 3)}}{${tx(m.SST, 3)}} = ${tx(m.r2, 4)}`,
    },
    r2hc: {
      ten: 'Adjusted R Square',
      y_nghia: 'R² hiệu chỉnh theo số biến độc lập k (ở đây k = 1); dùng khi so các mô hình có số biến khác nhau.',
      cong_thuc: 'R^2_{hc} = 1 - (1 - R^2)\\frac{n-1}{n-k-1}',
      thay_so: `1 - (1 - ${tx(m.r2, 4)})\\frac{${m.n - 1}}{${m.df}} = ${tx(m.r2hc, 4)}`,
    },
    s: {
      ten: 'Std. Error of the Estimate',
      y_nghia: 'Độ lệch chuẩn của phần dư: điểm thực tế lệch khỏi đường hồi quy trung bình khoảng chừng này.',
      cong_thuc: 's = \\sqrt{MSE} = \\sqrt{\\frac{SSE}{n-2}}',
      thay_so: `s = \\sqrt{\\frac{${tx(m.SSE, 3)}}{${m.df}}} = ${tx(m.s, 4)}`,
    },
    ssr: { ten: 'Sum of Squares – Regression (SSR)', y_nghia: 'Phần biến thiên được đường hồi quy giải thích.', cong_thuc: 'SSR = \\sum(\\hat y_i - \\bar y)^2 = b_1 S_{xy}', thay_so: `SSR = ${tx(m.b1, 4)}\\cdot ${tx(m.Sxy, 3)} = ${tx(m.SSR, 3)}` },
    sse: { ten: 'Sum of Squares – Residual (SSE)', y_nghia: 'Phần biến thiên còn lại (tổng bình phương phần dư), đường bình phương nhỏ nhất làm số này bé nhất.', cong_thuc: 'SSE = \\sum(y_i - \\hat y_i)^2 = SST - SSR', thay_so: `SSE = ${tx(m.SST, 3)} - ${tx(m.SSR, 3)} = ${tx(m.SSE, 3)}` },
    sst: { ten: 'Sum of Squares – Total (SST)', y_nghia: `Tổng biến thiên của ${o.ten_y} quanh trung bình.`, cong_thuc: 'SST = \\sum(y_i - \\bar y)^2 = S_{yy}', thay_so: `SST = ${tx(m.SST, 3)}` },
    df: { ten: 'df', y_nghia: 'Regression: k = 1; Residual: n − 2; Total: n − 1.', thay_so: `1 + ${m.df} = ${m.n - 1}` },
    ms: { ten: 'Mean Square', y_nghia: 'Tổng bình phương chia bậc tự do; MS Residual = MSE = s².', thay_so: `MSR = ${tx(m.SSR, 3)},\\ MSE = \\frac{${tx(m.SSE, 3)}}{${m.df}} = ${tx(m.mse, 3)}` },
    F: { ten: 'F', y_nghia: 'Kiểm định mô hình có ý nghĩa (H₀: β₁ = 0). Với một biến độc lập, F = t² của hệ số góc.', cong_thuc: 'F = \\frac{MSR}{MSE}', thay_so: `F = \\frac{${tx(m.SSR, 3)}}{${tx(m.mse, 3)}} = ${tx(m.F, 3)} = ${tx(m.tB1, 3)}^2` },
    sigF: { ten: 'Sig. (ANOVA)', y_nghia: `${SIG_GT} H₀: β₁ = 0 (mô hình không giải thích được ${o.ten_y}).`, thay_so: `P(F(1; ${m.df}) \\ge ${tx(m.F, 3)}) = ${tx(m.pF, 6)}` },
    b0: { ten: 'B – (Constant)', y_nghia: `Hệ số chặn b₀: giá trị dự báo của ${o.ten_y} khi ${o.ten_x} = 0 (chỉ có nghĩa thực tế nếu 0 nằm trong miền dữ liệu).`, cong_thuc: 'b_0 = \\bar y - b_1\\bar x', thay_so: `b_0 = ${tx(m.ybar, 4)} - ${tx(m.b1, 4)}\\cdot ${tx(m.xbar, 4)} = ${tx(m.b0, 3)}` },
    b1: { ten: `B – ${o.ten_x}`, y_nghia: `Hệ số góc b₁: khi ${o.ten_x} tăng 1 đơn vị, ${o.ten_y} trung bình thay đổi b₁ đơn vị.`, cong_thuc: 'b_1 = \\frac{S_{xy}}{S_{xx}}', thay_so: `b_1 = \\frac{${tx(m.Sxy, 3)}}{${tx(m.Sxx, 3)}} = ${tx(m.b1, 3)}` },
    se0: { ten: 'Std. Error – (Constant)', y_nghia: 'Sai số chuẩn của b₀.', cong_thuc: 's_{b_0} = s\\sqrt{\\frac{1}{n} + \\frac{\\bar x^2}{S_{xx}}}', thay_so: `${tx(m.s, 4)}\\sqrt{\\frac{1}{${m.n}} + \\frac{${tx(m.xbar, 4)}^2}{${tx(m.Sxx, 3)}}} = ${tx(m.seB0, 3)}` },
    se1: { ten: `Std. Error – ${o.ten_x}`, y_nghia: 'Sai số chuẩn của b₁.', cong_thuc: 's_{b_1} = \\frac{s}{\\sqrt{S_{xx}}}', thay_so: `\\frac{${tx(m.s, 4)}}{\\sqrt{${tx(m.Sxx, 3)}}} = ${tx(m.seB1, 3)}` },
    beta: { ten: 'Standardized Coefficients Beta', y_nghia: 'Hệ số góc khi cả hai biến đã chuẩn hoá; với một biến độc lập, Beta = r.', cong_thuc: '\\beta = b_1\\frac{s_x}{s_y} = r', thay_so: `\\beta = ${tx(m.r, 3)}` },
    t0: { ten: 't – (Constant)', y_nghia: 'Kiểm định H₀: β₀ = 0.', cong_thuc: 't = \\frac{b_0}{s_{b_0}}', thay_so: `t = \\frac{${tx(m.b0, 3)}}{${tx(m.seB0, 3)}} = ${tx(m.tB0, 3)}` },
    t1: { ten: `t – ${o.ten_x}`, y_nghia: `Kiểm định H₀: β₁ = 0 (${o.ten_x} không ảnh hưởng tuyến tính tới ${o.ten_y}), df = n − 2.`, cong_thuc: 't = \\frac{b_1}{s_{b_1}}', thay_so: `t = \\frac{${tx(m.b1, 3)}}{${tx(m.seB1, 3)}} = ${tx(m.tB1, 3)}` },
    sig0: { ten: 'Sig. – (Constant)', y_nghia: `${SIG_GT} Thường không quan tâm.`, thay_so: `p = ${tx(m.pB0, 6)}` },
    sig1: { ten: `Sig. – ${o.ten_x}`, y_nghia: `${SIG_GT} Trùng Sig. của bảng ANOVA khi chỉ có một biến độc lập.`, thay_so: `2P(T \\ge ${tx(Math.abs(m.tB1), 3)}) = ${tx(m.pB1, 6)}` },
  };
  return {
    giai_thich: g,
    bang: [
      {
        tieu_de: 'Model Summary',
        cot: ['R', 'R Square', 'Adjusted R Square', 'Std. Error of the Estimate'],
        so_cot_nhan: 1,
        hang: [{ nhan: ['1'], o: [{ gt: soSpss(Math.abs(m.r), 3) + 'ᵃ', id: 'R' }, { gt: soSpss(m.r2, 3), id: 'r2' }, { gt: soSpss(m.r2hc, 3), id: 'r2hc' }, { gt: soSpss(m.s, 5), id: 's' }] }],
        chu_thich: [pred],
      },
      {
        tieu_de: 'ANOVAᵃ',
        cot: ['Sum of Squares', 'df', 'Mean Square', 'F', 'Sig.'],
        so_cot_nhan: 2,
        hang: [
          { nhan: ['1', 'Regression'], o: [{ gt: soSpss(m.SSR, 3), id: 'ssr' }, { gt: '1', id: 'df' }, { gt: soSpss(m.SSR, 3), id: 'ms' }, { gt: soSpss(m.F, 3), id: 'F' }, { gt: sigSpss(m.pF) + 'ᵇ', id: 'sigF' }] },
          { nhan: ['', 'Residual'], o: [{ gt: soSpss(m.SSE, 3), id: 'sse' }, { gt: String(m.df), id: 'df' }, { gt: soSpss(m.mse, 3), id: 'ms' }, null, null] },
          { nhan: ['', 'Total'], o: [{ gt: soSpss(m.SST, 3), id: 'sst' }, { gt: String(m.n - 1), id: 'df' }, null, null, null] },
        ],
        chu_thich: [`a. Dependent Variable: ${o.ten_y}`, `b. Predictors: (Constant), ${o.ten_x}`],
      },
      {
        tieu_de: 'Coefficientsᵃ',
        phu_de: 'B, Std. Error: Unstandardized Coefficients; Beta: Standardized Coefficients',
        cot: ['B', 'Std. Error', 'Beta', 't', 'Sig.'],
        so_cot_nhan: 2,
        hang: [
          { nhan: ['1', '(Constant)'], o: [{ gt: soSpss(m.b0, 3), id: 'b0' }, { gt: soSpss(m.seB0, 3), id: 'se0' }, null, { gt: soSpss(m.tB0, 3), id: 't0' }, { gt: sigSpss(m.pB0), id: 'sig0' }] },
          { nhan: ['', o.ten_x], o: [{ gt: soSpss(m.b1, 3), id: 'b1' }, { gt: soSpss(m.seB1, 3), id: 'se1' }, { gt: soSpss(m.r, 3), id: 'beta' }, { gt: soSpss(m.tB1, 3), id: 't1' }, { gt: sigSpss(m.pB1), id: 'sig1' }] },
        ],
        chu_thich: [`a. Dependent Variable: ${o.ten_y}`],
      },
    ],
  };
}
