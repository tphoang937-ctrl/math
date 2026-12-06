# Đề cương môn Toán thống kê

Môn thống kê suy diễn cho sinh viên Khoa học dữ liệu: từ mẫu và các đặc trưng mẫu, qua phân phối
mẫu và ước lượng, tới các phép kiểm định giả thuyết hay dùng nhất và cách đọc bảng kết quả SPSS.
Nội dung tái sử dụng dự án ôn tập của chủ dự án (**On_tap_LTTK**: các thư mục `Tổng quan`,
`Dạng bài`, `Chỉ số`, `Bài thực hành`, `Đề thi`), viết lại thành bài học theo khung của trang,
và giáo trình *Thống kê và ứng dụng* (Đặng Hùng Thắng) cho phần lý thuyết.

Cấu trúc máy đọc được nằm ở `src/content/mon/thong-ke.yaml` (id bài, độ khó, tiên quyết). Tệp
này là bản mô tả cho người đọc: khái niệm chính, phụ thuộc, minh hoạ tương tác dự kiến, nguồn
ví dụ và các câu Thực chiến gắn vào từng bài. Ký hiệu độ khó: 1 = cơ bản, 2 = trung bình,
3 = nâng cao.

## Hai mạch song song trong mỗi bài kiểm định

Câu thi của môn cho sẵn bảng kết quả SPSS và hỏi ba ý: (a) giải thích các số trong bảng,
(b) chỉ ra nguồn gốc các số có đủ dữ kiện (công thức, thay số), (c) kiểm định và kết luận ở mức
$\alpha = 5\%$. Vì vậy mỗi bài kiểm định dạy song song:

1. **Phép tính gốc**: giả thuyết, điều kiện áp dụng, thống kê kiểm định, phân phối của nó khi
   $H_0$ đúng, bậc tự do, miền bác bỏ và p-value; làm tay được trên dữ liệu nhỏ.
2. **Bảng SPSS tương ứng**: bảng nào, hàng nào, cột nào; số nào suy ra được từ số nào (ý b);
   bẫy về dấu, về hàng "phương sai bằng nhau", về một phía / hai phía.

Quy trình 4 bước (đặt giả thuyết → kiểm tra giả định → so sánh Sig. với $\alpha$ → quyết định và
kết luận bằng lời) được dạy ở bài 3.1 và dùng lại nguyên văn ở mọi bài sau.

## Thay đổi so với lộ trình khung

- Giữ nguyên mọi id đang được tham chiếu: `thong-ke-mo-ta/mau-thong-ke-mo-ta`,
  `uoc-luong/hop-ly-cuc-dai` (môn Toán cho ML), và giữ id bài `kiem-dinh-gia-thuyet`,
  `so-sanh-hai-mau`, `kiem-dinh-chi-binh-phuong`, `hoi-quy-tuyen-tinh`.
- Chương "Kiểm định giả thuyết" của khung (3 bài) tách thành ba chương cho khớp các dạng bài của
  dự án ôn tập: kiểm định một mẫu, so sánh các trung bình, dữ liệu định tính và phi tham số.
  Hai bài `so-sanh-hai-mau` và `kiem-dinh-chi-binh-phuong` chuyển sang chương mới (id đầy đủ đổi
  thành `so-sanh-trung-binh/so-sanh-hai-mau` và `dinh-tinh-phi-tham-so/kiem-dinh-chi-binh-phuong`;
  hai bài chưa có nội dung, không môn nào, câu thi nào tham chiếu).
- `kiem-dinh-gia-thuyet` giờ là bài nguyên lý (p-value, sai lầm loại I, II, lực kiểm định);
  kiểm định trung bình và tỉ lệ một mẫu tách thành hai bài riêng.
- Thêm bài: `kiem-dinh-trung-binh`, `kiem-dinh-ti-le`, `t-theo-cap`, `anova-mot-nhan-to`,
  `so-sanh-hai-ti-le`, `kiem-dinh-phi-tham-so`, và chương tổng hợp `tong-hop-spss`.

## Sơ đồ phụ thuộc

```
Ch.1  mau-thong-ke-mo-ta ─► phan-phoi-mau
Ch.2  uoc-luong-diem ─► khoang-tin-cay        uoc-luong-diem ─► hop-ly-cuc-dai
Ch.3  khoang-tin-cay ─► kiem-dinh-gia-thuyet ─► kiem-dinh-trung-binh
                                            └─► kiem-dinh-ti-le
Ch.4  kiem-dinh-trung-binh ─► t-theo-cap ─► so-sanh-hai-mau ─► anova-mot-nhan-to
Ch.5  kiem-dinh-ti-le + so-sanh-hai-mau ─► so-sanh-hai-ti-le ─► kiem-dinh-chi-binh-phuong
      anova-mot-nhan-to + t-theo-cap ─► kiem-dinh-phi-tham-so
Ch.6  kiem-dinh-trung-binh ─► hoi-quy-tuyen-tinh
Ch.7  (mọi bài kiểm định) ─► chon-phep-kiem-dinh
```

Tiên quyết khác môn: `xac-suat/bien-ngau-nhien-roi-rac/ky-vong-phuong-sai`,
`.../phan-phoi-nhi-thuc`, `xac-suat/bien-ngau-nhien-lien-tuc/phan-phoi-chuan`,
`xac-suat/dinh-ly-gioi-han/luat-so-lon`, `.../dinh-ly-gioi-han-trung-tam`,
`xac-suat/vecto-ngau-nhien/hiep-phuong-sai`, `giai-tich-2/dao-ham-rieng/cuc-tri-nhieu-bien`.

## Thư viện và thành phần

- Logic tính toán: `src/components/tuong-tac/thong-ke/lib/` (đặc trưng mẫu, tứ phân vị, khoảng
  tin cậy, các thống kê kiểm định và p-value, Levene, ANOVA, khi bình phương, kiểm định nhị thức
  chính xác, Mann–Whitney, Wilcoxon, hồi quy). Hàm mật độ, hàm phân phối và phân vị của
  chuẩn, Student, khi bình phương, Fisher, nhị thức **dùng lại** thư viện của môn Xác suất
  (`src/components/tuong-tac/xac-suat/lib/phan-phoi.ts`), không viết lại.
- Mọi số liệu trong lời giải được đối chiếu bằng test (`tests/unit/thong-ke/`) với giá trị tính
  độc lập (scipy) và với số SPSS in trong bảng.
- **BangSPSS** (thành phần tái sử dụng): vẽ một bảng kết quả kiểu SPSS từ dữ liệu khai báo
  (tiêu đề bảng, hàng, cột, chú thích a, b); bấm vào một ô để thấy tên cột, ý nghĩa, công thức
  (KaTeX qua `Tex` của lõi) và phép thay số kiểm lại giá trị in trong bảng; ô nào không suy ra
  được từ dữ liệu trong bảng thì nói rõ. Dùng ở mọi bài từ chương 3.

---

## Chương 1. Mẫu và thống kê mô tả (độ khó 1)

### 1.1 `mau-thong-ke-mo-ta`: Mẫu ngẫu nhiên và các đặc trưng mẫu (1)
- Khái niệm: tổng thể, mẫu, tham số, thống kê; biến định tính / định lượng; bảng tần số, tần số
  ghép lớp; trung bình, trung vị, mốt; phương sai mẫu (chia $n - 1$), độ lệch chuẩn, hệ số biến
  thiên; tứ phân vị, IQR, biểu đồ hộp, giá trị ngoại lai; độ lệch (Skewness), độ nhọn (Kurtosis).
- SPSS: bảng Descriptives / Explore (Mean, Median, Variance, Std. Deviation, Range, IQR,
  Skewness, Kurtosis; cột Std. Error).
- Minh hoạ: **DuLieuMau**: dải điểm dữ liệu trên trục số, kéo từng điểm; trung bình, trung vị,
  độ lệch chuẩn, biểu đồ hộp cập nhật; kéo một điểm ra xa để thấy trung bình và $S$ nhạy với
  ngoại lai còn trung vị, IQR thì không.
- Nguồn ví dụ: Dạng 01, chỉ số N, Mean, Std. Deviation; Bài thực hành 01 (bảng Descriptives).

### 1.2 `phan-phoi-mau`: Phân phối mẫu – khi bình phương, Student và Fisher (2)
- Khái niệm: phân phối của $\bar X$, $E(\bar X) = \mu$, $D(\bar X) = \sigma^2/n$, sai số chuẩn
  $\mathrm{SE} = S/\sqrt n$; $\chi^2(n)$, $t(n)$, $F(m, n)$ và phân vị; định lý về $(\bar X, S^2)$
  của mẫu chuẩn; $T = \frac{\bar X - \mu}{S/\sqrt n} \sim t(n-1)$; bậc tự do là gì.
- Minh hoạ: **LayMauLap**: chọn tổng thể (chuẩn, lệch phải, đều, hai đỉnh) và cỡ mẫu $n$, bấm
  lấy mẫu lặp; histogram của $\bar x$ dần khớp $N(\mu; \sigma^2/n)$, độ rộng co theo $1/\sqrt n$.
  **BangTra**: thanh trượt bậc tự do, so $t(\mathrm{df})$ với $N(0; 1)$, tra phân vị và xác
  suất đuôi của $t$, $\chi^2$, $F$ (thay bảng tra giấy).
- Nguồn ví dụ: chỉ số Std. Error Mean, df.

## Chương 2. Ước lượng tham số (độ khó 2)

### 2.1 `uoc-luong-diem`: Ước lượng điểm (2)
- Khái niệm: ước lượng, ước lượng không chệch, vững, hiệu quả; $\bar X$, $S^2$ (vì sao chia
  $n - 1$), tỉ lệ mẫu $\hat p$; sai số chuẩn của ước lượng; phương pháp mômen.
- Minh hoạ: **ChechKhongChech**: mô phỏng nhiều mẫu nhỏ, so trung bình của $\frac1n\sum(x_i-\bar x)^2$
  và $S^2$ với $\sigma^2$ thật.

### 2.2 `khoang-tin-cay`: Khoảng tin cậy (2)
- Khái niệm: khoảng tin cậy cho trung bình ($\sigma$ đã biết: $z$; chưa biết: $t$), cho tỉ lệ,
  (giới thiệu) cho phương sai; độ chính xác $\varepsilon$; xác định cỡ mẫu; ý nghĩa đúng của
  "độ tin cậy 95%".
- SPSS: dòng "95% Confidence Interval for Mean" của Explore; khoảng tin cậy của hiệu trong
  One-Sample Test (Test Value = 0).
- Minh hoạ: **KhoangTinCay**: (1) thanh trượt $n$, độ tin cậy, $S$: khoảng co giãn, công thức
  thay số trực tiếp; (2) mô phỏng 100 khoảng tin cậy từ 100 mẫu, đếm khoảng trúng $\mu$.
- Nguồn ví dụ: Bài thực hành 01 (khoảng 95% và 99% cho thời gian chờ).

### 2.3 `hop-ly-cuc-dai`: Ước lượng hợp lý cực đại (3)
- Khái niệm: hàm hợp lý, log-hợp lý, phương trình hợp lý; MLE cho Bernoulli, Poisson, chuẩn,
  mũ; so với phương pháp mômen; tính bất biến; liên hệ với hàm mất mát (Toán cho ML).
- Minh hoạ: **HamHopLy**: dữ liệu cố định, kéo tham số, đường log-hợp lý và tiếp tuyến; đỉnh là MLE.

## Chương 3. Kiểm định giả thuyết một mẫu (độ khó 2)

### 3.1 `kiem-dinh-gia-thuyet`: Bài toán kiểm định – p-value, sai lầm loại I và loại II (2)
- Khái niệm: $H_0$, $H_1$ (một phía, hai phía; $H_0$ luôn chứa dấu bằng); thống kê kiểm định;
  miền bác bỏ; mức ý nghĩa $\alpha$; p-value (định nghĩa đúng và các cách hiểu sai); sai lầm
  loại I, loại II, lực kiểm định $1 - \beta$; quan hệ với khoảng tin cậy; **quy trình 4 bước**;
  cách viết kết luận ("chưa đủ cơ sở bác bỏ $H_0$"); $\mathrm{Sig.} = .000$ nghĩa là $p < 0{,}001$.
- Minh hoạ: **VungBacBo**: đường cong của thống kê kiểm định khi $H_0$ đúng ($z$ hoặc $t$ với
  df chọn được); chọn $H_1$ (hai phía, trái, phải), kéo $\alpha$ và giá trị thống kê; tô miền bác
  bỏ và diện tích p-value, báo quyết định. Bật "khi $H_1$ đúng" để thấy đường cong thứ hai, diện
  tích $\beta$ và lực kiểm định thay đổi theo hiệu thật và cỡ mẫu.
- Nguồn: Tổng quan 03 (quy trình 4 bước), chỉ số Sig.

### 3.2 `kiem-dinh-trung-binh`: Kiểm định trung bình một mẫu (One-Sample T Test) (2)
- Khái niệm: kiểm định $z$ ($\sigma$ đã biết) và $t$ ($\sigma$ chưa biết); điều kiện (chuẩn hoặc
  $n$ lớn); một phía từ Sig. hai phía (chia đôi khi dấu $t$ đúng chiều $H_1$, $1 - p/2$ khi ngược
  chiều); liên hệ với khoảng tin cậy của hiệu.
- SPSS: One-Sample Statistics, One-Sample Test (Test Value, t, df, Sig., Mean Difference, CI);
  phiên bản mới in sẵn One-Sided p / Two-Sided p.
- Minh hoạ: **BangSPSS** của One-Sample T Test (bấm từng ô để thấy công thức và thay số) và
  **VungBacBo** với $t(\mathrm{df})$.
- Nguồn ví dụ, bài tập: Bài thực hành 02, 03, 04 (thời gian chờ, vòng đệm, thời gian ngủ),
  Dạng 02.
- Thực chiến: hai câu One-Sample T Test (thời gian chờ tính tiền, $\mu_0 = 40$ giây; một câu bác
  bỏ, một câu không bác bỏ).

### 3.3 `kiem-dinh-ti-le`: Kiểm định tỉ lệ (Binomial Test) (2)
- Khái niệm: kiểm định tỉ lệ bằng xấp xỉ chuẩn $z = \frac{\hat p - p_0}{\sqrt{p_0(1-p_0)/n}}$ và
  kiểm định nhị thức chính xác; điều kiện $np_0 \ge 5$, $n(1-p_0) \ge 5$; chiều của $H_1$ đọc ở chú
  thích dưới bảng; Cut point / Get from data.
- SPSS: Binomial Test (Category, N, Observed Prop., Test Prop., Exact Sig. 1-tailed).
- Minh hoạ: **NhiThucDuoi**: cột xác suất nhị thức $B(n, p_0)$, tô đuôi $P(X \le k)$ hoặc
  $P(X \ge k)$ (p-value chính xác), so với diện tích dưới đường cong chuẩn xấp xỉ.
- Nguồn ví dụ: Bài thực hành 10, 11; Dạng 10; chỉ số Observed Prop. / Test Prop.
- Thực chiến: câu Binomial Test (tỉ lệ sinh viên năm nhất có laptop).

## Chương 4. So sánh các trung bình (độ khó 3)

### 4.1 `t-theo-cap`: So sánh hai trung bình theo cặp (Paired-Samples T Test) (2)
- Khái niệm: dữ liệu cặp (cùng đối tượng, trước – sau); đưa về một mẫu hiệu $d_i$;
  $t = \bar d/(S_d/\sqrt n)$, df $= n - 1$ ($n$ là số cặp); vì sao không dùng t độc lập; bẫy dấu
  của hiệu Trước − Sau; khi chỉ có bảng Statistics thì suy ra được gì và không suy ra được gì.
- SPSS: Paired Samples Statistics, Paired Samples Correlations, Paired Samples Test.
- Minh hoạ: **CapTruocSau**: các cặp nối bằng đoạn thẳng, histogram của hiệu; kéo độ tương quan
  giữa hai lần đo để thấy $S_d$ nhỏ đi và t theo cặp mạnh hơn t độc lập trên cùng số liệu.
- Nguồn ví dụ: Bài thực hành 07 (đóng học phí), Dạng 06.
- Thực chiến: hai câu Paired-Samples (mức hài lòng trước và sau cải tiến; một câu có đủ hai
  bảng, một câu chỉ có bảng Statistics).

### 4.2 `so-sanh-hai-mau`: So sánh hai trung bình độc lập – Levene và kiểm định t (3)
- Khái niệm: hai mẫu độc lập; kiểm định Levene về phương sai; t với phương sai gộp
  (df $= n_1 + n_2 - 2$) và t Welch (df Welch–Satterthwaite); quy tắc chọn hàng; khoảng tin cậy
  của hiệu; nhóm nào cao hơn đọc từ dấu Mean Difference.
- SPSS: Group Statistics, Independent Samples Test (phần Levene và hai hàng Equal variances
  assumed / not assumed).
- Minh hoạ: **HaiNhom**: hai phân phối chồng nhau, kéo hiệu trung bình, độ lệch chuẩn, cỡ mẫu
  từng nhóm; thống kê t gộp và Welch, df, p-value; Levene đổi kết luận khi hai độ lệch chuẩn
  lệch nhau. **BangSPSS** của Independent Samples Test (hàng được chọn tô sáng theo Sig. Levene).
- Nguồn ví dụ: Bài thực hành 05 (ca ngày / tối, sáng / chiều), Dạng 04, 05.
- Thực chiến: câu Independent-Samples T Test kèm Levene (năng suất hai giống lúa).

### 4.3 `anova-mot-nhan-to`: Phân tích phương sai một nhân tố và so sánh bội Tukey (3)
- Khái niệm: vì sao không làm nhiều phép t; phân tích $\mathrm{SST} = \mathrm{SSB} + \mathrm{SSW}$;
  $F = \mathrm{MSB}/\mathrm{MSW} \sim F(k-1, N-k)$; điều kiện (chuẩn, phương sai đồng nhất, độc lập);
  Levene trong ANOVA; so sánh bội Tukey HSD (đọc bảng Multiple Comparisons, dấu `*`).
- SPSS: Descriptives, Test of Homogeneity of Variances, ANOVA, Multiple Comparisons.
- Minh hoạ: **PhanTachPhuongSai**: ba nhóm điểm, kéo trung bình từng nhóm và độ phân tán trong
  nhóm; thanh SSB và SSW, $F$ và p-value cập nhật.
- Nguồn ví dụ: Bài thực hành 08 (ba ca làm việc), 09 (ba giống lúa), Dạng 08.

## Chương 5. Dữ liệu định tính và phương pháp phi tham số (độ khó 3)

### 5.1 `so-sanh-hai-ti-le`: So sánh hai tỉ lệ (2)
- Khái niệm: kiểm định $z$ cho $p_1 - p_2$ với tỉ lệ gộp; khoảng tin cậy cho hiệu hai tỉ lệ;
  tương đương với khi bình phương bảng $2\times2$ ($z^2 = \chi^2$).
- Minh hoạ: **HaiTiLe**: hai thanh tỉ lệ, kéo số thành công và cỡ mẫu mỗi nhóm; $z$, p-value.
- Nguồn ví dụ: Bài thực hành 12 (tỉ lệ khách chờ lâu, ca ngày và ca tối).

### 5.2 `kiem-dinh-chi-binh-phuong`: Kiểm định khi bình phương – bảng chéo và tính độc lập (3)
- Khái niệm: kiểm định phù hợp (goodness of fit); bảng chéo, tần số quan sát và kỳ vọng
  $E_{ij} = R_iC_j/N$; $\chi^2 = \sum (O-E)^2/E$, df $= (r-1)(c-1)$; điều kiện không quá 20% ô có
  $E < 5$; Likelihood Ratio, Linear-by-Linear (đọc); phân tích xu hướng Count so với Expected
  Count và tỉ lệ theo hàng; Weight Cases khi dữ liệu là bảng tần số.
- SPSS: Case Processing Summary, Crosstabulation, Chi-Square Tests (chú thích a).
- Minh hoạ: **BangCheo**: bảng chéo sửa được tần số quan sát; tần số kỳ vọng, đóng góp
  $(O-E)^2/E$ của từng ô (tô màu theo dấu $O - E$), $\chi^2$, df, p-value, cảnh báo ô $E < 5$.
- Nguồn ví dụ: Bài thực hành 13 (hút thuốc và huyết áp), 14 (bình gốm), Dạng 09, chỉ số Count
  và Expected Count, bảng Chi-Square Tests.
- Thực chiến: hai câu Crosstabs / Chi-Square $3 \times 3$ (hút thuốc và huyết áp).

### 5.3 `kiem-dinh-phi-tham-so`: Kiểm định phân phối chuẩn và kiểm định phi tham số (3)
- Khái niệm: kiểm định phân phối chuẩn (Shapiro–Wilk, Kolmogorov–Smirnov; đọc Tests of
  Normality); khi nào dùng phi tham số; dấu và hạng; Wilcoxon một mẫu / theo cặp, Mann–Whitney U,
  Kruskal–Wallis; bảng tương ứng tham số ↔ phi tham số.
- Minh hoạ: **XepHang**: hai nhóm dữ liệu trên trục số, gán hạng chung; tổng hạng, $U$, kéo một
  điểm ra rất xa để thấy $U$ không đổi còn t thì đổi mạnh.
- Nguồn ví dụ: Bài thực hành 02 ý a (thời gian chờ không chuẩn), 06 (so sánh trung vị hai ca),
  Dạng 03, 07.

## Chương 6. Tương quan và hồi quy (độ khó 3)

### 6.1 `hoi-quy-tuyen-tinh`: Tương quan và hồi quy tuyến tính đơn (3)
- Khái niệm: hệ số tương quan mẫu $r$, kiểm định $\rho = 0$; đường hồi quy bình phương tối thiểu;
  $R^2$; kiểm định hệ số góc; phần dư; đọc bảng Model Summary, ANOVA, Coefficients của SPSS.
- Minh hoạ: **HoiQuyKeoDiem**: kéo các điểm, đường hồi quy, phần dư, $r$, $R^2$ cập nhật.

## Chương 7. Tổng hợp – đọc bảng SPSS và chọn phép kiểm định (độ khó 3)

### 7.1 `chon-phep-kiem-dinh`: Chọn phép kiểm định và trình bày lời giải từ bảng SPSS (3)
- Nội dung: sơ đồ chọn phép kiểm định (loại biến, số nhóm, độc lập hay theo cặp, chuẩn hay
  không); khung trả lời ý a/b/c; bảng công thức cho ý b; các bẫy (dấu Mean Difference, hàng
  Levene, một phía, Sig. = .000, Count so với Expected); phân bổ thời gian.
- Minh hoạ: **SoDoChonKiemDinh**: trả lời từng câu hỏi (biến định lượng hay định tính, mấy nhóm,
  cặp hay độc lập, có chuẩn không) để đi tới phép kiểm định và bảng SPSS tương ứng.
- Nguồn: Tổng quan 01–05, các bảng SPSS của Đề thi.

## Câu Thực chiến

Tám câu lấy từ hai đề trong thư mục `Đề thi` của dự án ôn tập, gõ lại bằng chữ (bảng SPSS dựng
lại bằng Markdown), mỗi đề thành một bộ luyện ẩn danh, lời giải tự soạn, câu gắn vào bài mà nó
kiểm tra (Binomial → 3.3; One-Sample T → 3.2; Paired → 4.1; Independent + Levene → 4.2;
Chi-Square → 5.2). Bộ `bo-001` có sẵn (đề khác trong danh mục nguồn, chưa có câu) giữ nguyên.

## Quyền riêng tư và dữ liệu

Không chép tệp `.sav`, ảnh đề, PDF. Số liệu bài tập lấy từ bảng tóm tắt (N, Mean, S…) của bài
thực hành, không chứa thông tin cá nhân; bộ dữ liệu nhỏ ghi trong bài là dữ liệu tự soạn. Không
dùng dữ liệu điểm của sinh viên thật.
