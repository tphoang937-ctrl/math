# Đề cương môn Giải tích hàm một biến (Giải tích 1)

Môn học phần 858001 (3 tín chỉ, ngành Khoa học dữ liệu). Đề cương bám theo mục lục giáo
trình chính của chủ dự án, *Giải tích Toán học I*, phần 1 (số thực, dãy số, giới hạn và liên
tục, phép tính vi phân) và phần 2 (tích phân bất định, tích phân xác định và suy rộng, chuỗi số,
chuỗi hàm). Thứ tự được chỉnh lại để mỗi bài chỉ dùng kiến thức đã học trước nó, và chương
cũng như bài trong chương đi từ dễ tới khó.

Cấu trúc máy đọc được nằm ở `src/content/mon/giai-tich-1.yaml` (id bài, độ khó, tiên quyết).
Tệp này là bản mô tả cho người đọc: khái niệm chính, phụ thuộc, minh hoạ tương tác dự kiến
và câu thi thật gắn vào từng bài.

Ký hiệu độ khó bài: 1 = cơ bản, 2 = trung bình, 3 = nâng cao.
Ký hiệu đề thi (đề của học phần 858001, chủ dự án lưu trên Drive):

| Mã | Đề |
|---|---|
| GK23 | Giữa kỳ 2023–2024 (bản chép tay do sinh viên ghi lại) |
| CK23 | Cuối kỳ HK1 2023–2024, đề số 1 (bản chụp đề in) |
| GK24 | Giữa kỳ 2024–2025 (ảnh chụp bảng) |
| CK24 | Cuối kỳ HK1 2024–2025, đề số 1 |
| GK26 | Giữa kỳ 2026–2027 |

## Sơ đồ phụ thuộc giữa các chương

```
Chương 1 Số thực, hàm số
   └─> Chương 2 Dãy số
          └─> Chương 3 Giới hạn và liên tục của hàm số
                 └─> Chương 4 Đạo hàm và vi phân
                        ├─> Chương 5 Tích phân (cần cả giới hạn dãy cho tổng Riemann)
                        │      └─> tích phân suy rộng ─┐
                        └──────────────────────────────┴─> Chương 6 Chuỗi số và chuỗi luỹ thừa
```

Từ môn khác: *Cơ sở toán* (lượng từ, ánh xạ, tiên đề số thực) là nền. Các môn sau dùng
Giải tích 1: Giải tích số (Taylor, định lý giá trị trung gian), Xác suất (chuỗi luỹ thừa,
tích phân suy rộng), Giải tích thực.

---

## Chương 1. Số thực và hàm số (độ khó 1)

### 1.1 `so-thuc/can-tren-can-duoi`: Cận trên đúng, cận dưới đúng (1)
- Khái niệm: tập bị chặn trên/dưới; chặn trên, chặn dưới; sup, inf, max, min; đặc trưng ε
  của sup/inf; tiên đề cận trên đúng (nhắc lại từ Cơ sở toán); sup/inf của tập giá trị một dãy.
- Phụ thuộc: `co-so-toan/so-thuc/truong-so-thuc`.
- Minh hoạ: **SupInfTrenTrucSo**: các phần tử của tập {aₙ} trên trục số, kéo một "chặn trên
  thử" M; minh hoạ kiểm tra M có là chặn trên không, và với ε cho trước có phần tử nào lớn hơn
  M − ε không (đặc trưng của sup).
- Thực chiến: GK23 câu 5, GK24 câu 4b, GK26 câu 5b.

### 1.2 `so-thuc/ham-so-so-cap`: Hàm số và các hàm sơ cấp cơ bản (1)
- Khái niệm: hàm số, miền xác định, tập giá trị; hàm chẵn/lẻ, tuần hoàn, đơn điệu, bị chặn;
  hàm hợp; hàm ngược; hàm luỹ thừa, mũ, logarit, lượng giác, lượng giác ngược
  (arcsin, arccos, arctan); hàm sơ cấp.
- Phụ thuộc: 1.1, `co-so-toan/anh-xa/don-toan-song-anh`.
- Minh hoạ: **HamNguoc**: đồ thị f, đối xứng qua y = x, thu hẹp miền để f đơn ánh
  (sin trên [−π/2, π/2] → arcsin, tan → arctan, eˣ → ln).

## Chương 2. Dãy số (độ khó 1)

### 2.1 `day-so/day-so-va-tinh-chat`: Dãy số, dãy đơn điệu, dãy bị chặn (1)
- Khái niệm: dãy số, số hạng tổng quát, dãy cho bởi công thức truy hồi; tăng/giảm (ngặt);
  bị chặn; ba cách xét đơn điệu: hiệu aₙ₊₁ − aₙ, thương aₙ₊₁/aₙ, hàm số f(x) tương ứng.
- Phụ thuộc: 1.1.
- Minh hoạ: **DonDieuBiChan**: vẽ (n, aₙ), dấu của aₙ₊₁ − aₙ, đường chặn trên/dưới;
  có ví dụ dạng đề thi aₙ = 2ⁿ/(2ⁿ + 5).
- Thực chiến: GK23 câu 4b, GK24 câu 4a, GK26 câu 5a.

### 2.2 `day-so/gioi-han-day-so`: Giới hạn của dãy số (1)
- Khái niệm: định nghĩa ε–N; tính duy nhất; dãy hội tụ thì bị chặn; các phép toán; định lý
  kẹp; giới hạn vô cực; so sánh tốc độ ln n ≪ nᵃ ≪ aⁿ ≪ n!.
- Phụ thuộc: 2.1, `co-so-toan/logic/luong-tu`.
- Minh hoạ: **SequenceLimit** (của khung): dải ε và chỉ số N; **TocDoTang** (riêng): so sánh
  nᵏ và eⁿ trên thang log.
- Thực chiến: GK23 câu 1a, GK24 câu 1a.

### 2.3 `day-so/tieu-chuan-hoi-tu`: Dãy đơn điệu, số e, dãy con và tiêu chuẩn Cauchy (2)
- Khái niệm: dãy đơn điệu bị chặn thì hội tụ (Weierstrass); số e = lim(1 + 1/n)ⁿ; dãy truy
  hồi; dãy con, Bolzano–Weierstrass; dãy Cauchy, tiêu chuẩn Cauchy.
- Phụ thuộc: 2.2.
- Minh hoạ: **MangNhen** (cobweb) cho dãy truy hồi aₙ₊₁ = g(aₙ): thấy dãy đơn điệu, bị chặn
  và hội tụ về điểm bất động.

## Chương 3. Giới hạn và liên tục của hàm số (độ khó 1)

### 3.1 `gioi-han/gioi-han-ham-so`: Giới hạn của hàm số (1)
- Khái niệm: trực giác; định nghĩa ε–δ và định nghĩa qua dãy (Heine); giới hạn một phía;
  giới hạn tại vô cực và giới hạn vô cực; các phép toán, kẹp; các dạng vô định.
- Phụ thuộc: 2.2, 1.2.
- Minh hoạ: **LimitExplorer** và **EpsilonDelta** (của khung).
- Thực chiến: GK24 câu 1d, GK26 câu 1b.

### 3.2 `gioi-han/gioi-han-co-ban`: Các giới hạn cơ bản, vô cùng bé và vô cùng lớn tương đương (2)
- Khái niệm: sin x/x → 1; (1 + 1/x)ˣ → e; ln(1+x)/x, (eˣ−1)/x, ((1+x)ᵅ−1)/x; dạng 1^∞;
  vô cùng bé (VCB), so sánh bậc, VCB tương đương và quy tắc thay thế trong tích/thương; vô cùng
  lớn (VCL), ngắt bỏ VCL bậc thấp.
- Phụ thuộc: 3.1.
- Minh hoạ: **VoCungBeTuongDuong**: đồ thị tỉ số α(x)/β(x) quanh 0 với thu phóng, thấy tỉ số
  → 1; cảnh báo khi thay thế trong hiệu.
- Thực chiến: GK23 câu 1b, 1c; GK24 câu 1b, 1c; GK26 câu 1a, 1c, 1d; CK23 câu 1a, 1b;
  CK24 câu 1a.

### 3.3 `gioi-han/lien-tuc`: Hàm số liên tục (2)
- Khái niệm: liên tục tại điểm, một phía, trên khoảng; phân loại điểm gián đoạn (khử được,
  loại 1, loại 2); liên tục của hàm sơ cấp; tìm tham số để hàm ghép liên tục.
- Phụ thuộc: 3.1.
- Minh hoạ: **HamGhepThamSo**: hàm ghép có tham số m, kéo m và quan sát giới hạn trái/phải,
  f(x₀) và tính liên tục (dùng lại ở bài đạo hàm).
- Thực chiến: CK23 câu 4a.

### 3.4 `gioi-han/lien-tuc-tren-doan`: Tính chất của hàm liên tục trên đoạn (3)
- Khái niệm: định lý giá trị trung gian (Bolzano–Cauchy) và hệ quả về nghiệm; định lý
  Weierstrass về giá trị lớn nhất/nhỏ nhất; liên tục đều (giới thiệu, định lý Cantor).
- Phụ thuộc: 3.3, 2.3.
- Minh hoạ: **ChiaDoi**: phương pháp chia đôi tìm nghiệm, từng bước thu hẹp đoạn đổi dấu.
- Thực chiến: GK26 câu 4a.

## Chương 4. Đạo hàm và vi phân (độ khó 2)

### 4.1 `dao-ham/khai-niem-dao-ham`: Khái niệm đạo hàm (1)
- Khái niệm: đạo hàm tại điểm, ý nghĩa hình học (tiếp tuyến) và vật lý (vận tốc); đạo hàm
  một phía; khả vi thì liên tục (điều ngược lại sai); đạo hàm của hàm ghép tại điểm nối.
- Phụ thuộc: 3.1, 3.3.
- Minh hoạ: **SecantTangent** (của khung); **HamGhepThamSo** chế độ đạo hàm một phía.
- Thực chiến: GK23 câu 2; GK24 câu 2a; CK23 câu 4b; CK24 câu 4a; GK26 câu 4b.

### 4.2 `dao-ham/quy-tac-tinh-dao-ham`: Quy tắc tính đạo hàm và vi phân (1)
- Khái niệm: tổng, tích, thương; hàm hợp; hàm ngược (đạo hàm arcsin, arctan); bảng đạo hàm;
  đạo hàm logarit; vi phân dy = f′(x)dx, xấp xỉ tuyến tính; đạo hàm và vi phân cấp cao,
  công thức Leibniz.
- Phụ thuộc: 4.1.
- Minh hoạ: **ViPhan**: so sánh Δy và dy khi thu nhỏ Δx (sai số là VCB bậc cao hơn).
- Thực chiến: GK23 câu 3a; GK24 câu 2b.

### 4.3 `dao-ham/dinh-ly-gia-tri-trung-binh`: Định lý Fermat, Rolle, Lagrange, Cauchy (2)
- Khái niệm: cực trị địa phương; Fermat; Rolle; Lagrange (giá trị trung bình); Cauchy; hệ
  quả về đơn điệu và hằng số; chứng minh phương trình có nghiệm bằng Rolle.
- Phụ thuộc: 4.2, 3.4.
- Minh hoạ: **GiaTriTrungBinh**: kéo a, b; tìm các điểm c có tiếp tuyến song song cát tuyến.
- Thực chiến: GK23 câu 4a; CK24 câu 4b.

### 4.4 `dao-ham/quy-tac-lhopital`: Quy tắc L'Hôpital (2)
- Khái niệm: dạng 0/0 và ∞/∞; điều kiện áp dụng; đưa các dạng 0·∞, ∞ − ∞, 1^∞, 0⁰, ∞⁰ về
  0/0, ∞/∞; khi nào L'Hôpital không dùng được.
- Phụ thuộc: 4.3, 3.2.
- Minh hoạ: **LopitalTiSo**: đồ thị f/g và f′/g′ gần a, thấy hai tỉ số cùng tiến về một giá
  trị; ví dụ phản ví dụ khi f′/g′ không có giới hạn.
- Thực chiến: CK24 câu 1b; GK26 câu 1d.

### 4.5 `dao-ham/khao-sat-ham-so`: Khảo sát hàm số (2)
- Khái niệm: đơn điệu theo dấu f′; cực trị (điều kiện cần, đủ cấp 1 và cấp 2); giá trị lớn
  nhất/nhỏ nhất trên đoạn; lồi lõm và điểm uốn; tiệm cận đứng, ngang, xiên; sơ đồ khảo sát.
- Phụ thuộc: 4.3.
- Minh hoạ: **BangBienThien**: đồ thị f cùng dấu f′, f″, điểm tới hạn, tiệm cận.

### 4.6 `dao-ham/khai-trien-taylor`: Công thức Taylor (3)
- Khái niệm: đa thức Taylor; phần dư Peano và Lagrange; Maclaurin của eˣ, sin, cos,
  ln(1+x), (1+x)ᵅ; dùng Taylor tính giới hạn và xấp xỉ.
- Phụ thuộc: 4.3, 4.2.
- Minh hoạ: **DaThucTaylor**: chọn hàm, tâm x₀, bậc n; thấy vùng xấp xỉ tốt và sai số.
- Thực chiến: GK23 câu 3b; GK24 câu 3; GK26 câu 3; CK24 câu 1b (cách 2).

## Chương 5. Tích phân (độ khó 2)

### 5.1 `tich-phan/nguyen-ham`: Nguyên hàm và tích phân bất định (1)
- Khái niệm: nguyên hàm, họ nguyên hàm F + C; bảng nguyên hàm; tính chất tuyến tính.
- Phụ thuộc: 4.2.
- Minh hoạ: **HoNguyenHam**: đồ thị f và các F + C; tiếp tuyến của F tại x có hệ số góc f(x).

### 5.2 `tich-phan/phuong-phap-tinh-tich-phan`: Đổi biến, từng phần, hàm hữu tỷ, lượng giác, vô tỷ (2)
- Khái niệm: đổi biến (hai dạng); tích phân từng phần; phân tích phân thức hữu tỷ thành
  phân thức đơn giản; tích phân lượng giác; một số tích phân vô tỷ.
- Phụ thuộc: 5.1.
- Minh hoạ: **DoiBien**: hai hình diện tích ∫f(g(t))g′(t)dt và ∫f(u)du bằng nhau.
- Thực chiến: GK26 câu 2a.

### 5.3 `tich-phan/tich-phan-xac-dinh`: Tích phân xác định và tổng Riemann (2)
- Khái niệm: phân hoạch, tổng Riemann, tổng Darboux; khả tích; lớp hàm khả tích (liên tục,
  đơn điệu, bị chặn có hữu hạn điểm gián đoạn); tính chất; định lý giá trị trung bình tích phân.
- Phụ thuộc: 2.2, 3.3.
- Minh hoạ: **RiemannSum** (của khung).

### 5.4 `tich-phan/dinh-ly-co-ban`: Định lý cơ bản của giải tích (2)
- Khái niệm: hàm tích phân cận trên F(x) = ∫ₐˣ f; F′ = f; công thức Newton–Leibniz; đổi biến
  và từng phần cho tích phân xác định; đạo hàm của tích phân có cận là hàm.
- Phụ thuộc: 5.3, 5.2, 4.3.
- Minh hoạ: **HamTichLuy**: kéo x, thấy diện tích F(x) và hệ số góc của F tại x bằng f(x).
- Thực chiến: CK23 câu 2 (I₁); CK24 câu 2 (I); GK26 câu 2b.

### 5.5 `tich-phan/ung-dung-tich-phan`: Ứng dụng của tích phân (2)
- Khái niệm: diện tích hình phẳng; thể tích vật tròn xoay; độ dài đường cong; giá trị trung
  bình của hàm (ý nghĩa thống kê).
- Phụ thuộc: 5.4.
- Minh hoạ: **TheTichTronXoay**: cắt lát đĩa, số lát tăng thì tổng thể tích tiến về tích phân.

### 5.6 `tich-phan/tich-phan-suy-rong`: Tích phân suy rộng (3)
- Khái niệm: loại 1 (cận vô hạn), loại 2 (hàm không bị chặn); hội tụ, phân kỳ; tích phân
  mẫu ∫ dx/xᵖ; tiêu chuẩn so sánh, so sánh giới hạn; hội tụ tuyệt đối.
- Phụ thuộc: 5.4.
- Minh hoạ: **TichPhanSuyRong**: kéo cận b → ∞ (hoặc ε → 0⁺) với ∫ dx/xᵖ, thấy giá trị ổn
  định hay tăng mãi tuỳ p.
- Thực chiến: CK23 câu 2 (I₂); CK24 câu 2 (J).

## Chương 6. Chuỗi số và chuỗi luỹ thừa (độ khó 3)

### 6.1 `chuoi/chuoi-so`: Chuỗi số và điều kiện hội tụ (2)
- Khái niệm: tổng riêng; hội tụ, phân kỳ; chuỗi hình học, chuỗi điều hoà, chuỗi lồng nhau;
  điều kiện cần aₙ → 0; tiêu chuẩn Cauchy cho chuỗi; tính chất tuyến tính.
- Phụ thuộc: 2.3.
- Minh hoạ: **TongRieng**: đồ thị Sₙ theo n cho các chuỗi mẫu.

### 6.2 `chuoi/chuoi-duong`: Các tiêu chuẩn hội tụ cho chuỗi dương (2)
- Khái niệm: so sánh, so sánh giới hạn; d'Alembert; Cauchy (căn); tích phân; chuỗi Riemann
  Σ1/nᵖ.
- Phụ thuộc: 6.1, 5.6.
- Minh hoạ: **TieuChuanTichPhan**: các hình chữ nhật diện tích aₙ so với diện tích dưới
  đường cong; **TiSoDAlembert**: aₙ₊₁/aₙ theo n.
- Thực chiến: CK23 câu 3a, 3b; CK24 câu 3a, 3b.

### 6.3 `chuoi/chuoi-dan-dau`: Chuỗi đan dấu và hội tụ tuyệt đối (2)
- Khái niệm: Leibniz; ước lượng sai số; hội tụ tuyệt đối và bán hội tụ; (giới thiệu) định lý
  Riemann về đổi thứ tự.
- Phụ thuộc: 6.2.
- Minh hoạ: **ChuoiDanDau**: tổng riêng nhảy qua lại, kẹp giới hạn; sai số ≤ số hạng kế.

### 6.4 `chuoi/chuoi-luy-thua`: Chuỗi luỹ thừa và chuỗi Taylor (3)
- Khái niệm: chuỗi hàm (khái niệm hội tụ điểm), chuỗi luỹ thừa; bán kính hội tụ
  (Cauchy–Hadamard, d'Alembert); xét đầu mút; miền hội tụ; đạo hàm và tích phân từng số hạng;
  chuỗi Taylor, Maclaurin.
- Phụ thuộc: 6.3, 4.6.
- Minh hoạ: **MienHoiTu**: tổng riêng của chuỗi luỹ thừa trên một khoảng; thấy hội tụ bên
  trong, phân kỳ bên ngoài khoảng hội tụ.
- Thực chiến: CK23 câu 5; CK24 câu 5.

---

## Phân bổ câu thi thật (47 câu/ý từ 5 đề)

Mỗi câu (hoặc ý) được tách thành một tệp trong `src/content/cau-thi/giai-tich-1/<đề>/`, gắn
vào bài nó kiểm tra. Lời giải là tự soạn và được đánh dấu như vậy. Một số đề là bản chép tay
hoặc ảnh chụp bảng do sinh viên ghi lại, điều này được ghi trong `ghi_chu` của đề.

## Quy ước chung cho mọi bài
- Mục theo thứ tự của khung (Trực giác → Minh hoạ tương tác → Định nghĩa → Ví dụ → Bài tập →
  Thực chiến → Sai lầm thường gặp), nguồn ghi trong frontmatter.
- Ít nhất 3 ví dụ có lời giải và 8 bài tập trải đủ bốn mức (Nhận biết, Thông hiểu, Vận
  dụng, Vận dụng cao), xếp từ dễ tới khó; mọi bài tập có lời giải đầy đủ ẩn sau nút bật/tắt.
- Minh hoạ tương tác riêng của môn nằm trong `src/components/tuong-tac/giai-tich-1/`, phần
  tính toán tách thành hàm thuần có test (viết test trước).
