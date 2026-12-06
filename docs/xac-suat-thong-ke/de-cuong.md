# Đề cương môn Xác suất thống kê

Nội dung Xác suất thống kê được chia thành hai môn trong lộ trình của khung:

- **Lý thuyết xác suất** (`xac-suat`, file `src/content/mon/xac-suat.yaml`)
- **Toán thống kê** (`thong-ke`, file `src/content/mon/thong-ke.yaml`)

Đề cương bám theo cấu trúc đề thi kết thúc học phần *Lý thuyết xác suất* (mã 858005) và
*Xác suất và thống kê Toán* của Trường Đại học Sài Gòn mà chủ dự án lưu trên Drive (phần "cổ điển":
xác suất, biến ngẫu nhiên; phần "hiện đại": không gian xác suất, biến ngẫu nhiên, định lý giới hạn),
cùng phần thống kê của học phần *Thống kê ứng dụng* (đọc kết quả SPSS, khoảng tin cậy, kiểm định).
Chưa có mục lục giáo trình chính của chủ dự án (danh mục Drive đang được lập); khi có, thứ tự bài
sẽ được đối chiếu lại.

Ký hiệu độ khó bài: 1 = Cơ bản, 2 = Trung bình, 3 = Nâng cao. Mức bài tập theo thang của khung:
Nhận biết → Thông hiểu → Vận dụng → Vận dụng cao.

Mỗi bài theo mẫu của khung: Trực giác → Minh hoạ tương tác → Định nghĩa → Ví dụ → Bài tập →
Thực chiến → Sai lầm thường gặp → Nguồn tham khảo (tự sinh). Mỗi bài có ít nhất 3 ví dụ có lời
giải và 8 bài tập trải đủ bốn mức, xếp từ dễ tới khó, lời giải ẩn mặc định.

## Bản đồ phụ thuộc giữa các chương

```
Giải tích tổ hợp ─┐
                  ├─► Biến cố và xác suất ─► BNN rời rạc ─► BNN liên tục ─► Vectơ ngẫu nhiên ─► Định lý giới hạn
Tập hợp (Cơ sở) ──┘                                                                                   │
                                                                                                        ▼
            Thống kê mô tả ─► Phân phối mẫu ─► Ước lượng ─► Kiểm định ─► Tương quan và hồi quy
```

## Môn 1. Lý thuyết xác suất

### Chương 1. Giải tích tổ hợp (độ khó 1)

| Bài | Khái niệm | Phụ thuộc | Minh hoạ tương tác |
|---|---|---|---|
| 1.1 Quy tắc đếm, hoán vị, chỉnh hợp, tổ hợp (`dem-va-to-hop`, 1) | quy tắc cộng, quy tắc nhân; hoán vị, chỉnh hợp, tổ hợp; chỉnh hợp lặp, tổ hợp lặp; lấy mẫu có/không thứ tự, có/không hoàn lại; nhị thức Newton | Tập hợp | **Bốn cách lấy mẫu**: chọn n, k, có thứ tự hay không, có hoàn lại hay không; liệt kê mọi kết quả (n nhỏ) và đối chiếu với công thức |

### Chương 2. Biến cố và xác suất (độ khó 1)

| Bài | Khái niệm | Phụ thuộc | Minh hoạ tương tác |
|---|---|---|---|
| 2.1 Phép thử, không gian mẫu, biến cố (`khong-gian-mau-bien-co`, 1) | phép thử, kết quả, không gian mẫu Ω; biến cố, biến cố sơ cấp, chắc chắn, không thể; phép toán hợp, giao, hiệu, đối; xung khắc; hệ đầy đủ; luật De Morgan | Tập hợp | **Lưới hai xúc xắc 6×6**: chọn biến cố A, B, phép toán; tô các ô thuộc biến cố kết quả |
| 2.2 Các định nghĩa xác suất (`dinh-nghia-xac-suat`, 1) | định nghĩa cổ điển, thống kê (tần suất), hình học; hệ tiên đề Kolmogorov, không gian xác suất (Ω, 𝓕, P); tính chất: P(∅)=0, P(Ā)=1−P(A), đơn điệu, công thức cộng, bao hàm – loại trừ; tính liên tục | 2.1, 1.1 | **Tần suất hội tụ về xác suất**: tung xu/xúc xắc có hạt giống, vẽ tần suất theo số lần tung |
| 2.3 Xác suất có điều kiện và tính độc lập (`xac-suat-co-dieu-kien`, 2) | P(A\|B); công thức nhân; độc lập hai biến cố, độc lập từng đôi và độc lập toàn phần | 2.2 | **Thu hẹp không gian mẫu** trên lưới 6×6: chọn điều kiện B, đọc P(A\|B) = \|AB\|/\|B\|; kiểm tra độc lập |
| 2.4 Công thức xác suất toàn phần và Bayes (`cong-thuc-bayes`, 2) | hệ đầy đủ; công thức toàn phần; Bayes; độ nhạy, độ đặc hiệu, giá trị tiên đoán | 2.3 | **Sơ đồ cây và lưới diện tích**: thanh trượt tỉ lệ mắc bệnh, độ nhạy, độ đặc hiệu → P(bệnh \| dương tính) |

### Chương 3. Biến ngẫu nhiên rời rạc (độ khó 2)

| Bài | Khái niệm | Phụ thuộc | Minh hoạ tương tác |
|---|---|---|---|
| 3.1 BNN rời rạc và bảng phân phối (`bien-ngau-nhien-roi-rac`, 1) | biến ngẫu nhiên (hàm đo được); BNN rời rạc; bảng phân phối; hàm phân phối F(x) và tính chất | 2.2 | **Bảng phân phối ↔ hàm phân phối bậc thang**: chỉnh xác suất từng giá trị, xem F(x) thay đổi |
| 3.2 Kỳ vọng và phương sai (`ky-vong-phuong-sai`, 2) | E(X), E(g(X)), tính tuyến tính; Var(X) = E(X²) − (EX)², Var(aX+b); độ lệch chuẩn; mốt, trung vị; Var X = min_a E(X−a)² | 3.1 | **Điểm cân bằng**: kỳ vọng là điểm tựa của thanh cân; phương sai là trung bình bình phương độ lệch; kéo a để thấy E(X−a)² nhỏ nhất tại a = EX |
| 3.3 Phân phối nhị thức (`phan-phoi-nhi-thuc`, 2) | *bài mẫu của khung* | 2.3, 3.2 | (của khung) |
| 3.4 Phân phối Poisson (`phan-phoi-poisson`, 2) | P(λ); kỳ vọng, phương sai; xấp xỉ nhị thức bằng Poisson; dòng Poisson theo thời gian; tổng hai Poisson độc lập | 3.3 | **B(n, λ/n) → P(λ)**: thanh trượt n, λ; khoảng cách giữa hai phân phối co lại |
| 3.5 Phân phối hình học và siêu bội (`phan-phoi-hinh-hoc-sieu-boi`, 2) | G(p), tính không nhớ; H(N, K, n), kỳ vọng, phương sai, hệ số hiệu chỉnh hữu hạn; xấp xỉ siêu bội bằng nhị thức | 3.3 | **Không hoàn lại vs có hoàn lại**: so sánh H(N, K, n) với B(n, K/N) khi N tăng |

### Chương 4. Biến ngẫu nhiên liên tục (độ khó 2)

| Bài | Khái niệm | Phụ thuộc | Minh hoạ tương tác |
|---|---|---|---|
| 4.1 Hàm phân phối và hàm mật độ (`ham-mat-do`, 2) | hàm mật độ f, P(a<X<b) = ∫f; F' = f; điều kiện f ≥ 0, ∫f = 1; kỳ vọng, phương sai, trung vị, mốt của BNN liên tục | 3.2, tích phân suy rộng | **Mật độ là diện tích**: kéo a, b; diện tích dưới f và độ cao F(b) − F(a) song song |
| 4.2 Phân phối đều và phân phối mũ (`phan-phoi-deu-mu`, 2) | U(a,b); Exp(λ), tính không nhớ, liên hệ với dòng Poisson | 4.1 | **Tính không nhớ**: P(X > s+t \| X > s) = P(X > t) trên đồ thị mật độ |
| 4.3 Phân phối chuẩn (`phan-phoi-chuan`, 2) | N(μ, σ²); chuẩn tắc, hàm Φ và hàm Laplace φ₀; chuẩn hoá; quy tắc 2σ, 3σ; tổ hợp tuyến tính của chuẩn độc lập; xấp xỉ chuẩn cho nhị thức (hiệu chỉnh liên tục) | 4.1 | **Thanh trượt μ, σ**: tô P(a<X<b), hiện z = (x−μ)/σ, đối chiếu bảng Laplace |

### Chương 5. Vectơ ngẫu nhiên (độ khó 3)

| Bài | Khái niệm | Phụ thuộc | Minh hoạ tương tác |
|---|---|---|---|
| 5.1 Phân phối đồng thời và phân phối biên (`phan-phoi-dong-thoi`, 2) | bảng phân phối đồng thời; mật độ đồng thời; phân phối biên; phân phối có điều kiện; độc lập của BNN; kỳ vọng của hàm hai biến | 4.1, tích phân kép | **Bảng đồng thời dạng bản đồ nhiệt**: chỉnh ô, tổng biên tự cập nhật, kiểm tra độc lập p_ij = p_i·q_j |
| 5.2 Hiệp phương sai và hệ số tương quan (`hiep-phuong-sai`, 3) | cov(X,Y), ρ, \|ρ\| ≤ 1 (Cauchy–Schwarz); Var(X+Y); không tương quan ≠ độc lập | 5.1 | **Đám mây điểm theo ρ**: mô phỏng (X,Y) chuẩn hai chiều với ρ chọn được, hệ số tương quan mẫu tiến về ρ |

### Chương 6. Các định lý giới hạn (độ khó 3)

| Bài | Khái niệm | Phụ thuộc | Minh hoạ tương tác |
|---|---|---|---|
| 6.1 Bất đẳng thức Chebyshev và luật số lớn (`luat-so-lon`, 3) | BĐT Markov, Chebyshev; hội tụ theo xác suất; luật số lớn Chebyshev, Bernoulli | 3.2, giới hạn dãy | **Nhiều đường trung bình chạy**: dải ±ε, tỉ lệ đường ra ngoài dải so với chặn Chebyshev |
| 6.2 Các dạng hội tụ (`hoi-tu-bien-ngau-nhien`, 3) | hội tụ hầu chắc chắn, theo xác suất, trung bình bậc p (𝓛ᵖ), theo phân phối; quan hệ giữa chúng; phản ví dụ | 6.1 | **Phản ví dụ hội tụ**: dãy Xₙ có khối lượng nhỏ ở giá trị lớn; đồ thị P(\|Xₙ\| > ε) và E\|Xₙ\|ᵖ theo n với p chọn được |
| 6.3 Hàm đặc trưng (`ham-dac-trung`, 3) | φ_X(t) = E e^{itX}; tính chất; hàm đặc trưng của các phân phối thông dụng; tổng BNN độc lập; định lý liên tục Lévy | 5.2, 4.3 | **Phần thực, phần ảo của φ(t)**: chọn phân phối; tổng độc lập ↔ tích hàm đặc trưng |
| 6.4 Định lý giới hạn trung tâm (`dinh-ly-gioi-han-trung-tam`, 3) | CLT Lindeberg–Lévy; Moivre–Laplace; ứng dụng xấp xỉ | 6.1–6.3, 4.3 | **Trung bình mẫu tiến về chuẩn**: chọn phân phối gốc lệch, tăng n, histogram trung bình mẫu chồng lên mật độ chuẩn |

## Môn 2. Toán thống kê

### Chương 1. Mẫu và thống kê mô tả (độ khó 1)

| Bài | Khái niệm | Phụ thuộc | Minh hoạ tương tác |
|---|---|---|---|
| 1.1 Mẫu ngẫu nhiên và các đặc trưng mẫu (`mau-thong-ke-mo-ta`, 1) | tổng thể, mẫu, tham số, thống kê; biến định tính/định lượng; bảng tần số, ghép lớp; trung bình, trung vị, mốt, phương sai mẫu, độ lệch chuẩn, hệ số biến thiên; tứ phân vị, IQR, biểu đồ hộp, giá trị ngoại lai; độ lệch, độ nhọn; đọc bảng SPSS | XS 3.2 | **Kéo một điểm dữ liệu**: histogram, biểu đồ hộp, trung bình và trung vị cập nhật; thấy trung bình nhạy với ngoại lai |
| 1.2 Phân phối mẫu – khi bình phương, Student, Fisher (`phan-phoi-mau`, 2) | phân phối của X̄; χ²(n), t(n), F(m,n); định lý Fisher về (X̄, S²) cho mẫu chuẩn; phân vị; **bảng tra tính bằng mã** | 1.1, XS 4.3, XS 6.4 | **Bảng tra sống**: thanh trượt bậc tự do, so t(n) với N(0,1), tra phân vị và xác suất đuôi |

### Chương 2. Ước lượng tham số (độ khó 2)

| Bài | Khái niệm | Phụ thuộc | Minh hoạ tương tác |
|---|---|---|---|
| 2.1 Ước lượng điểm (`uoc-luong-diem`, 2) | ước lượng, không chệch, vững, hiệu quả; sai số bình phương trung bình; S² chia n−1; phương pháp mômen | 1.1, XS 6.1 | **Vì sao chia n−1**: mô phỏng nhiều mẫu, trung bình của hai ước lượng phương sai so với σ² |
| 2.2 Khoảng tin cậy (`khoang-tin-cay`, 2) | độ tin cậy, sai số; KTC cho trung bình (biết σ, chưa biết σ, mẫu lớn), cho tỉ lệ, cho phương sai; cỡ mẫu tối thiểu; KTC một phía | 2.1, 1.2, XS 6.4 | **100 khoảng tin cậy**: lấy mẫu lặp lại, đếm số khoảng phủ μ thật; đổi độ tin cậy và n |
| 2.3 Ước lượng hợp lý cực đại (`hop-ly-cuc-dai`, 3) | hàm hợp lý, log-hợp lý; MLE cho Bernoulli, Poisson, mũ, chuẩn; tính bất biến | 2.1, cực trị | **Đường cong hợp lý**: dữ liệu cho trước, kéo θ; đỉnh của log-hợp lý là MLE |

### Chương 3. Kiểm định giả thuyết (độ khó 2)

| Bài | Khái niệm | Phụ thuộc | Minh hoạ tương tác |
|---|---|---|---|
| 3.1 Kiểm định về trung bình và tỉ lệ (`kiem-dinh-gia-thuyet`, 2) | H₀, H₁; sai lầm loại I, II; mức ý nghĩa; miền bác bỏ; p-value; lực kiểm định; kiểm định Z, t một mẫu, tỉ lệ; đọc kết quả SPSS (One-Sample T Test, Binomial Test) | 2.2 | **Vùng bác bỏ và p-value**: chọn H₁ (hai phía, trái, phải), α, giá trị thống kê; tô vùng bác bỏ và diện tích p-value |
| 3.2 So sánh hai trung bình và hai tỉ lệ (`so-sanh-hai-mau`, 3) | hai mẫu độc lập (Z, t gộp, Welch), mẫu cặp; hai tỉ lệ | 3.1 | **Hai phân phối chồng nhau**: kéo hiệu trung bình, độ lệch chuẩn, cỡ mẫu; thống kê t và p-value |
| 3.3 Kiểm định khi bình phương (`kiem-dinh-chi-binh-phuong`, 3) | kiểm định phù hợp; kiểm định độc lập (bảng tiếp liên); tần số kỳ vọng; điều kiện ≥ 5; đọc Crosstabs/Chi-square của SPSS | 3.1, 1.2 | **Quan sát vs kỳ vọng**: chỉnh tần số quan sát, xem đóng góp (O−E)²/E từng ô và p-value |

### Chương 4. Tương quan và hồi quy (độ khó 3)

| Bài | Khái niệm | Phụ thuộc | Minh hoạ tương tác |
|---|---|---|---|
| 4.1 Tương quan và hồi quy tuyến tính đơn (`hoi-quy-tuyen-tinh`, 2) | hệ số tương quan mẫu r; đường hồi quy bình phương tối thiểu; R²; kiểm định hệ số góc; dự báo | 3.1, XS 5.2 | **Kéo đường thẳng**: hình vuông phần dư, tổng bình phương; nút "bình phương tối thiểu" |

## Mã tính toán (viết theo TDD)

Toàn bộ logic tính toán nằm ở `src/components/tuong-tac/xac-suat/lib/` (test ở `tests/unit/xac-suat/`), không sửa thư viện dùng chung:

- `ngau-nhien.ts`: bộ sinh số giả ngẫu nhiên có hạt giống (mulberry32), sinh mẫu đều, chuẩn (Box–Muller), mũ, Bernoulli, rời rạc.
- `phan-phoi.ts`: hàm khối/mật độ, hàm phân phối và phân vị của nhị thức, Poisson, hình học, siêu bội, đều, mũ, chuẩn, Student, khi bình phương, Fisher (hàm gamma/beta không đầy đủ). Bảng tra được **tính** từ đây và có test đối chiếu với giá trị chuẩn.
- `thong-ke.ts`: đặc trưng mẫu, tứ phân vị, khoảng tin cậy, các thống kê kiểm định và p-value, hồi quy bình phương tối thiểu, khi bình phương.
- `to-hop.ts`: đếm và liệt kê cho bài giải tích tổ hợp.

Thành phần tương tác nằm ở `src/components/tuong-tac/xac-suat/`, dựng trên thư viện lõi `src/components/tuong-tac/core` của khung, được bài học import trực tiếp (không đăng ký vào `co-ban.ts` dùng chung).

## Thực chiến

Câu thi được tách từ các đề thật trong thư viện Drive (chỉ ghi tên file và môn, không ghi liên kết hay thông tin thí sinh), lời giải tự soạn và được đánh dấu là tự soạn:

- Lý thuyết xác suất (858005): cuối kỳ HK2 2023–2024 (đề 2), giữa kỳ 2023–2024, giữa kỳ 2024–2025, cuối kỳ HK2 2024–2025 (đề 2), cuối kỳ HK2 2025–2026 (đề 1).
- Xác suất và thống kê Toán: cuối kỳ HK2 2022–2023 (đề 02).
- Thống kê ứng dụng (848011): cuối kỳ HK3 2024–2025 (đề 2).
