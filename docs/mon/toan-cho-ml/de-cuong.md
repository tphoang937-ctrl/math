# Đề cương môn Toán cho khoa học dữ liệu và học máy

Tài liệu làm việc của nhánh nội dung `toan-cho-ml`. Lộ trình máy đọc nằm ở `src/content/mon/toan-cho-ml.yaml`
(4 chương, 8 bài, id cố định); file này giải thích mục tiêu từng bài, bài tiên quyết, minh hoạ và ranh giới
với các môn nền.

## Vai trò của môn

Đây là môn **đích**: không dạy lại đại số tuyến tính, giải tích hay thống kê, mà nối các kết quả đã học
thành công cụ của học máy. Quy ước cho mọi bài:

- Mỗi khái niệm nền được **liên kết** tới bài đã dạy nó (`<LienKetBai>`) và dùng lại ký hiệu của bài đó;
  chỉ nhắc lại phát biểu khi cần dùng ngay, không chứng minh lại.
- Phần mới của môn là: dạng ma trận của dữ liệu và phép tính (chương 1–2), phân tích hội tụ (chương 3),
  cách đọc một hàm mất mát như một mô hình xác suất (chương 4), và **chứng minh chặt** các kết quả nền
  của học máy.
- Ký hiệu chung: dữ liệu $X \in \mathbb R^{n \times p}$, hàng $i$ là mẫu $x_i^T$, cột $j$ là đặc trưng
  (như bài SVD của ĐSTT); vectơ là cột; chuyển vị $A^T$; gradient $\nabla f(x)$ là vectơ cột cùng cỡ với $x$;
  ma trận Jacobi $J_f(x)$ cỡ $m \times n$ (như Giải tích 2); hiệp phương sai mẫu chia $n - 1$ (như Thống kê),
  MLE của phương sai chia $n$.

## Nguồn

- **Giáo trình chính**: *Mathematics for ML.pdf* (Deisenroth, Faisal, Ong), id `toan-cho-ml-mml`. Chương
  2–7 là nền (đã có ở các môn khác), chương 8–10 bám sát môn này: 8 (dữ liệu, mô hình, rủi ro thực nghiệm,
  ước lượng tham số), 9 (hồi quy tuyến tính, MLE như phép chiếu trực giao), 10 (PCA: góc nhìn phương sai
  cực đại và góc nhìn phép chiếu). Chương 5.6 (lan truyền ngược) và 7 (tối ưu liên tục, tối ưu lồi).
- *Mathematical Analysis of Machine Learning Algo.pdf* (Tong Zhang), id `toan-cho-ml-zhang`: phụ lục A
  (giải tích lồi) cho bài hàm lồi và hội tụ của hướng giảm gradient.
- *Understanding Machine Learning.pdf*, id `toan-cho-ml-understanding-ml`: rủi ro thực nghiệm, hàm mất mát
  lồi, SGD (chưa trích mục lục, `chua-xac-minh` về vị trí).
- *Essential Math for Data Science*, *Data Science from Scratch*: tham khảo cách trình bày cho người mới.
- **Đề thi**: danh mục Drive ghi rõ *không có đề thi* nào cho môn này. Vì vậy không có câu Thực chiến;
  mục `## Thực chiến` của mỗi bài chỉ có `<ThucChien />` (trang hiện trống). Không bịa câu.

## Sơ đồ phụ thuộc

```
ĐSTT ma trận ──► du-lieu-la-ma-tran ──► pca ◄── ĐSTT svd, Thống kê mẫu
GT2 vi phân, gradient ──► gradient-dao-ham-ma-tran ──► lan-truyen-nguoc ◄── GT2 hàm hợp
GT2 cực trị ──► ham-loi ──► gradient-descent ◄── gradient-dao-ham-ma-tran (◄── GT2 nhập môn GD)
Thống kê MLE ──► mle-ham-mat-mat ──► hoi-quy-tuyen-tinh-ml ◄── ĐSTT trực giao hoá, gradient-descent
```

## Chương 1. Đại số tuyến tính cho dữ liệu (độ khó 1)

### 1.1 `du-lieu-la-ma-tran` – Dữ liệu dưới dạng vectơ và ma trận (độ khó 1)

- **Tiên quyết**: ĐSTT `ma-tran/ma-tran-va-phep-toan`. Liên kết thêm: Thống kê `mau-thong-ke-mo-ta`,
  Xác suất `hiep-phuong-sai`, ĐSTT `tich-vo-huong`.
- **Mục tiêu**: đọc một bảng dữ liệu như ma trận $X$ (hàng là mẫu, cột là đặc trưng) và như đám điểm trong
  $\mathbb R^p$; mã hoá đặc trưng định tính (one-hot), ảnh thành vectơ; viết mọi thống kê mô tả bằng phép
  nhân ma trận: vectơ trung bình $\bar x = \frac1n X^T\mathbf 1$, ma trận định tâm $H = I - \frac1n\mathbf 1\mathbf 1^T$
  ($X_c = HX$), ma trận hiệp phương sai $S = \frac{1}{n-1}X_c^TX_c$, chuẩn hoá $Z = X_cD^{-1}$ và ma trận tương quan
  $R = \frac{1}{n-1}Z^TZ$; ma trận Gram $XX^T$, ma trận khoảng cách theo cặp; mô hình tuyến tính $\hat y = Xw$
  (hai cách đọc: tích vô hướng từng hàng, tổ hợp tuyến tính các cột).
- **Định lý có chứng minh**: $H$ đối xứng, luỹ đẳng, $H\mathbf 1 = 0$; $S$ đối xứng nửa xác định dương và
  $w^TSw$ là phương sai mẫu của hình chiếu; công thức ma trận khoảng cách
  $D_{ij} = \|x_i\|^2 + \|x_j\|^2 - 2x_i^Tx_j$; phần tử của $R$ nằm trong $[-1; 1]$.
- **Minh hoạ** `BangDuLieu`: bảng dữ liệu $6 \times 2$ đồng bộ với đám điểm kéo được; ba chế độ gốc / định tâm /
  chuẩn hoá biến đổi đám điểm và bảng; chọn hai hàng để xem khoảng cách và độ tương tự cosin; đọc $\bar x$,
  $S$, $R$ cập nhật.

### 1.2 `pca` – Phân tích thành phần chính (độ khó 3)

- **Tiên quyết**: ĐSTT `khong-gian-euclid/svd` (đã có định nghĩa thành phần chính, PCA = trị riêng của $S$
  = SVD của $X_c$, Eckart–Young), Thống kê `mau-thong-ke-mo-ta`, bài 1.1.
- **Không viết trùng**: phần "Nhập môn PCA" của bài SVD được nhắc lại một dòng và liên kết.
- **Mục tiêu (phần mới)**: hai góc nhìn và sự tương đương của chúng; PCA $k$ chiều tổng quát; chọn $k$;
  PCA trên dữ liệu chuẩn hoá; PCA khi $p > n$ (mẹo ma trận Gram); điểm số, tái tạo, làm trắng; giới hạn
  của PCA (tuyến tính, nhạy với ngoại lai và thang đo).
- **Định lý có chứng minh**: (1) cực đại phương sai: $\max \operatorname{tr}(W^TSW)$ trên các $W \in \mathbb R^{p\times k}$
  có cột trực chuẩn bằng $\lambda_1 + \dots + \lambda_k$, đạt khi cột của $W$ là $k$ vectơ riêng đầu (chứng minh
  bằng bất đẳng thức về trọng số $\sum_i \lambda_i c_i$, $0 \le c_i \le 1$, $\sum c_i = k$); (2) góc nhìn phép
  chiếu: sai số tái tạo trung bình $= \operatorname{tr}S - \operatorname{tr}(W^TSW)$ (Pythagore), nên cực tiểu
  sai số tái tạo tương đương cực đại phương sai; (3) qua SVD: $W = V_k$, điểm số $U_k\Sigma_k$, sai số
  $\frac{1}{n-1}\sum_{i>k}\sigma_i^2$; (4) mẹo $p > n$: nếu $X_cX_c^Tu = \mu u$ thì $X_c^Tu$ là vectơ riêng của $X_c^TX_c$.
- **Minh hoạ** `PcaHaiGocNhin`: đám điểm 2D kéo được, xoay hướng $w$ qua tâm; hai thanh "phương sai giữ lại"
  và "sai số tái tạo trung bình" luôn cộng lại bằng tổng phương sai; nút đặt $w$ theo PC1; nút kéo giãn thang
  đo một đặc trưng (đổi đơn vị) để thấy PCA không bất biến theo thang đo, và chế độ chuẩn hoá.

## Chương 2. Giải tích cho học máy (độ khó 2)

### 2.1 `gradient-dao-ham-ma-tran` – Gradient và đạo hàm theo vectơ/ma trận (độ khó 2)

- **Tiên quyết**: GT2 `dao-ham-rieng/vi-phan-gradient` (khả vi, gradient, Jacobi). Liên kết: GT2
  `dao-ham-ham-hop` (dạng ma trận của quy tắc dây chuyền), `dao-ham-cap-cao-taylor` (Hesse).
- **Mục tiêu**: quy ước bố cục (gradient là cột cùng cỡ với biến; Jacobi $m \times n$); cách tính bằng vi
  phân: tìm phần tuyến tính theo $h$ trong $f(x + h) - f(x)$; bảng đạo hàm cần nhớ (mỗi công thức một dòng):
  $a^Tx$, $x^TAx$, $\|Ax - b\|^2$, $Ax$, $\log\sum e^{x_i}$, sigmoid; đạo hàm theo ma trận
  ($\operatorname{tr}(A^TW)$, $\|XW - Y\|_F^2$); Hesse của dạng toàn phương; kiểm tra gradient bằng sai phân.
- **Định lý có chứng minh**: các đồng nhất thức trong bảng (từ định nghĩa khả vi); quy tắc dây chuyền dạng
  Jacobi (nhắc từ GT2) cho hàm hợp vectơ; gradient của MSE $\frac2n X^T(Xw - y)$; Jacobi của softmax
  $\operatorname{diag}(s) - ss^T$; sai số sai phân tiến $O(h)$, sai phân trung tâm $O(h^2)$.
- **Minh hoạ** `KiemTraGradient`: chọn hàm, kéo điểm $x$ trong mặt phẳng; mũi tên gradient giải tích và
  gradient sai phân chồng lên nhau trên bản đồ đường mức; thanh trượt $h$ (thang log) và đồ thị sai số theo $h$
  (cắt cụt giảm, làm tròn tăng) cho sai phân tiến và trung tâm.

### 2.2 `lan-truyen-nguoc` – Quy tắc dây chuyền và lan truyền ngược (độ khó 2)

- **Tiên quyết**: bài 2.1, GT2 `dao-ham-ham-hop`.
- **Mục tiêu**: đồ thị tính toán (DAG), lan truyền xuôi; biến phụ trợ (adjoint) $\bar v = \partial L/\partial v$;
  quy tắc tích luỹ $\bar v = \sum_{u \text{ con của } v} \bar u\,\partial u/\partial v$; chế độ xuôi và chế độ ngược,
  chi phí; lan truyền ngược cho một mạng hai lớp dạng ma trận; mất gradient với sigmoid.
- **Định lý có chứng minh**: tính đúng của lan truyền ngược (quy nạp theo thứ tự tô-pô ngược, dùng quy tắc
  dây chuyền nhiều biến); chi phí một lượt ngược chỉ gấp hằng số lượt xuôi, so với $n$ lượt cho sai phân;
  công thức ma trận cho lớp tuyến tính $\bar W = \bar z\,a^T$, $\bar a = W^T\bar z$.
- **Minh hoạ** `DoThiTinhToan`: ba đồ thị mẫu ($(x + y)z$; một nơ-ron sigmoid với mất mát bình phương; mạng
  nhỏ có nút rẽ nhánh); chỉnh đầu vào bằng thanh trượt; chạy từng bước xuôi rồi ngược, mỗi bước tô sáng nút,
  hiện "đạo hàm cục bộ × gradient từ trên" và so với sai phân.

## Chương 3. Tối ưu (độ khó 2)

### 3.1 `ham-loi` – Tập lồi và hàm lồi (độ khó 2)

- **Tiên quyết**: GT2 `dao-ham-rieng/cuc-tri-nhieu-bien`. Liên kết: ĐSTT `dang-toan-phuong` (nửa xác định dương).
- **Mục tiêu**: tập lồi (nửa không gian, quả cầu, giao, đa diện), hàm lồi (dây cung nằm trên đồ thị), trên đồ
  thị, bất đẳng thức Jensen, điều kiện bậc một (tiếp tuyến nằm dưới), điều kiện bậc hai (Hesse nửa xác định
  dương), lồi chặt, lồi mạnh; các phép toán giữ tính lồi; hàm mất mát lồi của học máy (MSE, logistic,
  chuẩn, log-sum-exp, ridge) và không lồi (mạng nơ-ron).
- **Định lý có chứng minh**: điều kiện bậc một (hai chiều), điều kiện bậc hai (qua hạn chế lên đường thẳng
  và định lý giá trị trung bình), cực tiểu địa phương của hàm lồi là toàn cục, điểm dừng là cực tiểu toàn
  cục, tập nghiệm lồi, lồi chặt ⇒ nghiệm duy nhất; Jensen hữu hạn (quy nạp).
- **Minh hoạ** `CatTuyenHamLoi`: đồ thị một biến với hai đầu dây cung kéo được, phần dây cung nằm dưới đồ thị
  tô đỏ (vi phạm), tiếp tuyến tại một điểm; các hàm mẫu lồi và không lồi; và `TapLoi`: kéo hai điểm trong
  một hình, đoạn nối ra ngoài thì tô đỏ.

### 3.2 `gradient-descent` – Thuật toán hướng giảm gradient (độ khó 2)

- **Tiên quyết**: bài 3.1, bài 2.1. Liên kết bắt buộc: GT2 `toi-uu/gradient-descent` (đã có: định nghĩa,
  hướng giảm nhanh nhất, phân tích trọn vẹn trên hàm bậc hai, ngưỡng $2/\lambda_{\max}$, số điều kiện).
- **Không viết trùng**: phần hàm bậc hai chỉ nhắc kết quả. Phần mới là hàm lồi trơn **bất kỳ**.
- **Mục tiêu**: hàm $L$-trơn (gradient Lipschitz), bổ đề hướng giảm; hội tụ $O(1/k)$ cho hàm lồi trơn,
  hội tụ tuyến tính cho hàm lồi mạnh, $\min\|\nabla f\|^2 = O(1/k)$ cho hàm trơn không lồi; tìm bước bằng
  quay lui (Armijo); hướng giảm gradient ngẫu nhiên (SGD), lô nhỏ, kỳ vọng của gradient ngẫu nhiên; quán tính.
- **Định lý có chứng minh**: bổ đề hướng giảm; $f(x_k) - f^* \le \frac{\|x_0 - x^*\|^2}{2\eta k}$ với $\eta \le 1/L$;
  $\|x_k - x^*\|^2 \le (1 - \eta\mu)^k\|x_0 - x^*\|^2$ cho hàm $\mu$-lồi mạnh; gradient lô nhỏ là ước lượng không chệch.
- **Minh hoạ** `QuyDaoGD`: bản đồ đường mức của hàm mất mát (bát dẹt, hồi quy logistic trên dữ liệu nhỏ,
  Rosenbrock); kéo điểm xuất phát; tốc độ học thang log; chọn GD / SGD lô nhỏ / quán tính; nhãn trạng thái
  hội tụ / dao động / phân kỳ; đường $f(x_k) - f^*$ kèm cận lý thuyết $L\|x_0 - x^*\|^2/(2k)$.

## Chương 4. Mô hình xác suất trong học máy (độ khó 3)

### 4.1 `mle-ham-mat-mat` – Hợp lý cực đại và hàm mất mát (độ khó 2)

- **Tiên quyết**: Thống kê `uoc-luong/hop-ly-cuc-dai` (hàm hợp lý, MLE của các mô hình thông dụng).
- **Mục tiêu**: rủi ro thực nghiệm; log-hợp lý âm như hàm mất mát: Gauss → bình phương, Laplace → trị tuyệt
  đối, Bernoulli → cross-entropy nhị phân (hồi quy logistic), phân loại nhiều lớp → softmax cross-entropy;
  entropy chéo, độ phân kỳ KL; MAP và chính quy hoá (tiên nghiệm Gauss ↔ L2, Laplace ↔ L1).
- **Định lý có chứng minh**: MLE ⇔ cực tiểu cross-entropy với phân phối thực nghiệm ⇔ cực tiểu KL; bất
  đẳng thức Gibbs $D_{KL} \ge 0$ (Jensen); MLE vị trí Gauss là trung bình, Laplace là trung vị; gradient của
  cross-entropy logistic $X^T(\sigma(Xw) - y)$; MAP Gauss là ridge.
- **Minh hoạ** `HopLyTheoThamSo`: các điểm dữ liệu trên trục số (kéo được, có thể kéo thành ngoại lai), mật độ
  mô hình theo tham số vị trí $\mu$ (và thang $\sigma$ hoặc $b$); thanh ở mỗi điểm là $-\log p(x_i)$, tổng là
  log-hợp lý âm; đường log-hợp lý âm theo $\mu$ với cực tiểu; chuyển Gauss ↔ Laplace để thấy trung bình và
  trung vị.

### 4.2 `hoi-quy-tuyen-tinh-ml` – Hồi quy tuyến tính – ba góc nhìn (độ khó 3)

- **Tiên quyết**: bài 4.1, ĐSTT `khong-gian-euclid/truc-giao-hoa`, bài 3.2. Liên kết: ĐSTT
  `binh-phuong-toi-thieu` (phương trình chuẩn bằng hình chiếu, đã chứng minh), Thống kê `hoi-quy-tuyen-tinh`.
- **Mục tiêu**: một bài toán, ba góc nhìn cho cùng một nghiệm: (1) hình chiếu $\hat y = X\hat w$ lên không gian
  cột; (2) tối ưu $\min\frac1n\|Xw - y\|^2$, lồi, gradient, hướng giảm gradient với ngưỡng bước theo trị riêng
  của $X^TX$; (3) xác suất $y = Xw + \varepsilon$, $\varepsilon \sim N(0, \sigma^2 I)$; MLE của $w$ và của $\sigma^2$;
  ridge theo ba góc nhìn; đặc trưng phi tuyến (hồi quy đa thức), quá khớp.
- **Định lý có chứng minh**: phương trình chuẩn từ góc nhìn tối ưu (gradient bằng 0 + lồi, không dùng hình
  chiếu); hàm mất mát lồi chặt khi $X$ có hạng cột đầy đủ; MLE Gauss ⇔ bình phương tối thiểu, $\hat\sigma^2 = \mathrm{RSS}/n$;
  ridge có nghiệm duy nhất $(X^TX + \lambda I)^{-1}X^Ty$ với mọi $\lambda > 0$, là MAP với tiên nghiệm Gauss;
  hướng giảm gradient trên MSE hội tụ về $\hat w$ khi $0 < \eta < 2/\lambda_{\max}(\frac2nX^TX)$.
- **Minh hoạ** `HoiQuyBaGocNhin`: ba điểm dữ liệu kéo được (theo phương đứng), ba thẻ cùng một số liệu:
  hình chiếu của $y$ lên mặt phẳng $\operatorname{span}(\mathbf 1, x)$ trong $\mathbb R^3$ (dùng khung 3D của ĐSTT);
  bản đồ đường mức của MSE theo $(b; a)$ với quỹ đạo hướng giảm gradient; đường hồi quy với các chuông Gauss
  tại từng $x_i$ và log-hợp lý theo $\sigma$.

## Thực chiến

Không có đề thi trong danh mục nguồn cho môn này: không có câu Thực chiến và bộ luyện. Khi chủ dự án bổ sung
đề (ví dụ đề môn Máy học có câu về PCA, gradient, MLE), thêm bằng `npm run them-thuc-chien -- toan-cho-ml …`.

## Đề xuất (chưa làm, ngoài phạm vi lộ trình)

- Bài "Phân phối Gauss nhiều chiều" (elip đồng mức, phân phối biên và có điều kiện) giữa chương 1 và 4:
  hiện không môn nào dạy kỹ; PCA và hồi quy Bayes cần nó.
- Bài "Hồi quy logistic và phân loại" sau `hoi-quy-tuyen-tinh-ml`.
- Bài "Tối ưu có ràng buộc, đối ngẫu và SVM", bài "Chính quy hoá, độ chệch – phương sai".
