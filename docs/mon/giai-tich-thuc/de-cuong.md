# Đề cương môn Giải tích hàm biến thực (`giai-tich-thuc`)

Lộ trình máy đọc: `src/content/mon/giai-tich-thuc.yaml` (7 bài, id cố định; môn Giải tích hàm tham chiếu `khong-gian-metric/day-du-compact` và `tich-phan-lebesgue/dinh-ly-hoi-tu`). Danh mục nguồn: `src/content/nguon/giai-tich-thuc.yaml`. Thành phần tương tác: `src/components/tuong-tac/giai-tich-thuc/`, test trong `tests/unit/giai-tich-thuc/`.

## Định hướng

Môn này là cây cầu từ giải tích cổ điển sang xác suất hiện đại và học máy:

- **Metric và hội tụ**: khoảng cách giữa các điểm dữ liệu (chuẩn $\ell_1$, $\ell_2$, $\ell_\infty$), tính đầy đủ, ánh xạ co và điểm bất động là nền cho mọi thuật toán lặp (lặp giá trị trong học tăng cường, lặp điểm bất động, gradient descent với bước nhỏ).
- **Độ đo**: xác suất là một độ đo, biến cố là tập đo được; σ-đại số là "thông tin quan sát được".
- **Tích phân Lebesgue**: kỳ vọng là tích phân theo độ đo xác suất; các định lý hội tụ đơn điệu và bị chặn là điều kiện để đổi chỗ giới hạn với kỳ vọng (đạo hàm dưới dấu kỳ vọng, luật số lớn, gradient ngẫu nhiên).

Trực giác và ví dụ trước, hình thức sau. Chứng minh chặt các kết quả nền (bất đẳng thức tam giác, Banach, Heine–Borel trên R, cộng tính đếm được, độ đo ngoài Lebesgue của khoảng, hội tụ đơn điệu, Fatou, hội tụ bị chặn); phần kỹ thuật ngoài lộ trình (dựng độ đo Carathéodory đầy đủ, tập không đo được) chỉ phác thảo và nói rõ là phác thảo.

## Căn cứ nguồn

- Drive chưa có giáo trình cho môn này; thư viện chia sẻ có ảnh đề thi của hai học phần "Mêtric và Tôpô" và "Độ đo tích phân" (danh mục Drive, mục 19–20). Danh sách khái niệm rút từ chủ đề đề thi cộng nội dung chuẩn; đối chiếu với Rudin, *Principles of Mathematical Analysis* (ch. 2, 3, 11).
- Câu Thực chiến: chỉ gõ lại câu thật từ các đề trên, gắn đúng bài. Câu toán tử tích phân/điểm bất động trên $C[0,1]$ để cho môn Giải tích hàm (đã thống nhất với điều phối). Câu thuần tôpô (tôpô, $T_1$, liên thông) không thuộc lộ trình, bỏ.

## Phụ thuộc ngoài môn (không dạy lại)

- Cơ sở toán: `co-so-toan/anh-xa/luc-luong` (đếm được, không đếm được), `co-so-toan/so-thuc/truong-so-thuc` (cận trên đúng).
- Giải tích 1: `giai-tich-1/day-so/tieu-chuan-hoi-tu` (Cauchy, Bolzano–Weierstrass, dãy truy hồi), `giai-tich-1/gioi-han/lien-tuc-tren-doan`, `giai-tich-1/chuoi/chuoi-duong`, `giai-tich-1/tich-phan/tich-phan-xac-dinh` (tổng Riemann, Darboux).
- Giải tích 2: `giai-tich-2/khong-gian-rn/khong-gian-rn` (chuẩn Euclid, tập mở/đóng trong Rⁿ: bài 1 tổng quát hoá, không lặp lại).
- Xác suất: `xac-suat/bien-co-xac-suat/dinh-nghia-xac-suat` (tiên đề xác suất), `xac-suat/bien-ngau-nhien-roi-rac/ky-vong-phuong-sai`, `xac-suat/bien-ngau-nhien-lien-tuc/ham-mat-do`, `xac-suat/dinh-ly-gioi-han/hoi-tu-bien-ngau-nhien`.

## Chương 1. Không gian metric (độ khó 2)

| Bài (id) | Khái niệm | Minh hoạ |
|---|---|---|
| `khong-gian-metric` Không gian metric, tập mở, tập đóng | metric (3 tiên đề), $d_1, d_2, d_\infty, d_p$ trên Rⁿ, metric rời rạc, metric đều trên $C[a,b]$, metric sinh từ metric ($\min(d,1)$, $d/(1+d)$, $\ln(1+d)$), hình cầu mở/đóng, điểm trong, tập mở, tập đóng, phần trong, bao đóng, dãy hội tụ, giới hạn duy nhất, đặc trưng dãy của tập đóng, ánh xạ liên tục, metric tương đương | `HinhCauMetric`: hình cầu đơn vị theo $d_1, d_2, d_3, d_\infty$, kéo điểm so ba khoảng cách |
| `day-du-compact` Không gian đầy đủ và tập compact | dãy Cauchy, không gian đầy đủ ($\mathbb R^n$, $C[a,b]$; $\mathbb Q$, $(0,1)$ không đầy đủ), tập con đóng của không gian đầy đủ, nguyên lý quả cầu lồng nhau, ánh xạ co, định lý Banach và đánh giá sai số, compact dãy, compact ⇒ đóng và bị chặn, Heine–Borel trên Rⁿ, quả cầu đóng của $C[0,1]$ không compact, ảnh liên tục của compact | `AnhXaCo`: lặp ánh xạ co trên R², hai quỹ đạo về cùng điểm bất động, sai số so với đánh giá tiên nghiệm |

## Chương 2. Độ đo (độ khó 3)

| Bài (id) | Khái niệm | Minh hoạ |
|---|---|---|
| `sigma-dai-so` σ-đại số và độ đo | đại số, σ-đại số, σ-đại số sinh bởi một họ, σ-đại số Borel, không gian đo, độ đo (cộng tính đếm được), độ đo đếm, Dirac, độ đo xác suất, tính đơn điệu, cộng tính dưới, liên tục theo dãy tăng/giảm, "hầu khắp nơi" | sinh σ-đại số trên tập hữu hạn từ các tập chọn (các nguyên tử) |
| `do-do-lebesgue` Độ đo Lebesgue trên R | độ đo ngoài, $\lambda^*([a,b]) = b - a$, tập đo được (Carathéodory, phác thảo), tập đếm được có độ đo 0, tập Cantor (không đếm được, độ đo 0), tính bất biến tịnh tiến, độ đo Jordan và vì sao không đủ | phủ tập bằng khoảng để thấy độ đo ngoài; tập Cantor qua từng bước |

## Chương 3. Tích phân Lebesgue (độ khó 3)

| Bài (id) | Khái niệm | Minh hoạ |
|---|---|---|
| `ham-do-duoc` Hàm đo được | hàm đo được (nghịch ảnh), tiêu chuẩn qua $\{f > a\}$, hàm liên tục, đơn điệu đo được Borel, tổng tích, sup/inf/lim của dãy hàm đo được, hàm đơn giản, xấp xỉ bằng dãy hàm đơn giản tăng, biến ngẫu nhiên là hàm đo được | xấp xỉ hàm bằng hàm đơn giản chia theo trục tung |
| `tich-phan-lebesgue` Tích phân Lebesgue | tích phân hàm đơn giản, hàm không âm (sup), hàm khả tích, tuyến tính, so sánh với Riemann, hàm Dirichlet, kỳ vọng $E X = \int X\,dP$ | chia trục hoành (Riemann) và chia trục tung (Lebesgue) cùng một hàm |
| `dinh-ly-hoi-tu` Các định lý qua giới hạn dưới dấu tích phân | hội tụ đơn điệu, bổ đề Fatou, hội tụ bị chặn, phản ví dụ bướu trượt/bướu nhọn, tích phân phụ thuộc tham số (liên tục, đạo hàm), tích phân từng số hạng của chuỗi, đổi chỗ kỳ vọng và giới hạn/đạo hàm trong học máy | dãy hàm mà giới hạn và tích phân không đổi chỗ được |

## Ghi chú cho người viết

- Ký hiệu: $d(x, y)$, $B(x, r)$ hình cầu mở, $B'(x, r)$ hình cầu đóng (theo đề thi), $\lambda$ độ đo Lebesgue, $\int f\,d\mu$.
- Đề xuất thêm (ngoài lộ trình, chưa làm): bài "Không gian $L^p$" và "Định lý Fubini" sẽ nối tốt sang Giải tích hàm và Xác suất nhiều chiều.
