# Đề cương môn Giải tích hàm (`giai-tich-ham`)

Đối tượng: người học toán cho khoa học dữ liệu và học máy, đã có Đại số tuyến tính (không gian vectơ, tích vô hướng, Gram–Schmidt, bình phương tối thiểu, SVD) và không gian metric (môn Giải tích hàm biến thực). Nguyên tắc: trực giác và ví dụ hữu hạn chiều trước, hình thức sau; chứng minh chặt các kết quả nền; chỉ ra liên hệ tới dữ liệu/học máy khi tự nhiên.

Nguồn: Drive không có giáo trình môn này, chỉ có ảnh đề thi (thư viện chia sẻ «ĐỀ THI CÁC MÔN» / GIẢI TÍCH HÀM). Nội dung soạn theo chương trình chuẩn của học phần (đối chiếu sách Kreyszig, *Introductory Functional Analysis with Applications*). Câu Thực chiến chỉ lấy từ các đề thật đó.

Ba chương, độ khó không giảm: 2 → 3 → 3.

## Chương 1. Không gian định chuẩn (do_kho 2)

### 1.1 `khong-gian-dinh-chuan` – Không gian định chuẩn (do_kho 2)
- Trực giác: "độ dài" của vectơ, của hàm; ba cách đo sai số L1, L2, L∞ cho cùng một vectơ sai số; hình cầu đơn vị.
- Định nghĩa chuẩn; metric sinh bởi chuẩn; chuẩn p trên Rⁿ (Minkowski, chứng minh qua Hölder/Young); chuẩn sup và chuẩn tích phân trên C[a,b]; chuẩn trên C¹[a,b].
- Hình cầu đơn vị lồi ⇔ bất đẳng thức tam giác (vì sao p < 1 không là chuẩn).
- Sự hội tụ theo chuẩn; tập mở, tập đóng (dùng lại không gian metric). Tính liên tục của chuẩn.
- Chuẩn tương đương; mọi chuẩn trên Rⁿ tương đương (chứng minh qua compact của mặt cầu đơn vị); các hằng số giữa chuẩn 1, 2, ∞. Trên C[0,1] chuẩn sup và chuẩn tích phân không tương đương.
- Liên hệ ML: điều chuẩn L1 (lasso) và L2 (ridge) – hình cầu chuẩn và nghiệm thưa; sai số tuyệt đối trung bình, RMSE, sai số lớn nhất.
- Minh hoạ: `HinhCauChuanP` (kéo p, kéo điểm P, đọc ba chuẩn).
- Thực chiến: chuẩn trên C¹[a,b]; tập mở/đóng trong C[0,1] với chuẩn sup; chuẩn tương đương trên C¹[a,b].

### 1.2 `khong-gian-banach` – Không gian Banach (do_kho 3)
- Trực giác: "dãy đang co lại thì có đích"; Q so với R; dãy hàm liên tục tiến về hàm bậc thang theo chuẩn tích phân.
- Dãy Cauchy theo chuẩn, không gian Banach. Rⁿ (mọi chuẩn), C[a,b] với chuẩn sup, ℓ^∞, ℓ^p là Banach (chứng minh cho C[a,b] và ℓ¹, ℓ^∞). C[0,1] với chuẩn tích phân không đầy đủ.
- Không gian con đóng của Banach là Banach; không gian hữu hạn chiều luôn đóng.
- Chuỗi hội tụ tuyệt đối: X Banach ⇔ mọi chuỗi hội tụ tuyệt đối thì hội tụ (M-test Weierstrass như hệ quả).
- Chuẩn tương đương bảo toàn tính Banach.
- Liên hệ: tính đầy đủ là thứ bảo đảm các thuật toán lặp (gradient, điểm bất động) có giới hạn; hoàn thiện C[a,b] theo chuẩn tích phân cho L¹ (nhắc sang Giải tích hàm biến thực).
- Minh hoạ: `DoThiHam` dựng sẵn với tham số n, m: hai hàm dốc fₙ, fₘ; diện tích giữa chúng → 0 nhưng giới hạn là hàm bậc thang.
- Thực chiến: chuẩn tương đương bảo toàn Banach.

## Chương 2. Toán tử tuyến tính bị chặn (do_kho 3)

### 2.1 `toan-tu-bi-chan` – Toán tử tuyến tính bị chặn và chuẩn toán tử
- Trực giác: ma trận co giãn hình tròn đơn vị thành elip; hệ số khuếch đại lớn nhất.
- Liên tục ⇔ liên tục tại 0 ⇔ bị chặn (chứng minh). Chuẩn toán tử, các công thức tương đương; ‖AB‖ ≤ ‖A‖‖B‖.
- Ma trận: chuẩn sinh bởi ‖·‖₁ (max tổng cột), ‖·‖∞ (max tổng hàng), ‖·‖₂ (σ_max, nối SVD). Số điều kiện κ(A) và độ nhạy nghiệm Ax = b.
- Toán tử trên C[0,1]: toán tử nhân, toán tử tích phân (Volterra, Fredholm), phiếm hàm giá trị tại điểm; vi phân không bị chặn.
- L(X, Y) là Banach khi Y Banach. Chuỗi Neumann (I − A)⁻¹ khi ‖A‖ < 1.
- Minh hoạ: ảnh hình tròn đơn vị qua ma trận 2×2, chuẩn toán tử theo p = 1, 2, ∞.
- Thực chiến (đề thật): toán tử nhân trên C[0,1] (nhiều đề), toán tử tích phân, toán tử nhân cộng tích phân, phiếm hàm giá trị tại điểm, toán tử cộng tính liên tục tại 0, toán tử biến dãy → 0 thành dãy bị chặn.

### 2.2 `ba-nguyen-ly` – Ba nguyên lý cơ bản
- Hahn–Banach (dạng giải tích, dạng chuẩn; hệ quả tách điểm, phiếm hàm triệt tiêu trên không gian con đóng); bổ đề Baire (phát biểu, dùng); nguyên lý bị chặn đều (Banach–Steinhaus); ánh xạ mở và đồ thị đóng.
- Trực giác hữu hạn chiều trước (mọi thứ tự động đúng), rồi ví dụ cho thấy cần đầy đủ.
- Liên hệ: SVM/siêu phẳng tách (dạng hình học Hahn–Banach), ổn định của bài toán ngược.
- Minh hoạ: phiếm hàm tuyến tính trên R² và các đường mức; mở rộng từ đường thẳng giữ chuẩn.
- Thực chiến: phiếm hàm trên không gian con sinh thêm một vectơ, phiếm hàm triệt tiêu trên không gian con (Hahn–Banach).

## Chương 3. Không gian Hilbert (do_kho 3)

### 3.1 `khong-gian-hilbert` – Không gian Hilbert và phép chiếu trực giao
- Tích vô hướng, Cauchy–Schwarz, đẳng thức hình bình hành (chuẩn nào sinh từ tích vô hướng); L²[a,b], ℓ².
- Định lý điểm gần nhất trên tập lồi đóng; phân tích trực giao H = M ⊕ M⊥ cho M đóng; hình chiếu là bình phương tối thiểu vô hạn chiều.
- Định lý biểu diễn Riesz; liên hệ gradient trong không gian hàm, kernel (RKHS: phiếm hàm giá trị tại điểm liên tục).
- Minh hoạ: hình chiếu trực giao của một hàm lên không gian đa thức bậc ≤ n trong L²[−1,1].
- Thực chiến: chuẩn, tích vô hướng, hình chiếu trong L²(0, π/2); hàm trực giao với hàm cho trước; toàn ánh bảo toàn tích vô hướng là tuyến tính.

### 3.2 `co-so-truc-chuan` – Hệ trực chuẩn và chuỗi Fourier
- Hệ trực chuẩn, bất đẳng thức Bessel, hệ đầy đủ, Parseval; cơ sở trực chuẩn đếm được; Riesz–Fischer; ℓ² ≅ H khả li.
- Hệ lượng giác trong L²[−π, π]; chuỗi Fourier, hội tụ theo chuẩn L²; hiện tượng Gibbs (chỉ nêu).
- Liên hệ: nén tín hiệu, đặc trưng Fourier ngẫu nhiên.
- Minh hoạ: tổng riêng Fourier xấp xỉ một hàm, sai số L² và Bessel.
- Thực chiến: hệ số Fourier theo họ trực chuẩn; Parseval cho tổ hợp hữu hạn.

## Liên kết tiên quyết ngoài môn
- `giai-tich-thuc/khong-gian-metric/day-du-compact` (dãy Cauchy, đầy đủ, compact), `giai-tich-thuc/tich-phan-lebesgue/dinh-ly-hoi-tu` (L²): môn của worker khác, có thể chưa có nội dung; bài chưa có MDX vẫn có trang khung nên liên kết hợp lệ. Mỗi bài vẫn có mục nhắc lại ngắn các khái niệm cần dùng.
- Đại số tuyến tính: `co-so-so-chieu`, `hat-nhan-anh`, `truc-giao-hoa`, `binh-phuong-toi-thieu`, `svd`.
