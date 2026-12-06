# Đề cương môn Giải tích số

Môn học phần 848010 (Giải tích số) của chủ dự án. Chưa có giáo trình chính trong danh mục Drive,
nên đề cương dựng theo chương trình chuẩn của môn ở các trường đại học Việt Nam, đối chiếu với
đề cương chi tiết học phần SP082 của Trường ĐH Cần Thơ (tài liệu công khai) và với các đề thi
Giải tích số của ĐH Sài Gòn có trong thư viện Drive. Khi có giáo trình chính, chỉnh lại thứ tự và
vị trí nguồn theo mục lục của giáo trình đó.

Cấu trúc máy đọc được: `src/content/mon/giai-tich-so.yaml` (id bài, độ khó, tiên quyết).
Danh mục nguồn: `src/content/nguon/giai-tich-so.yaml`. Tệp này là bản mô tả cho người đọc.

Ký hiệu độ khó bài: 1 = cơ bản, 2 = trung bình, 3 = nâng cao. Mức bài tập theo thang của khung:
Nhận biết → Thông hiểu → Vận dụng → Vận dụng cao.

## Quy ước chung cho mọi bài

- Thứ tự mục: Trực giác → Minh hoạ tương tác → Định nghĩa → Ví dụ → Bài tập → Thực chiến →
  Sai lầm thường gặp → Nguồn (tự sinh từ frontmatter).
- Mỗi bài: ít nhất 3 ví dụ có lời giải, ít nhất 8 bài tập trải đủ bốn mức, lời giải đầy đủ ẩn sau nút.
- Bài thuật toán có **bảng lặp tính tay mẫu** (đề thi môn này thường yêu cầu lập bảng) và một
  minh hoạ chạy thuật toán từng bước, hiện sai số ở mỗi bước.
- Mọi thuật toán cài trong minh hoạ nằm ở `src/components/tuong-tac/giai-tich-so/lib/` và có test
  (`tests/unit/giai-tich-so/`) viết trước mã, đối chiếu nghiệm giải tích và kiểm bậc hội tụ.
- Quy ước số: dấu phẩy thập phân trong lời văn ($3{,}14$); bảng lặp giữ 5–6 chữ số thập phân như đề thi.

## Đề thi dùng cho Thực chiến

| Mã | Đề | Nguồn (danh mục) |
|---|---|---|
| CK20 | Thi kết thúc học phần 848010, ĐH Sài Gòn, HK1 2020–2021, đề số 1 (90 phút, 4 câu) | `giai-tich-so-sgu-ck-2020-2021-hk1-de1` |
| GK25 | Kiểm tra giữa kỳ Giải tích số (75 phút, 3 câu, ảnh chụp bảng; năm học suy từ ngày tệp) | `giai-tich-so-sgu-gk-anh-bang` |

Chưa dùng: một trang đề lẻ (câu 8b–13) không rõ trường, năm và loại kỳ thi; đề mẫu trắc nghiệm
trong thư mục tài liệu mở (đề mẫu do người soạn tự đặt, không phải đề thi thật).

## Sơ đồ phụ thuộc giữa các chương

```
Giải tích 1 (liên tục, định lý giá trị trung bình, Taylor, tích phân)   ĐSTT (hệ pt, định thức, nghịch đảo, trị riêng)
   │                                                                      │
   ▼                                                                      │
Ch.1 Sai số ──► Ch.2 Phương trình phi tuyến ──────────────┐               │
   │                                                      ▼               ▼
   └──────────────────────────────────────────────► Ch.3 Hệ phương trình tuyến tính
                                                          │
                                   Ch.4 Nội suy và xấp xỉ ◄┘ (spline, bình phương tối thiểu cần giải hệ)
                                          │
                                          ▼
                                   Ch.5 Đạo hàm số, tích phân số
                                          │
                                          ▼
                                   Ch.6 Phương trình vi phân thường ──► Ch.7 Trị riêng (luỹ thừa)
```

Tiên quyết từ môn khác (id theo lộ trình của môn đó): `giai-tich-1/gioi-han/lien-tuc-tren-doan`,
`giai-tich-1/dao-ham/quy-tac-tinh-dao-ham`, `giai-tich-1/dao-ham/dinh-ly-gia-tri-trung-binh`,
`giai-tich-1/dao-ham/khai-trien-taylor`, `giai-tich-1/tich-phan/tich-phan-xac-dinh`,
`giai-tich-2/dao-ham-rieng/dao-ham-rieng`, `dai-so-tuyen-tinh/ma-tran/he-phuong-trinh-tuyen-tinh`,
`dai-so-tuyen-tinh/ma-tran/ma-tran-nghich-dao`, `dai-so-tuyen-tinh/dinh-thuc/dinh-thuc`,
`dai-so-tuyen-tinh/khong-gian-euclid/tich-vo-huong`, `dai-so-tuyen-tinh/khong-gian-euclid/truc-giao-hoa`,
`dai-so-tuyen-tinh/tri-rieng/tri-rieng-vecto-rieng`, `dai-so-tuyen-tinh/tri-rieng/cheo-hoa`.
Các id này có trong cả bản lộ trình của khung lẫn bản của nhánh môn tương ứng (kiểm ngày 2026-12-06);
riêng `giai-tich-2/...` chưa có bản của nhánh Giải tích nhiều biến, cần đối chiếu lại khi nhánh đó có lộ trình.

---

## Chương 1. Số gần đúng và sai số (độ khó 1)

### 1.1 `sai-so/sai-so`: Số gần đúng, sai số tuyệt đối và sai số tương đối (1)
- Khái niệm: số đúng, số gần đúng; sai số tuyệt đối và giới hạn sai số tuyệt đối; sai số tương đối;
  chữ số có nghĩa; chữ số chắc (đáng tin); quy tắc làm tròn và sai số làm tròn; cách viết số gần đúng;
  nguồn gốc sai số (sai số mô hình, phương pháp, số liệu, làm tròn).
- Phụ thuộc: không.
- Minh hoạ: **ChuSoChac**: nhập số gần đúng và giới hạn sai số, thấy khoảng chứa số đúng trên trục số
  phóng to, từng chữ số được tô "chắc" hoặc "không chắc".

### 1.2 `sai-so/lan-truyen-sai-so`: Sai số của phép tính và bài toán ngược (1)
- Khái niệm: sai số của tổng, hiệu, tích, thương, luỹ thừa; công thức tổng quát
  $\Delta_y \approx \sum |\partial f/\partial x_i|\,\Delta_{x_i}$; bài toán ngược (nguyên lý ảnh hưởng đều).
- Phụ thuộc: 1.1, đạo hàm (Giải tích 1), đạo hàm riêng (Giải tích 2).
- Minh hoạ: **LanTruyenSaiSo**: chọn phép tính $f(x,y)$, kéo $x, y$ và sai số đầu vào; vùng chữ nhật
  sai số đầu vào được ánh xạ thành khoảng sai số đầu ra, so với ước lượng tuyến tính.

### 1.3 `sai-so/dau-phay-dong`: Số dấu phẩy động và mất chữ số có nghĩa (2)
- Khái niệm: biểu diễn dấu phẩy động $\pm 0{,}d_1d_2\dots d_t \times \beta^e$, IEEE 754 double, epsilon máy,
  sai số làm tròn tương đối $\le u$; phép trừ hai số gần nhau; viết lại công thức để tránh mất chữ số;
  ổn định của thuật toán (ví dụ tính tổng, công thức nghiệm phương trình bậc hai).
- Phụ thuộc: 1.2, công thức Taylor.
- Minh hoạ: **MatChuSo**: so sánh $\frac{1-\cos x}{x^2}$ tính trực tiếp và tính qua $\frac{2\sin^2(x/2)}{x^2}$
  với số chữ số $t$ chọn được (mô phỏng làm tròn $t$ chữ số), đồ thị sai số tương đối theo $x$ trên thang log.

## Chương 2. Giải gần đúng phương trình phi tuyến (độ khó 1)

### 2.1 `giai-phuong-trinh/chia-doi`: Khoảng cách ly nghiệm và phương pháp chia đôi (1)
- Khái niệm: khoảng cách ly nghiệm (định lý giá trị trung gian + đơn điệu); phương pháp đồ thị; thuật
  toán chia đôi; đánh giá sai số $|c_n - x^*| \le (b-a)/2^{n+1}$; số bước cần thiết; điều kiện dừng.
- Phụ thuộc: tính chất hàm liên tục trên đoạn, 1.1.
- Minh hoạ: **ChiaDoi**: chạy từng bước, khoảng $[a_n,b_n]$ co lại trên đồ thị, bảng lặp
  $n, a_n, b_n, c_n, f(c_n)$, cận sai số so với sai số thật.

### 2.2 `giai-phuong-trinh/lap-don`: Phương pháp lặp đơn (2)
- Khái niệm: điểm bất động; đưa $f(x)=0$ về $x=\varphi(x)$; ánh xạ co; định lý hội tụ
  ($\varphi$ biến $[a,b]$ vào chính nó, $|\varphi'(x)|\le q<1$); sai số tiên nghiệm và hậu nghiệm;
  chọn hàm lặp; hội tụ tuyến tính với tỷ số $|\varphi'(x^*)|$.
- Phụ thuộc: 2.1, định lý Lagrange.
- Minh hoạ: **LapDiemBatDong**: sơ đồ mạng nhện/bậc thang trên đồ thị $y=\varphi(x)$ và $y=x$, chọn
  hàm lặp hội tụ, phân kỳ, dao động; bảng lặp và hai cận sai số.

### 2.3 `giai-phuong-trinh/newton`: Phương pháp Newton (2)
- Khái niệm: công thức tiếp tuyến; điều kiện Fourier chọn $x_0$ ($f(x_0)f''(x_0)>0$); định lý hội tụ
  khi $f', f''$ không đổi dấu; sai số $|x_n - x^*| \le |f(x_n)|/m_1$ và $\le \frac{M_2}{2m_1}(x_n-x_{n-1})^2$;
  hội tụ bậc hai; các trường hợp phân kỳ, chu trình, nghiệm bội.
- Phụ thuộc: 2.2, công thức Taylor.
- Minh hoạ: **NewtonTiepTuyen**: kéo $x_0$, thấy tiếp tuyến từng bước; ví dụ hội tụ nhanh, chu trình
  ($x^3-2x+2$ từ $0$), văng xa ($\arctan x$ từ $x_0$ lớn); bảng số chữ số đúng tăng gấp đôi.

### 2.4 `giai-phuong-trinh/day-cung`: Dây cung, cát tuyến và tốc độ hội tụ (3)
- Khái niệm: phương pháp dây cung (điểm cố định là đầu mút cùng dấu với $f''$), phương pháp cát tuyến;
  bậc hội tụ $p$ và hằng số tiệm cận; bậc của chia đôi (1, tỷ số 1/2), lặp đơn (1), dây cung (1),
  cát tuyến ($\approx 1{,}618$), Newton (2); ước lượng bậc từ dữ liệu.
- Phụ thuộc: 2.3.
- Minh hoạ: **SoSanhHoiTu**: chạy bốn phương pháp trên cùng phương trình, đồ thị $\log_{10}|e_n|$ theo $n$
  và đồ thị $\log|e_{n+1}|$ theo $\log|e_n|$ (độ dốc = bậc hội tụ).

## Chương 3. Giải hệ phương trình đại số tuyến tính (độ khó 2)

### 3.1 `he-phuong-trinh/phuong-phap-truc-tiep`: Khử Gauss và chọn phần tử trụ (2)
- Khái niệm: khử xuôi, thế ngược; số phép tính $\sim 2n^3/3$; trụ bằng 0 hoặc rất nhỏ; chọn trụ một phần
  (theo cột), trụ toàn phần (phần tử trụ tối đại); lập bảng Gauss.
- Phụ thuộc: hệ phương trình tuyến tính (ĐSTT), 1.3.
- Minh hoạ: **KhuGaussTru**: hệ $2\times2$ với trụ $\varepsilon$ nhỏ, số chữ số $t$ chọn được; so sánh nghiệm
  có/không chọn trụ; chạy khử từng bước trên hệ $3\times3$ với bảng hệ số.

### 3.2 `he-phuong-trinh/phan-tich-lu`: Phân tích LU và Cholesky (2)
- Khái niệm: $A = LU$ (Doolittle), điều kiện tồn tại (các định thức con chính khác 0), $PA = LU$;
  giải nhiều vế phải; ma trận ba đường chéo (thuật toán Thomas); ma trận đối xứng xác định dương và
  $A = LL^T$; tiêu chuẩn Sylvester.
- Phụ thuộc: 3.1, định thức.
- Minh hoạ: **PhanTichLU**: từng bước điền $L$ và $U$ từ $A$ (hiện phép tính từng ô).

### 3.3 `he-phuong-trinh/so-dieu-kien`: Chuẩn và số điều kiện (3)
- Khái niệm: chuẩn vectơ $\|\cdot\|_1, \|\cdot\|_2, \|\cdot\|_\infty$; chuẩn ma trận cảm sinh; số điều kiện
  $\kappa(A) = \|A\|\|A^{-1}\|$; đánh giá $\frac{\|\delta x\|}{\|x\|} \le \kappa(A)\frac{\|\delta b\|}{\|b\|}$; ma trận Hilbert.
- Phụ thuộc: 3.2, ma trận nghịch đảo, tích vô hướng.
- Minh hoạ: **NhieuSoDieuKien**: hai đường thẳng gần song song, kéo nhiễu vế phải và thấy giao điểm
  chạy xa; hiện $\kappa$ và tỷ số khuếch đại sai số.

### 3.4 `he-phuong-trinh/phuong-phap-lap`: Jacobi và Gauss–Seidel (3)
- Khái niệm: đưa về $x = Bx + g$; điều kiện đủ $\|B\| < 1$; ma trận chéo trội; Jacobi, Gauss–Seidel;
  sai số tiên nghiệm/hậu nghiệm; điều kiện cần và đủ theo bán kính phổ (giới thiệu).
- Phụ thuộc: 3.3, 2.2.
- Minh hoạ: **LapJacobiSeidel**: hệ $2\times2$, đường đi của $x^{(k)}$ trên mặt phẳng tới giao điểm hai đường
  thẳng (Jacobi đi đường chéo, Seidel đi bậc thang), đồ thị sai số theo $k$.

## Chương 4. Nội suy và xấp xỉ hàm (độ khó 2)

### 4.1 `noi-suy/noi-suy-da-thuc`: Bài toán nội suy và đa thức Lagrange (2)
- Khái niệm: bài toán nội suy; tồn tại duy nhất (định thức Vandermonde); đa thức cơ sở Lagrange;
  đa thức nội suy Lagrange; mốc cách đều.
- Phụ thuộc: hệ phương trình tuyến tính, định thức.
- Minh hoạ: **NoiSuyLagrange**: kéo các mốc, thấy đa thức nội suy và từng đa thức cơ sở $\ell_i(x)$.

### 4.2 `noi-suy/noi-suy-newton`: Tỷ sai phân và đa thức Newton (2)
- Khái niệm: tỷ sai phân, bảng tỷ sai phân; đa thức Newton; thêm mốc không phải tính lại; sai phân
  hữu hạn, Newton tiến/lùi với mốc cách đều.
- Phụ thuộc: 4.1.
- Minh hoạ: **BangTySaiPhan**: bảng tỷ sai phân tự điền theo dữ liệu, thêm/bớt mốc, đa thức Newton
  cập nhật từng bậc.

### 4.3 `noi-suy/sai-so-noi-suy`: Sai số nội suy, Runge và Chebyshev (3)
- Khái niệm: công thức sai số $f(x) - P_n(x) = \frac{f^{(n+1)}(\xi)}{(n+1)!}\omega_{n+1}(x)$; đánh giá sai số;
  hiện tượng Runge; mốc Chebyshev.
- Phụ thuộc: 4.2, định lý Rolle.
- Minh hoạ: **HienTuongRunge**: tăng số mốc cho $1/(1+25x^2)$, mốc đều vs mốc Chebyshev vs spline,
  hiện sai số cực đại.

### 4.4 `noi-suy/spline`: Spline bậc ba (3)
- Khái niệm: spline bậc ba; điều kiện nối trơn; spline tự nhiên, spline kẹp; hệ ba đường chéo cho các
  mômen; sai số $O(h^4)$.
- Phụ thuộc: 4.3, 3.1.
- Minh hoạ: **SplineBacBa**: kéo mốc, so spline tự nhiên với đa thức nội suy cùng mốc.

### 4.5 `noi-suy/binh-phuong-toi-thieu`: Bình phương tối thiểu và công thức thực nghiệm (3)
- Khái niệm: bài toán xấp xỉ; tổng bình phương sai lệch; hệ phương trình chuẩn; dạng $a+bx$,
  $a+bx+cx^2$, $a + b\sin x + c\cos x$; tuyến tính hoá $ae^{bx}$, $ax^b$; ý nghĩa hình học (phép chiếu).
- Phụ thuộc: 4.1, 3.1, trực giao hoá (ĐSTT).
- Minh hoạ: **BinhPhuongToiThieu**: kéo điểm dữ liệu hoặc kéo đường thẳng thử, thấy các ô vuông sai lệch
  và tổng bình phương; nút "nghiệm tối ưu".
- Thực chiến: CK20 câu 1a; GK25 câu 1a.

## Chương 5. Đạo hàm số và tích phân số (độ khó 2)

### 5.1 `tich-phan-so/dao-ham-so`: Tính gần đúng đạo hàm (2)
- Khái niệm: sai phân tiến, lùi, trung tâm; sai số cắt cụt $O(h)$, $O(h^2)$; đạo hàm cấp hai;
  đạo hàm từ đa thức nội suy; sai số làm tròn và bước $h$ tối ưu.
- Phụ thuộc: 4.2, 1.3, Taylor.
- Minh hoạ: **SaiSoDaoHamSo**: đồ thị log–log sai số theo $h$: phần cắt cụt dốc 1 hoặc 2, phần làm tròn
  dốc −1, điểm thấp nhất là $h$ tối ưu.

### 5.2 `tich-phan-so/hinh-thang-simpson`: Hình thang và Simpson (2)
- Khái niệm: công thức Newton–Cotes; hình thang, Simpson đơn và tổng quát; sai số
  $\frac{M_2(b-a)h^2}{12}$ và $\frac{M_4(b-a)h^4}{180}$; chọn số đoạn chia; tích phân hàm cho bằng bảng.
- Phụ thuộc: tích phân xác định, 4.3.
- Minh hoạ: **HinhThangSimpson**: hình thang và cung parabol phủ dưới đồ thị, kèm đồ thị sai số theo $h$
  trên thang log (độ dốc 2 và 4).
- Thực chiến: CK20 câu 1b, câu 2; GK25 câu 2a, 2b.

### 5.3 `tich-phan-so/romberg`: Richardson và Romberg (3)
- Khái niệm: khai triển sai số theo $h^2$; ngoại suy Richardson; bảng Romberg; ước lượng sai số thực hành.
- Phụ thuộc: 5.2.
- Minh hoạ: **BangRomberg**: bảng Romberg điền từng ô, tô màu theo số chữ số đúng.

### 5.4 `tich-phan-so/cau-phuong-gauss`: Cầu phương Gauss (3)
- Khái niệm: độ chính xác đại số; chọn nút tối ưu; Gauss–Legendre 2, 3 điểm; đổi biến về $[-1,1]$;
  so sánh với Newton–Cotes.
- Phụ thuộc: 5.2, 4.1.
- Minh hoạ: **CauPhuongGauss**: kéo hai nút trên $[-1,1]$, thấy bậc đa thức tích đúng; nút Gauss là điểm
  duy nhất tích đúng tới bậc 3.

## Chương 6. Giải gần đúng phương trình vi phân thường (độ khó 3)

### 6.1 `phuong-trinh-vi-phan/euler`: Bài toán Cauchy, Euler và Euler cải tiến (2)
- Khái niệm: bài toán Cauchy, điều kiện Lipschitz (tồn tại duy nhất, phát biểu); trường hướng;
  Euler hiện, sai số địa phương và toàn cục; Euler cải tiến (Heun); bảng tính tay.
- Phụ thuộc: 5.2, Taylor.
- Minh hoạ: **EulerTruongHuong**: trường hướng, các bước Euler đi theo tiếp tuyến, so với nghiệm đúng.

### 6.2 `phuong-trinh-vi-phan/runge-kutta`: Runge–Kutta (3)
- Khái niệm: ý tưởng lấy trung bình độ dốc; RK2, RK4 cổ điển; bậc chính xác; bảng tính $k_1..k_4$.
- Phụ thuộc: 6.1.
- Minh hoạ: **SoSanhODE**: Euler, Heun, RK4 lệch dần khỏi nghiệm đúng; đồ thị sai số toàn cục theo $h$
  thang log (độ dốc 1, 2, 4).

### 6.3 `phuong-trinh-vi-phan/on-dinh`: Ổn định, bài toán cứng và hệ PTVP (3)
- Khái niệm: phương trình thử $y' = \lambda y$; miền ổn định tuyệt đối của Euler hiện, Euler ẩn, RK4;
  bài toán cứng; hệ phương trình vi phân và phương trình bậc cao.
- Phụ thuộc: 6.2, trị riêng.
- Minh hoạ: **MienOnDinh**: chọn $\lambda$ và $h$, thấy nghiệm số bùng nổ khi $h\lambda$ ra ngoài miền ổn định.

## Chương 7. Tìm trị riêng (độ khó 3)

### 7.1 `tri-rieng/phuong-phap-luy-thua`: Phương pháp luỹ thừa (3)
- Khái niệm: trị riêng trội; lặp $x^{(k+1)} = Ax^{(k)}/\|Ax^{(k)}\|$; thương Rayleigh; tốc độ $|\lambda_2/\lambda_1|$;
  luỹ thừa nghịch đảo và dịch chuyển (giới thiệu); ứng dụng PageRank.
- Phụ thuộc: chéo hoá (ĐSTT), 3.3.
- Minh hoạ: **LuyThua2D**: vectơ $x^{(k)}$ quay dần về phương vectơ riêng trội trong mặt phẳng.

---

## Theo dõi tiến độ

Trạng thái từng bài (đã viết, số bài tập, câu Thực chiến) ghi trong mô tả pull request của nhánh.
