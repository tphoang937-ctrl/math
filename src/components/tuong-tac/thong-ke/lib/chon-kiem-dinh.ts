/**
 * Sơ đồ chọn phép kiểm định: cây câu hỏi, mỗi lá là một phép kiểm định kèm menu SPSS, bảng cần đọc,
 * giả thuyết và bài học tương ứng. Test: tests/unit/thong-ke/chon-kiem-dinh.test.ts.
 */

export interface KetQua {
  loai: 'ket-qua';
  ten: string;
  /** đường menu SPSS */
  spss: string;
  /** các bảng SPSS cần đọc */
  bang: string[];
  gia_thuyet: string;
  /** điều kiện / lưu ý khi dùng */
  luu_y?: string;
  /** id bài học đầy đủ mon/chuong/bai */
  bai: string;
}

export interface LuaChon {
  id: string;
  nhan: string;
  goi_y?: string;
  tiep: Nut;
}

export interface CauHoi {
  loai: 'cau-hoi';
  cau_hoi: string;
  lua_chon: LuaChon[];
}

export type Nut = CauHoi | KetQua;

const chuan = (co: KetQua, khong: KetQua, doiTuong = 'mỗi nhóm'): CauHoi => ({
  loai: 'cau-hoi',
  cau_hoi: `Dữ liệu ${doiTuong} xấp xỉ chuẩn (Shapiro–Wilk Sig. > 0,05) hoặc cỡ mẫu đủ lớn (từ 30)?`,
  lua_chon: [
    { id: 'co', nhan: 'Có', goi_y: 'dùng kiểm định tham số', tiep: co },
    { id: 'khong', nhan: 'Không', goi_y: 'mẫu nhỏ, lệch hoặc thang thứ bậc: dùng kiểm định theo hạng', tiep: khong },
  ],
});

const PHI = 'thong-ke/dinh-tinh-phi-tham-so/kiem-dinh-phi-tham-so';

export const CAY: CauHoi = {
  loai: 'cau-hoi',
  cau_hoi: 'Đề bài muốn làm gì với dữ liệu?',
  lua_chon: [
    {
      id: 'mo-ta',
      nhan: 'Mô tả một biến định lượng',
      goi_y: 'trung bình, trung vị, độ lệch chuẩn, độ lệch, độ nhọn…',
      tiep: {
        loai: 'ket-qua',
        ten: 'Thống kê mô tả',
        spss: 'Analyze → Descriptive Statistics → Frequencies (hoặc Descriptives, Explore)',
        bang: ['Statistics', 'Descriptives'],
        gia_thuyet: 'Không kiểm định: giải thích từng số đặc trưng và xếp vào ba nhóm (trung tâm, phân tán, phân bố).',
        bai: 'thong-ke/thong-ke-mo-ta/mau-thong-ke-mo-ta',
      },
    },
    {
      id: 'chuan',
      nhan: 'Kiểm tra dữ liệu có phân phối chuẩn không',
      tiep: {
        loai: 'ket-qua',
        ten: 'Kiểm định phân phối chuẩn',
        spss: 'Analyze → Descriptive Statistics → Explore → Plots → Normality plots with tests',
        bang: ['Tests of Normality'],
        gia_thuyet: 'H₀: tổng thể có phân phối chuẩn. Sig. ≤ α thì bác bỏ tính chuẩn.',
        luu_y: 'Đọc cột Shapiro–Wilk khi mẫu không quá lớn.',
        bai: PHI,
      },
    },
    {
      id: 'tb',
      nhan: 'So sánh trung bình (biến định lượng)',
      goi_y: 'thời gian, điểm, cân nặng, doanh thu…',
      tiep: {
        loai: 'cau-hoi',
        cau_hoi: 'So sánh bao nhiêu nhóm?',
        lua_chon: [
          {
            id: 'mot',
            nhan: 'Một mẫu với một giá trị cho trước μ₀',
            goi_y: '“trung bình có bằng 40 giây như báo cáo?”',
            tiep: chuan(
              {
                loai: 'ket-qua',
                ten: 'One-Sample T Test',
                spss: 'Analyze → Compare Means → One-Sample T Test (Test Value = μ₀)',
                bang: ['One-Sample Statistics', 'One-Sample Test'],
                gia_thuyet: 'H₀: μ = μ₀. Một phía: chia Sig. (2-tailed) cho 2 khi dấu của t đúng hướng H₁.',
                bai: 'thong-ke/kiem-dinh/kiem-dinh-trung-binh',
              },
              {
                loai: 'ket-qua',
                ten: 'Wilcoxon dấu hạng một mẫu',
                spss: 'Analyze → Nonparametric Tests → One Sample (Wilcoxon signed-rank, trung vị giả thuyết)',
                bang: ['Hypothesis Test Summary'],
                gia_thuyet: 'H₀: trung vị bằng m₀. Cách tính như Wilcoxon cặp với hiệu d = x − m₀.',
                bai: PHI,
              },
              'của mẫu',
            ),
          },
          {
            id: 'hai',
            nhan: 'Hai nhóm',
            tiep: {
              loai: 'cau-hoi',
              cau_hoi: 'Hai nhóm độc lập hay theo cặp (cùng đối tượng đo hai lần, hoặc ghép cặp)?',
              lua_chon: [
                {
                  id: 'doc-lap',
                  nhan: 'Độc lập',
                  goi_y: 'nam / nữ, ca ngày / ca tối…',
                  tiep: chuan(
                    {
                      loai: 'ket-qua',
                      ten: 'Independent-Samples T Test',
                      spss: 'Analyze → Compare Means → Independent-Samples T Test',
                      bang: ['Group Statistics', 'Independent Samples Test'],
                      gia_thuyet: 'Bước 1 Levene, H₀: σ₁² = σ₂² (chọn dòng Equal variances assumed / not assumed). Bước 2 t, H₀: μ₁ = μ₂.',
                      bai: 'thong-ke/so-sanh-trung-binh/so-sanh-hai-mau',
                    },
                    {
                      loai: 'ket-qua',
                      ten: 'Mann–Whitney U',
                      spss: 'Analyze → Nonparametric Tests → Legacy Dialogs → 2 Independent Samples',
                      bang: ['Ranks', 'Test Statistics'],
                      gia_thuyet: 'H₀: hai tổng thể cùng phân phối (cùng trung vị khi cùng dạng).',
                      bai: PHI,
                    },
                  ),
                },
                {
                  id: 'cap',
                  nhan: 'Theo cặp',
                  goi_y: 'trước / sau, hai sản phẩm cùng người đánh giá…',
                  tiep: chuan(
                    {
                      loai: 'ket-qua',
                      ten: 'Paired-Samples T Test',
                      spss: 'Analyze → Compare Means → Paired-Samples T Test',
                      bang: ['Paired Samples Statistics', 'Paired Samples Correlations', 'Paired Samples Test'],
                      gia_thuyet: 'H₀: μ_d = 0 (trung bình của hiệu bằng 0).',
                      bai: 'thong-ke/so-sanh-trung-binh/t-theo-cap',
                    },
                    {
                      loai: 'ket-qua',
                      ten: 'Wilcoxon dấu hạng',
                      spss: 'Analyze → Nonparametric Tests → Legacy Dialogs → 2 Related Samples',
                      bang: ['Ranks', 'Test Statistics'],
                      gia_thuyet: 'H₀: trung vị của hiệu bằng 0.',
                      bai: PHI,
                    },
                    'của hiệu từng cặp',
                  ),
                },
              ],
            },
          },
          {
            id: 'nhieu',
            nhan: 'Ba nhóm trở lên (độc lập)',
            tiep: chuan(
              {
                loai: 'ket-qua',
                ten: 'One-Way ANOVA',
                spss: 'Analyze → Compare Means → One-Way ANOVA (Options: Descriptive, Homogeneity; Post Hoc: Tukey)',
                bang: ['Descriptives', 'Test of Homogeneity of Variances', 'ANOVA', 'Multiple Comparisons'],
                gia_thuyet: 'H₀: μ₁ = μ₂ = … = μ_k. Bác bỏ thì xem Tukey để biết cặp nào khác nhau.',
                bai: 'thong-ke/so-sanh-trung-binh/anova-mot-nhan-to',
              },
              {
                loai: 'ket-qua',
                ten: 'Kruskal–Wallis H',
                spss: 'Analyze → Nonparametric Tests → Legacy Dialogs → K Independent Samples',
                bang: ['Ranks', 'Test Statistics'],
                gia_thuyet: 'H₀: k tổng thể cùng phân phối.',
                bai: PHI,
              },
            ),
          },
        ],
      },
    },
    {
      id: 'ti-le',
      nhan: 'Tỉ lệ, biến định tính (đếm số lượng)',
      goi_y: 'có / không, khỏi / không khỏi, nhóm A / B / C…',
      tiep: {
        loai: 'cau-hoi',
        cau_hoi: 'Bài toán về tỉ lệ thuộc dạng nào?',
        lua_chon: [
          {
            id: 'mot',
            nhan: 'Một tỉ lệ so với giá trị cho trước p₀',
            tiep: {
              loai: 'ket-qua',
              ten: 'Binomial Test',
              spss: 'Analyze → Nonparametric Tests → Legacy Dialogs → Binomial (Test Proportion = p₀)',
              bang: ['Binomial Test'],
              gia_thuyet: 'H₀: p = p₀. Đọc chú thích a để biết phía của H₁ khi Sig. là 1-tailed.',
              bai: 'thong-ke/kiem-dinh/kiem-dinh-ti-le',
            },
          },
          {
            id: 'hai',
            nhan: 'Hai tỉ lệ của hai nhóm độc lập',
            goi_y: 'tỉ lệ khỏi bệnh của thuốc A và thuốc B',
            tiep: {
              loai: 'ket-qua',
              ten: 'So sánh hai tỉ lệ (Crosstabs 2×2)',
              spss: 'Analyze → Descriptive Statistics → Crosstabs (Statistics: Chi-square; Cells: Expected, Residuals)',
              bang: ['Case Processing Summary', 'Crosstabulation', 'Chi-Square Tests'],
              gia_thuyet: 'H₀: p₁ = p₂. Pearson χ² = z²; một phía: dùng z hoặc Fisher (1-sided) và xét hướng.',
              bai: 'thong-ke/dinh-tinh-phi-tham-so/so-sanh-hai-ti-le',
            },
          },
          {
            id: 'bang',
            nhan: 'Hai biến định tính có liên hệ (độc lập) không',
            goi_y: 'mức hút thuốc và huyết áp',
            tiep: {
              loai: 'ket-qua',
              ten: 'Kiểm định độc lập khi bình phương',
              spss: 'Analyze → Descriptive Statistics → Crosstabs (Statistics: Chi-square)',
              bang: ['Case Processing Summary', 'Crosstabulation', 'Chi-Square Tests'],
              gia_thuyet: 'H₀: hai biến độc lập. Điều kiện: không quá 20% ô có E < 5 và mọi E ≥ 1 (chú thích a).',
              bai: 'thong-ke/dinh-tinh-phi-tham-so/kiem-dinh-chi-binh-phuong',
            },
          },
          {
            id: 'phu-hop',
            nhan: 'Một biến nhiều loại có theo tỉ lệ cho trước không',
            goi_y: '“khách chia đều cho 4 quầy?”',
            tiep: {
              loai: 'ket-qua',
              ten: 'Kiểm định phù hợp khi bình phương',
              spss: 'Analyze → Nonparametric Tests → Legacy Dialogs → Chi-square (Expected Values)',
              bang: ['Frequencies (Observed N, Expected N, Residual)', 'Test Statistics'],
              gia_thuyet: 'H₀: phân phối đúng theo các tỉ lệ cho trước; df = số loại − 1.',
              bai: 'thong-ke/dinh-tinh-phi-tham-so/kiem-dinh-chi-binh-phuong',
            },
          },
        ],
      },
    },
    {
      id: 'lien-he',
      nhan: 'Quan hệ giữa hai biến định lượng, dự báo',
      tiep: {
        loai: 'ket-qua',
        ten: 'Tương quan Pearson và hồi quy tuyến tính',
        spss: 'Analyze → Correlate → Bivariate; Analyze → Regression → Linear',
        bang: ['Correlations', 'Model Summary', 'ANOVA', 'Coefficients'],
        gia_thuyet: 'H₀: ρ = 0, tương đương H₀: β₁ = 0 khi chỉ có một biến độc lập.',
        bai: 'thong-ke/hoi-quy/hoi-quy-tuyen-tinh',
      },
    },
  ],
};

/** Nút đạt được sau dãy id lựa chọn; id không có thì báo lỗi. */
export function diTheo(duong: string[], goc: Nut = CAY): Nut {
  let n: Nut = goc;
  for (const id of duong) {
    if (n.loai !== 'cau-hoi') throw new Error(`Đã tới kết quả, không đi tiếp được với "${id}"`);
    const lc: LuaChon | undefined = n.lua_chon.find((l) => l.id === id);
    if (!lc) throw new Error(`Không có lựa chọn "${id}"`);
    n = lc.tiep;
  }
  return n;
}

/** Mọi kết quả (lá) của cây. */
export function cacKetQua(goc: Nut = CAY): KetQua[] {
  return goc.loai === 'ket-qua' ? [goc] : goc.lua_chon.flatMap((l) => cacKetQua(l.tiep));
}
