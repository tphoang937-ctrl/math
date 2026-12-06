# Đề cương môn Cấu trúc rời rạc

Đề cương này là bản kế hoạch nội dung của môn, nằm cạnh các bài học trong
`src/content/bai/cau-truc-roi-rac/`. Lộ trình chính thức (id, độ khó, tiên quyết) ở
`src/content/mon/cau-truc-roi-rac.yaml`; danh mục nguồn ở `src/content/nguon/cau-truc-roi-rac.yaml`.

## Căn cứ

- **Mục lục giáo trình**: bộ bài giảng học phần Cấu trúc rời rạc (mã 858004, 3 tín chỉ) trong Drive
  của chủ dự án, gồm 5 chương: (1) Logic mệnh đề; (2) Các phép chứng minh trong toán học;
  (3) Tập hợp – quan hệ – ánh xạ, kèm phần 3C về quy tắc đếm; (4) Đại số Boole; (5) Lý thuyết đồ thị.
- **Đề thi thật** (giữa kỳ, cuối kỳ, các năm 2020–2027, cả lớp chất lượng cao) trong thư mục
  "04 - Đề thi và đề cương". Các đề cho thấy phần thi thường gặp vượt ra ngoài slide: hệ thức truy hồi,
  tổ hợp lặp và phương trình nghiệm nguyên, nguyên lý Dirichlet, biểu đồ Hasse, sup/inf,
  dạng tuyển chính tắc và bìa Karnaugh, chu trình Euler/Hamilton, thuật toán Dijkstra.
  Vì vậy đề cương bổ sung các phần đó theo thứ tự quen thuộc của giáo trình Toán rời rạc tiếng Việt.
- Thuật ngữ theo giáo trình đại học Việt Nam: mệnh đề kéo theo (suy dẫn), tương đương logic, hằng đúng,
  vị từ, lượng từ, đơn ánh/toàn ánh/song ánh, quan hệ tương đương/thứ tự, phần tử tối đại/tối tiểu,
  chỉnh hợp, tổ hợp lặp, nguyên lý bù trừ, nguyên lý Dirichlet, hệ thức truy hồi, phương trình đặc trưng,
  dạng tuyển chính tắc, bìa Karnaugh, đỉnh treo, đỉnh cô lập, chu trình Euler, chu trình Hamilton,
  cây khung nhỏ nhất, sắc số.

## Thứ tự và độ khó

Chương xếp theo độ khó không giảm (1 = cơ bản, 2 = trung bình, 3 = nâng cao), bài trong chương cũng vậy.
Thứ tự chương bám theo giáo trình: logic → tập hợp, ánh xạ → đếm → quan hệ → truy hồi → Boole → đồ thị.
Phần quan hệ đứng sau phần đếm vì thang độ khó của khung yêu cầu chương sau không dễ hơn chương trước
(phép đếm ở mức cơ bản, quan hệ thứ tự và biểu đồ Hasse ở mức trung bình).

Môn "Cơ sở toán học" của khung cũng có bài về logic, tập hợp, quan hệ. Môn này dạy lại các chủ đề đó
theo góc nhìn rời rạc (bảng chân trị, ma trận quan hệ, biểu đồ Hasse, đếm trên tập hữu hạn)
và bám đề thi của học phần, nên không lấy các bài đó làm tiên quyết.

## Chương 1. Logic mệnh đề, vị từ và chứng minh (`logic`, độ khó 1)

| Bài (id) | Độ khó | Khái niệm chính | Tiên quyết | Minh hoạ tương tác |
|---|---|---|---|---|
| Mệnh đề, phép toán logic và bảng chân trị (`menh-de`) | 1 | mệnh đề, chân trị, phủ định, hội, tuyển, tuyển loại trừ, kéo theo, tương đương, độ ưu tiên phép toán | — | `BangChanTri`: gõ biểu thức, bảng chân trị tự sinh, tô dòng đúng/sai |
| Tương đương logic và các luật logic (`tuong-duong-logic`) | 1 | hằng đúng, hằng sai, tương đương logic, luật De Morgan, phân phối, hấp thụ, phản đảo | `menh-de` | `BangChanTri` chế độ so sánh hai biểu thức: tô các dòng khác nhau |
| Vị từ và lượng từ (`vi-tu-luong-tu`) | 1 | vị từ, miền xác định, ∀, ∃, thứ tự lượng từ, phủ định mệnh đề có lượng từ | `menh-de` | `LuongTuLuoi`: bật/tắt P(x, y) trên lưới, xem ∀x∃y khác ∃y∀x |
| Quy tắc suy luận (`quy-tac-suy-luan`) | 2 | suy luận hợp lệ, modus ponens, modus tollens, tam đoạn luận, tam đoạn luận tuyển, phản ví dụ | `tuong-duong-logic` | `KiemTraSuyLuan`: nhập tiền đề và kết luận, tìm dòng phản ví dụ |
| Các phương pháp chứng minh (`phuong-phap-chung-minh`) | 2 | chứng minh trực tiếp, phản chứng, phản đảo, chia trường hợp, tồn tại, phản ví dụ; thuận, đảo, phản, phản đảo | `quy-tac-suy-luan`, `vi-tu-luong-tu` | `MenhDeKeoTheo`: tô miền đúng của p(n), q(n) trên 1..N, tìm phản ví dụ cho mệnh đề và mệnh đề đảo |
| Quy nạp toán học (`quy-nap`) | 2 | nguyên lý quy nạp, bước cơ sở, giả thiết quy nạp, quy nạp mạnh, bắt đầu từ n₀ | `phuong-phap-chung-minh` | `QuyNapDomino`: chuỗi domino P(1)…P(n), kiểm tra công thức từng n và bước k → k+1 |

## Chương 2. Tập hợp và ánh xạ (`tap-hop-anh-xa`, độ khó 1)

| Bài | Độ khó | Khái niệm | Tiên quyết | Minh hoạ |
|---|---|---|---|---|
| Tập hợp và các phép toán tập hợp (`tap-hop`) | 1 | tập con, tập rỗng, tập lũy thừa, hợp, giao, hiệu, phần bù, hiệu đối xứng, tích Descartes, họ tập hợp | `logic/menh-de` | `VennTuongTac`: gõ biểu thức tập hợp, tô miền; so sánh hai biểu thức |
| Ánh xạ, ảnh và nghịch ảnh (`anh-xa`) | 1 | ánh xạ, tập nguồn/đích, ảnh, nghịch ảnh, đồ thị ánh xạ, ánh xạ bằng nhau | `tap-hop` | `AnhXaMuiTen`: nối mũi tên giữa hai tập, kiểm tra có là ánh xạ, xem f(S), f⁻¹(T) |
| Đơn ánh, toàn ánh, song ánh; ánh xạ hợp, ánh xạ ngược (`don-toan-song-anh`) | 2 | đơn ánh, toàn ánh, song ánh, ánh xạ hợp, ánh xạ ngược, đếm số ánh xạ giữa tập hữu hạn | `anh-xa` | `DemAnhXa`: liệt kê mọi ánh xạ giữa hai tập nhỏ, lọc đơn/toàn/song ánh, so số đếm với công thức; `SoDoAnhXa` (Cơ sở toán) chế độ hợp |

## Chương 3. Bài toán đếm (`dem`, độ khó 1)

| Bài | Độ khó | Khái niệm | Tiên quyết | Minh hoạ |
|---|---|---|---|---|
| Quy tắc cộng và quy tắc nhân (`nguyen-ly-dem`) | 1 | quy tắc cộng, quy tắc nhân, đếm phần bù, cây lựa chọn | `tap-hop-anh-xa/tap-hop` | `CayDem`: cây lựa chọn nhiều giai đoạn, đếm lá |
| Hoán vị, chỉnh hợp và tổ hợp (`hoan-vi-to-hop`) | 1 | hoán vị, chỉnh hợp, tổ hợp, C(n,k), tam giác Pascal, nhị thức Newton | `nguyen-ly-dem` | `LietKeCachChon`: liệt kê mọi cách chọn k từ n theo có/không thứ tự |
| Hoán vị lặp, tổ hợp lặp và phương trình nghiệm nguyên (`to-hop-lap`) | 2 | chỉnh hợp lặp, hoán vị lặp, tổ hợp lặp, phương pháp "sao và vạch", ràng buộc cận dưới | `hoan-vi-to-hop` | `SaoVaVach`: mỗi nghiệm là một dãy sao/vạch, đổi biến cho cận dưới |
| Nguyên lý Dirichlet (`nguyen-ly-chuong-bo-cau`) | 2 | nguyên lý Dirichlet, dạng tổng quát ⌈N/k⌉, chọn "chuồng" | `nguyen-ly-dem` | `ChuongBoCau`: thả N vật vào k hộp, luôn có hộp chứa ≥ ⌈N/k⌉ |
| Nguyên lý bù trừ (`bao-ham-loai-tru`) | 2 | nguyên lý bù trừ 2, 3, n tập; đếm nghiệm có cận trên; đếm toàn ánh; mất thứ tự | `hoan-vi-to-hop`, `to-hop-lap` | `VennDem`: nhập số phần tử từng miền, xem từng số hạng của công thức |

## Chương 4. Quan hệ (`quan-he`, độ khó 2)

| Bài | Độ khó | Khái niệm | Tiên quyết | Minh hoạ |
|---|---|---|---|---|
| Quan hệ hai ngôi và các tính chất (`quan-he-hai-ngoi`) | 1 | quan hệ, ma trận, đồ thị của quan hệ, phản xạ, đối xứng, phản xứng, bắc cầu, quan hệ ngược, hợp thành | `tap-hop-anh-xa/tap-hop` | `MaTranQuanHe` (co-so-toan): bật/tắt từng cặp, xem tính chất; `BaoDongQuanHe`: ngược, hợp thành, bao đóng phản xạ/đối xứng/bắc cầu (Warshall từng bước) |
| Quan hệ tương đương và phân hoạch (`quan-he-tuong-duong`) | 2 | quan hệ tương đương, lớp tương đương, tập thương, phân hoạch, đồng dư mod m | `quan-he-hai-ngoi` | `PhanHoach` (co-so-toan): lớp đồng dư mod m; `BaoDongQuanHe` chế độ tương đương: bao đóng tương đương và các lớp |
| Quan hệ thứ tự và biểu đồ Hasse (`quan-he-thu-tu`) | 2 | thứ tự bộ phận/toàn phần, biểu đồ Hasse, lớn nhất, nhỏ nhất, tối đại, tối tiểu, cận trên, sup, inf, thứ tự từ điển | `quan-he-hai-ngoi` | `HasseThuTu`: chia hết, thứ tự tích, (≤, \|), từ điển trên số/cặp số; Hasse, lớn nhất, tối đại, sup/inf trong tập nền; `BieuDoHasse` (co-so-toan) cho P({1,2,3}) |

## Chương 5. Hệ thức truy hồi (`truy-hoi`, độ khó 2)

| Bài | Độ khó | Khái niệm | Tiên quyết | Minh hoạ |
|---|---|---|---|---|
| Hệ thức truy hồi tuyến tính (`he-thuc-truy-hoi`) | 2 | lập hệ thức truy hồi, điều kiện đầu, hệ thức tuyến tính thuần nhất hệ số hằng, phương trình đặc trưng, nghiệm kép | `logic/quy-nap`, `dem/hoan-vi-to-hop` | `DayTruyHoi`: nhập hệ số và điều kiện đầu (có mẫu nghiệm vô tỉ, kép, phức), so dãy tính lặp với công thức nghiệm |
| Hàm sinh (`ham-sinh`) | 3 | hàm sinh thường, nhân đa thức để đếm, giải hệ thức bằng hàm sinh | `he-thuc-truy-hoi`, `dem/to-hop-lap` | `NhanDaThuc`: ràng buộc từng biến (cận dưới, cận trên, bước), hệ số của tích = số nghiệm, liệt kê nghiệm |

## Chương 6. Đại số Boole (`dai-so-bool`, độ khó 2)

| Bài | Độ khó | Khái niệm | Tiên quyết | Minh hoạ |
|---|---|---|---|---|
| Đại số Boole và hàm Boole (`dai-so-bool`) | 2 | tiên đề đại số Boole, đối ngẫu, hàm Boole, từ tối tiểu, dạng tuyển chính tắc, dạng hội chính tắc | `logic/tuong-duong-logic`, `tap-hop-anh-xa/tap-hop` | `BangChanTri` ký hiệu Boole, sinh dạng tuyển/hội chính tắc |
| Cổng logic và mạch tổ hợp (`mach-logic`) | 2 | cổng NOT, AND, OR, XOR, NAND, NOR; mạch từ biểu thức; đọc biểu thức từ mạch | `dai-so-bool` | `MachLogic`: biểu thức → mạch, bật/tắt đầu vào, dây sáng theo giá trị |
| Tối thiểu hoá hàm Boole bằng bìa Karnaugh (`toi-thieu-hoa`) | 2 | bìa Karnaugh 2–4 biến, mã Gray, tế bào lớn, nguyên nhân nguyên tố cốt yếu, phủ tối thiểu, giá trị tuỳ định | `dai-so-bool` | `BiaKarnaugh`: bấm ô để đặt 0/1/x, xem các nhóm khoanh và biểu thức tối tiểu |

## Chương 7. Lý thuyết đồ thị (`do-thi`, độ khó 2)

| Bài | Độ khó | Khái niệm | Tiên quyết | Minh hoạ |
|---|---|---|---|---|
| Đồ thị và các khái niệm cơ bản (`khai-niem-do-thi`) | 1 | đồ thị vô hướng/có hướng, đơn/đa đồ thị, bậc, định lý bắt tay, ma trận kề, ma trận liên thuộc, đồ thị đầy đủ, hai phía, đẳng cấu | `quan-he/quan-he-hai-ngoi` | `DoThiTuongTac`: kéo thả đỉnh, thêm/xoá cạnh, xem bậc và ma trận kề |
| Đường đi, liên thông và duyệt đồ thị (`lien-thong-duyet`) | 2 | đường đi, chu trình, liên thông, thành phần liên thông, cầu, liên thông mạnh/yếu, BFS, DFS | `khai-niem-do-thi` | `DoThiTuongTac` chạy BFS/DFS từng bước (hàng đợi/ngăn xếp) |
| Chu trình Euler và Hamilton (`duong-di-chu-trinh`) | 2 | đường đi/chu trình Euler, điều kiện bậc chẵn, thuật toán Fleury/Hierholzer, chu trình Hamilton, định lý Dirac, Ore | `lien-thong-duyet` | `DoThiTuongTac` chạy tìm chu trình Euler từng bước, kiểm tra Hamilton |
| Đường đi ngắn nhất (`duong-di-ngan-nhat`) | 2 | đồ thị có trọng số, thuật toán Dijkstra, bảng nhãn, truy vết | `lien-thong-duyet` | `DoThiTuongTac` chạy Dijkstra từng bước, bảng nhãn |
| Cây và cây khung nhỏ nhất (`cay`) | 2 | cây, các tính chất tương đương, cây có gốc, cây khung, Prim, Kruskal | `lien-thong-duyet` | `DoThiTuongTac` chạy Prim/Kruskal từng bước |
| Đồ thị phẳng và tô màu đồ thị (`to-mau-do-thi`) | 3 | đồ thị phẳng, công thức Euler v − e + f = 2, K₅ và K₃,₃, tô màu đỉnh, sắc số, thuật toán tham lam | `cay` | `DoThiTuongTac` tô màu tham lam theo thứ tự đỉnh, so sánh với sắc số |

## Phụ thuộc giữa các khái niệm (tóm tắt)

- Bảng chân trị → tương đương logic → quy tắc suy luận → phương pháp chứng minh → quy nạp.
- Quy nạp → hệ thức truy hồi (chứng minh công thức nghiệm) → hàm sinh.
- Phép toán logic ↔ phép toán tập hợp ↔ phép toán Boole (cùng cấu trúc đại số Boole).
- Tích Descartes → quan hệ → quan hệ tương đương (phân hoạch), quan hệ thứ tự (Hasse) → đồ thị.
- Quy tắc nhân → hoán vị, chỉnh hợp, tổ hợp → tổ hợp lặp → nguyên lý bù trừ → đếm toàn ánh.
- Ma trận quan hệ → ma trận kề của đồ thị; quan hệ liên thông là quan hệ tương đương.

## Thực chiến

Mỗi câu (hoặc ý) của đề thi được tách thành một file trong `src/content/cau-thi/cau-truc-roi-rac/<đề>/`,
gắn với bài nó kiểm tra, có mức độ và lời giải tự soạn (đánh dấu `loai_loi_giai: tu-soan`).
Danh sách đề ở `src/content/de-thi/cau-truc-roi-rac/`. Không đưa file PDF đề thi vào repo.

## Ngoài phạm vi (chưa viết)

- Số học đồng dư: giáo trình của học phần không có chương riêng; chỉ xuất hiện như ví dụ quan hệ
  đồng dư mod m trong bài quan hệ tương đương.
- Sơ đồ PERT (slide chương 5 nhắc tới, để sinh viên tự tìm hiểu).
