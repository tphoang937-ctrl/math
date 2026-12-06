# Đề cương môn Giải tích hàm nhiều biến (Giải tích 2, mã học phần 858002)

Lộ trình máy đọc: `src/content/mon/giai-tich-2.yaml`. Danh mục nguồn: `src/content/nguon/giai-tich-2.yaml`.
Thành phần tương tác riêng của môn: `src/components/tuong-tac/giai-tich-2/`.

## Căn cứ

- Mục lục giáo trình chính của chủ dự án (*Giáo trình Giải tích hàm nhiều biến*, Trường Đại học Sài Gòn, 2015; id `giai-tich-2-giao-trinh`): Chương 1 giới hạn và liên tục; Chương 2 khả vi và vi phân (đạo hàm riêng, khả vi và gradient, cấp cao, hàm hợp, hàm ẩn, Taylor); Chương 3 ứng dụng phép tính vi phân (cực trị, giá trị lớn nhất nhỏ nhất); Chương 4–5 tích phân bội, tích phân đường, tích phân mặt.
- Các đề thi thật của chủ dự án (dùng làm câu Thực chiến). Các dạng lặp lại: chứng minh đẳng thức đạo hàm riêng (hàm thuần nhất), hàm ẩn ba biến, cực trị tự do có điểm dừng suy biến, cực trị có điều kiện của hàm Cobb–Douglas, diện tích/tích phân kép qua đổi biến $u = y/x$, $v = x/y^2$, mật độ dân số trong toạ độ cực, khối lượng vật thể giữa hai mặt nón/paraboloid (toạ độ trụ), tích phân đường trên đường tròn qua công thức Green.
- Sắp xếp lại so với giáo trình để mỗi bài chỉ dùng kiến thức đã học trước nó; tách cực trị có điều kiện và giá trị lớn nhất nhỏ nhất thành chương Tối ưu, thêm bài nhập môn hướng giảm gradient (liên hệ học máy).

## Phụ thuộc ngoài môn (id đúng theo lộ trình các môn khác)

- Giải tích 1: `giai-tich-1/gioi-han/gioi-han-ham-so`, `giai-tich-1/gioi-han/lien-tuc`, `giai-tich-1/gioi-han/lien-tuc-tren-doan`, `giai-tich-1/dao-ham/quy-tac-tinh-dao-ham`, `giai-tich-1/dao-ham/khai-trien-taylor`, `giai-tich-1/tich-phan/dinh-ly-co-ban`, `giai-tich-1/tich-phan/ung-dung-tich-phan`. Không dạy lại giới hạn, đạo hàm, tích phân một biến; chỉ nhắc khi cần.
- Đại số tuyến tính: `dai-so-tuyen-tinh/anh-xa-tuyen-tinh/bien-doi-tuyen-tinh-2d` (vi phân là ánh xạ tuyến tính), `dai-so-tuyen-tinh/khong-gian-euclid/tich-vo-huong` (đạo hàm theo hướng, góc), `dai-so-tuyen-tinh/ma-tran/ma-tran-va-phep-toan` (ma trận Jacobi, quy tắc dây chuyền dạng ma trận), `dai-so-tuyen-tinh/dinh-thuc/dinh-thuc` (Jacobian, tiêu chuẩn Sylvester).
- Môn khác đang tham chiếu bài của môn này (giữ nguyên id): `khong-gian-rn/khong-gian-rn`, `dao-ham-rieng/vi-phan-gradient`, `dao-ham-rieng/dao-ham-ham-hop`, `dao-ham-rieng/cuc-tri-nhieu-bien`, `tich-phan-boi/tich-phan-kep`.

## Chương 1. Không gian Rⁿ, hàm nhiều biến, giới hạn và liên tục (độ khó 1)

| Bài (id) | Khái niệm | Phụ thuộc | Minh hoạ tương tác |
|---|---|---|---|
| `khong-gian-rn` Không gian Rⁿ: khoảng cách, tập mở và tập đóng | điểm/vectơ trong Rⁿ, chuẩn Euclid, khoảng cách, bất đẳng thức tam giác, quả cầu mở/đóng, điểm trong, điểm biên, điểm tụ, tập mở, tập đóng, bao đóng, tập bị chặn, tập compact (đóng và bị chặn), tập liên thông đường; dãy điểm hội tụ theo từng toạ độ | gt1 giới hạn hàm số | `TapMoDong`: kéo một điểm quanh các tập mẫu, chỉnh bán kính quả cầu; minh hoạ báo điểm trong / điểm biên / điểm ngoài và quả cầu có nằm trọn trong tập không |
| `ham-nhieu-bien` Hàm nhiều biến, đồ thị và đường mức | hàm $f: D \subset \mathbb R^n \to \mathbb R$, miền xác định, tập giá trị, đồ thị (mặt trong R³), đường mức, mặt mức, bản đồ đường mức, đọc độ dốc qua mật độ đường mức | bài trước | `MatCong`: mặt $z = f(x,y)$ xoay được, bản đồ đường mức đồng bộ; kéo mức $c$ để thấy lát cắt ngang trên mặt và đường mức tương ứng |
| `gioi-han-lien-tuc-nhieu-bien` Giới hạn và liên tục | giới hạn bội theo ε–δ, giới hạn theo dãy, quy tắc kẹp, toạ độ cực, giới hạn theo đường (y = kx, y = kx²) để chứng minh không tồn tại, giới hạn lặp và quan hệ với giới hạn bội, liên tục, liên tục theo từng biến không kéo theo liên tục, định lý Weierstrass trên tập compact | bài trước, gt1 liên tục | `GioiHanTheoDuong`: chọn hàm và họ đường tiến về gốc, chỉnh tham số đường; đồ thị giá trị $f$ dọc đường theo $t \to 0$ và đường đi trên bản đồ đường mức |

## Chương 2. Phép tính vi phân hàm nhiều biến (độ khó 2)

| Bài (id) | Khái niệm | Phụ thuộc | Minh hoạ tương tác |
|---|---|---|---|
| `dao-ham-rieng` Đạo hàm riêng | định nghĩa bằng giới hạn, cách tính (coi biến kia là hằng), ý nghĩa hình học (hệ số góc lát cắt), đạo hàm riêng tại điểm đặc biệt phải dùng định nghĩa, tồn tại đạo hàm riêng không kéo theo liên tục, đạo hàm riêng số (sai phân trung tâm) | ch.1, gt1 quy tắc đạo hàm | `LatCatDaoHamRieng`: mặt phẳng $y = y_0$ (hoặc $x = x_0$) cắt mặt, đường cong lát cắt và tiếp tuyến; so với sai phân số |
| `vi-phan-gradient` Khả vi, vi phân toàn phần và mặt phẳng tiếp xúc | khả vi (phần dư $o(\lVert h\rVert)$), vi phân $df$ là ánh xạ tuyến tính, điều kiện cần (liên tục, có đạo hàm riêng), điều kiện đủ (đạo hàm riêng liên tục), mặt phẳng tiếp xúc, xấp xỉ tuyến tính, sai số; hàm vectơ và ma trận Jacobi | ĐSTT biến đổi tuyến tính 2D | `MatPhangTiepXuc`: phóng to quanh điểm, mặt cong và mặt phẳng tiếp xúc; tỉ số sai số/khoảng cách → 0 khi khả vi, không → 0 với ví dụ $xy/\sqrt{x^2+y^2}$ |
| `dao-ham-theo-huong` Đạo hàm theo hướng và vectơ gradient | đạo hàm theo hướng, công thức $\nabla f \cdot u$ (khi khả vi), hướng tăng nhanh nhất, gradient vuông góc đường mức/mặt mức, pháp tuyến mặt mức, mặt phẳng tiếp xúc của mặt $F(x,y,z)=0$ | ĐSTT tích vô hướng | `GradientDuongMuc`: kéo điểm trên bản đồ đường mức, xoay vectơ hướng $u$; hiển thị $D_u f$, gradient vuông góc đường mức |
| `dao-ham-ham-hop` Đạo hàm của hàm hợp | quy tắc dây chuyền (sơ đồ cây), dạng ma trận Jacobi, hàm thuần nhất và đồng nhất thức Euler, đổi biến trong biểu thức đạo hàm | ĐSTT ma trận | `DayChuyen`: điểm chạy trên đường cong vẽ trên bản đồ đường mức; so $dz/dt$ tính bằng sai phân với $f_x x' + f_y y'$ và tách hai đóng góp |
| `ham-an` Hàm ẩn và đạo hàm của hàm ẩn | định lý hàm ẩn (đủ điều kiện), công thức $z_x = -F_x/F_z$, hệ hàm ẩn và Jacobian, mặt phẳng tiếp xúc của đồ thị hàm ẩn | hàm hợp, theo hướng, định thức | `HamAn`: kéo điểm trên đường $F(x,y)=0$, tiếp tuyến hệ số góc $-F_x/F_y$, cảnh báo nơi $F_y = 0$ |
| `dao-ham-cap-cao-taylor` Đạo hàm riêng cấp cao và công thức Taylor | đạo hàm cấp hai, định lý Schwarz (Clairaut), ma trận Hesse, vi phân cấp cao, công thức Taylor bậc 1, bậc 2 với phần dư | hàm hợp, gt1 Taylor | `XapXiTaylor`: chồng mặt xấp xỉ bậc 1, bậc 2 lên mặt gốc quanh điểm kéo được |
| `cuc-tri-nhieu-bien` Cực trị tự do | điểm dừng, điều kiện cần, điều kiện đủ qua Hesse (Sylvester, $AC - B^2$), điểm yên ngựa, trường hợp suy biến (xét trực tiếp) | Taylor, định thức | `PhanLoaiDiemDung`: đổi hệ số dạng toàn phương, mặt chuyển giữa cực tiểu, cực đại, yên ngựa; đường mức elip/hypebol |

## Chương 3. Tối ưu (độ khó 2)

| Bài (id) | Khái niệm | Phụ thuộc | Minh hoạ tương tác |
|---|---|---|---|
| `gradient-descent` Nhập môn hướng giảm gradient | bước lặp $x_{k+1} = x_k - \eta \nabla f(x_k)$, tốc độ học, hội tụ/phân kỳ trên hàm bậc hai, số điều kiện và hiện tượng zig-zag, liên hệ hàm mất mát trong học máy | theo hướng, cực trị | `HuongGiamGradient`: quỹ đạo trên bản đồ đường mức, chỉnh tốc độ học, điểm xuất phát, hàm (bát tròn, bát dẹt, thung lũng cong kiểu Rosenbrock, hai hố), đường mất mát theo số bước |
| `cuc-tri-co-dieu-kien` Cực trị có điều kiện và nhân tử Lagrange | bài toán với ràng buộc, khử biến, hàm Lagrange, điều kiện $\nabla f = \lambda \nabla g$, điều kiện đủ qua vi phân cấp hai trên ràng buộc (Hesse viền), Cobb–Douglas | cực trị, hàm ẩn | `RangBuocTiepXuc`: điểm chạy trên đường ràng buộc, đường mức của $f$ đi qua điểm, đồ thị $f$ dọc ràng buộc và mặt 3D; tiếp xúc ⇔ hai gradient song song |
| `gtln-gtnn` Giá trị lớn nhất và nhỏ nhất trên miền đóng và bị chặn | định lý Weierstrass, quy trình: điểm dừng bên trong + cực trị trên biên + đỉnh | Lagrange, gt1 liên tục trên đoạn | `GtlnTrenMien`: ba bước (điểm dừng bên trong, cạnh và đỉnh, so sánh) trên bản đồ đường mức, điểm dò kéo được, mặt 3D chỉ trên miền |

## Chương 4. Tích phân bội (độ khó 2)

| Bài (id) | Khái niệm | Phụ thuộc | Minh hoạ tương tác |
|---|---|---|---|
| `tich-phan-kep` Tích phân kép và định lý Fubini | tổng Riemann hai chiều, hàm khả tích, tính chất, miền loại 1/loại 2, Fubini, đổi thứ tự lấy tích phân | gt1 định lý cơ bản | `TongRiemann2D`: các cột hộp dưới mặt, tăng độ mịn lưới, so tổng với giá trị đúng; `ThuTuTichPhan`: quét lát dọc/ngang để đọc cận, đồ thị diện tích lát $A(t)$ |
| `doi-bien-tich-phan-boi` Đổi biến trong tích phân kép và toạ độ cực | phép đổi biến, Jacobian, $dx\,dy = \lvert J\rvert\,du\,dv$, toạ độ cực, đổi biến kiểu $u = y/x$, $v = x/y^2$ | tích phân kép, hàm hợp, định thức | `BienDangLuoi`: lưới chữ nhật $(u,v)$ biến dạng qua phép đổi biến, diện tích ô ≈ $\lvert J\rvert \Delta u \Delta v$; `ChuanHoaGauss`: kẹp hình vuông giữa hai hình tròn để tính $\int e^{-x^2}dx = \sqrt\pi$ |
| `tich-phan-boi-ba` Tích phân bội ba, toạ độ trụ và toạ độ cầu | tích phân bội ba, Fubini, toạ độ trụ (Jacobian $r$), toạ độ cầu (Jacobian $\rho^2\sin\theta$) | đổi biến | `LatCatVatThe`: cắt vật thể giữa hai mặt theo lát ngang $z$ hoặc ống trụ $r$, cộng dồn khối lượng |
| `ung-dung-tich-phan-boi` Ứng dụng | diện tích, thể tích, khối lượng, trọng tâm, mômen quán tính, giá trị trung bình (mật độ dân số trung bình) | bội ba, gt1 ứng dụng tích phân | dùng lại `TongRiemann2D` (`che_do="khoi-luong"`): khối lượng và trọng tâm bản phẳng |

## Chương 5. Trường vectơ, tích phân đường và tích phân mặt (độ khó 3)

| Bài (id) | Khái niệm | Phụ thuộc | Minh hoạ tương tác |
|---|---|---|---|
| `truong-vecto` Trường vectơ, divergence và rot | trường vectơ, trường gradient (thế vị), div, rot, ý nghĩa vật lý | theo hướng | `TruongVecto`: lưới mũi tên, kéo điểm thả hạt (quỹ đạo Runge–Kutta), thả 25 hạt, tô màu theo div hoặc rot |
| `tich-phan-duong` Tích phân đường loại một và loại hai | độ dài cung, tích phân đường loại một (khối lượng dây), loại hai (công), tham số hoá, hướng | trường vectơ, tích phân kép | `CongDocDuong`: hạt chạy dọc đường cong, cộng dồn $F \cdot dr$, đồ thị công tích luỹ; so hai đường cùng đầu mút |
| `dinh-ly-green` Công thức Green và tích phân không phụ thuộc đường đi | công thức Green (đủ điều kiện), diện tích bằng tích phân đường, điều kiện $P_y = Q_x$ trên miền đơn liên, hàm thế | tích phân đường, đổi biến | `GreenLuuSo`: miền tròn/chữ nhật/elip kéo được, so hai vế dạng lưu số và dạng thông lượng bằng số, cảnh báo khi miền chứa điểm kỳ dị (kể cả khi một dạng tình cờ khớp) |
| `tich-phan-mat` Tích phân mặt loại một và loại hai | diện tích mặt, tích phân mặt loại một, hướng của mặt, thông lượng | tích phân đường, bội ba | `ThongLuongMat` (che_do dia): xoay đĩa trong trường 3D, thông lượng thay đổi theo pháp tuyến |
| `dinh-ly-gauss-stokes` Công thức Gauss–Ostrogradski và công thức Stokes | Gauss–Ostrogradski, Stokes, quan hệ với Green | mặt, Green | `ThongLuongMat` (che_do gauss: mặt cầu/hộp, so thông lượng với ∭ div; che_do stokes: lưu số dọc biên đĩa so với thông lượng của rot) |

## Câu thi gắn với bài (Thực chiến)

Theo quyết định của chủ dự án, câu lấy từ đề thi chỉ mang mác Thực chiến, không ghi thông tin đề. Các dạng câu và bài tương ứng:

| Dạng câu | Bài |
|---|---|
| xét tính khả vi tại (0, 0) | `vi-phan-gradient` |
| tính đạo hàm riêng; chứng minh đẳng thức đạo hàm riêng (hàm thuần nhất) | `dao-ham-rieng` |
| đẳng thức đạo hàm riêng với hàm hợp $x f(y/x)$ | `dao-ham-ham-hop` |
| chứng minh tồn tại hàm ẩn ba biến, tính $z_x, z_y$, mặt phẳng tiếp xúc | `ham-an` |
| cực trị tự do (có điểm dừng suy biến) | `cuc-tri-nhieu-bien` |
| cực trị có điều kiện của hàm Cobb–Douglas | `cuc-tri-co-dieu-kien` |
| giá trị lớn nhất, nhỏ nhất trên quả cầu | `gtln-gtnn` |
| diện tích, tích phân kép qua đổi biến $u = y/x$ hoặc $u = xy$, $v = x/y^2$ | `doi-bien-tich-phan-boi` |
| mật độ dân số trong toạ độ cực, mật độ trung bình | `ung-dung-tich-phan-boi` |
| khối lượng vật thể giữa hai mặt (toạ độ trụ) | `tich-phan-boi-ba` |
| tích phân đường trên đường tròn | `dinh-ly-green` |

## Kế hoạch pull request

Mỗi chương một pull request: chương 1 kèm đề cương và thành phần 3D dùng chung của môn; chương 2 kèm các câu Thực chiến; các chương sau lần lượt.
