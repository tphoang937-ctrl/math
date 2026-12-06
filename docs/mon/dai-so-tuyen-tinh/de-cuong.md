# Đề cương môn Đại số tuyến tính

Tài liệu làm việc của nhánh nội dung ĐSTT: chương, bài, khái niệm, phụ thuộc giữa các khái niệm,
minh hoạ tương tác dự kiến và câu thi gắn với từng bài. Lộ trình máy đọc nằm ở
`src/content/mon/dai-so-tuyen-tinh.yaml`; file này giải thích lý do sắp xếp.

## Nguồn và cách bám giáo trình

- **Bài giảng chính** (id `dai-so-tuyen-tinh-bai-giang`): *Bai-giang-ĐSTT-KHDL-S.pdf*, bài giảng Đại số
  tuyến tính dùng cho ngành Khoa học dữ liệu, mã học phần 858003. Bốn chương:
  1. Ma trận và định thức (1.1 tập hợp; 1.2 ma trận và phép toán; 1.3 biến đổi sơ cấp, bậc thang, hạng;
     1.4 ma trận khả nghịch; 1.5 định thức; 1.6 ứng dụng của định thức).
  2. Hệ phương trình tuyến tính (2.1 khái niệm; 2.2 Cramer, khử Gauss; 2.3 hệ thuần nhất).
  3. Không gian véc-tơ (3.1 định nghĩa, độc lập tuyến tính, cơ sở, số chiều, toạ độ, đổi toạ độ;
     3.2 không gian con, không gian con sinh bởi hệ, không gian nghiệm).
  4. Ánh xạ tuyến tính (4.1 định nghĩa; 4.2 hạt nhân và ảnh; 4.3 ma trận của ánh xạ;
     4.5 giá trị riêng, véc-tơ riêng; 4.6 chéo hoá).
- **Đề thi** (thư mục `04_DeThi` của môn): giữa kỳ 2023-2024, cuối kỳ 2023-2024, giữa kỳ 2024-2025,
  cuối kỳ 2024-2025, giữa kỳ 2026-2027. Mỗi câu (và từng ý a, b, c) được tách thành một câu thi riêng,
  gắn vào bài mà nó kiểm tra; mọi lời giải là **tự soạn**.
- **Chương 6 mở rộng** (tích vô hướng, Gram–Schmidt, bình phương tối thiểu, dạng toàn phương, SVD) không có
  trong bài giảng; README môn trên Drive ghi "SVD" trong nội dung tóm tắt nên vẫn đưa vào, nguồn là sách
  Strang (chưa có trong Drive, đánh dấu `chua-xac-minh`).

### Khác biệt so với thứ tự bài giảng (cần chủ dự án xác nhận)

1. Phép khử Gauss cho hệ phương trình được dạy ngay ở chương 1, cùng lúc với phép biến đổi sơ cấp và
   ma trận bậc thang (bài giảng tách: 1.3 biến đổi sơ cấp, 2.2.2 khử Gauss). Lý do: đó là cùng một thuật
   toán; học hệ phương trình trước cho động cơ để học bậc thang. Id `ma-tran/he-phuong-trinh-tuyen-tinh`
   cũng đã được môn Giải tích số tham chiếu.
2. Hạng ma trận và định lý Kronecker–Capelli (biện luận hệ theo tham số) thành một bài riêng ở chương 1,
   vì cả ba đề giữa kỳ đều có câu "tính hạng" và "biện luận theo m".
3. Định thức là chương 2 (bài giảng gộp vào chương 1); quy tắc Cramer và cách tính nghịch đảo, hạng bằng
   định thức (bài giảng 1.6, 2.2.1) nằm trong bài "Tính chất định thức".
4. Ký hiệu: bài giảng và đề thi viết ma trận chuyển vị là $A^*$; bài học dùng $A^T$ và nhắc ký hiệu $A^*$
   ở định nghĩa. Bài học viết "vectơ" (theo khung), bài giảng viết "véc-tơ".

## Quy ước cho mọi bài

Thứ tự mục do khung kiểm tra: Trực giác → Minh hoạ tương tác → Định nghĩa → Ví dụ → Bài tập → Thực chiến
→ Sai lầm thường gặp; nguồn hiện từ frontmatter. Mỗi bài: ít nhất 3 ví dụ có lời giải, ít nhất 8 bài tập
xếp từ Nhận biết tới Vận dụng cao, lời giải từng bước ẩn trong `<LoiGiai>`. Mọi phép tính trong ví dụ, bài
tập và câu thi được kiểm lại bằng máy (SymPy, và thư viện phân số của môn có test).

## Sơ đồ phụ thuộc khái niệm

```
ma trận, phép toán ──► hệ PT, khử Gauss ──► hạng, Kronecker–Capelli ──► độc lập tuyến tính ─┐
        │                    │                                                                │
        │                    └──► ma trận nghịch đảo ──► tính chất định thức, Cramer ──► cơ sở, số chiều, toạ độ
        └──► định thức ──────────────────────────────────┘                                   │
                                                                                  cơ sở của không gian con
biến đổi tuyến tính 2D (bài mẫu của khung) ──► ánh xạ tuyến tính ──► hạt nhân, ảnh ──► ma trận của ánh xạ, đổi cơ sở
                                                                                              │
trị riêng, vectơ riêng ──► chéo hoá ◄─────────────────────────────────────────────────────────┘
tích vô hướng ──► Gram–Schmidt, hình chiếu ──► bình phương tối thiểu ──┐
chéo hoá ──────────────────────────────────► dạng toàn phương ─────────┴──► SVD, PCA
```

## Chương 1. Ma trận và hệ phương trình tuyến tính (độ khó 1)

| Bài | Khái niệm | Minh hoạ tương tác | Bài giảng | Câu thi |
|---|---|---|---|---|
| `ma-tran-va-phep-toan` (1) | ma trận, cỡ, các dạng đặc biệt; cộng, nhân số, nhân ma trận, chuyển vị, luỹ thừa; tính chất, không giao hoán | **NhanMaTran**: bấm một ô của $AB$ để thấy hàng của $A$, cột của $B$ và tổng các tích được cộng dồn | 1.2 | GK23-24 c1, GK24-25 c1, GK26-27 c1, CK23-24 c1a, CK24-25 c1a |
| `he-phuong-trinh-tuyen-tinh` (1) | hệ PT, ma trận hệ số, ma trận bổ sung, ba phép biến đổi sơ cấp hàng, bậc thang, bậc thang rút gọn, khử Gauss, Gauss–Jordan, ẩn cơ sở và ẩn tự do, nghiệm tổng quát | **KhuGauss**: khử Gauss chạy từng bước với phân số chính xác; với hệ 2 ẩn, vẽ các đường thẳng của từng phương trình để thấy giao điểm không đổi qua mỗi phép biến đổi | 1.3.1–1.3.2, 2.1, 2.2.2 | GK23-24 c3a, GK24-25 c3a, GK26-27 c3a, CK23-24 c2a, CK24-25 c2a |
| `hang-ma-tran` (2) | hạng qua bậc thang, định lý Kronecker–Capelli, biện luận hệ theo tham số, hệ thuần nhất và nghiệm không tầm thường | **BienLuanThamSo**: kéo tham số m, ma trận bổ sung được khử lại ngay, so sánh hạng $A$ và hạng $\bar A$; hệ 2 ẩn thì thấy hai đường cắt nhau / song song / trùng nhau | 1.3.3, 2.1.2, 2.3 | GK23-24 c2, c3b; GK24-25 c2, c3b; GK26-27 c2, c3b; CK23-24 c2b; CK24-25 c2b |
| `ma-tran-nghich-dao` (2) | ma trận khả nghịch, tính duy nhất, tính chất, ma trận sơ cấp, thuật toán Gauss–Jordan trên $[A\mid I]$, giải $AX=B$, $XA=B$ | **KhuGauss** ở chế độ $[A\mid I]$, và **NghichDaoHoanTac**: áp $A$ rồi $A^{-1}$ lên một hình để thấy phép biến đổi được hoàn tác (ma trận suy biến thì không) | 1.4 | CK23-24 c1b, CK24-25 c1b |

## Chương 2. Định thức (độ khó 1)

| Bài | Khái niệm | Minh hoạ tương tác | Bài giảng | Câu thi |
|---|---|---|---|---|
| `dinh-thuc` (1) | định thức cấp 2, 3 (Sarrus), phần bù đại số, khai triển Laplace theo hàng/cột, định nghĩa quy nạp; ý nghĩa diện tích/thể tích có hướng | **DinhThucDienTich**: kéo hai vectơ cột, hình bình hành đổi màu theo dấu; nút "cộng bội cột", "nhân cột với k", "đổi chỗ hai cột" để thấy định thức không đổi / nhân k / đổi dấu | 1.5 | – |
| `tinh-chat-dinh-thuc` (2) | các tính chất, tính định thức bằng biến đổi sơ cấp, $\det(AB)$, $\det A^T$, tiêu chuẩn khả nghịch, ma trận phụ hợp, quy tắc Cramer, định thức con và hạng | **CramerHinhHoc**: $b = x a_1 + y a_2$; hình bình hành $(b, a_2)$ có diện tích đúng bằng $x$ lần hình $(a_1, a_2)$, trượt $b$ dọc $a_2$ không đổi diện tích | 1.5.1, 1.6, 2.2.1 | CK24-25 c3a (một phần) |

## Chương 3. Không gian vectơ (độ khó 2)

| Bài | Khái niệm | Minh hoạ tương tác | Bài giảng | Câu thi |
|---|---|---|---|---|
| `khong-gian-vecto` (2) | 8 tiên đề, ví dụ ($\mathbb R^n$, ma trận, đa thức, hàm), không gian con, tiêu chuẩn kiểm tra, không gian nghiệm của hệ thuần nhất | **KiemTraKhongGianCon**: chọn một tập trong mặt phẳng (đường qua gốc, đường không qua gốc, góc phần tư, hợp hai đường), kéo $u, v$ trong tập để xem $u+v$ và $ku$ có ở lại trong tập | 3.1.1, 3.2.1, 3.2.3 | – |
| `doc-lap-tuyen-tinh` (2) | tổ hợp tuyến tính, không gian sinh bởi hệ, hệ sinh, độc lập/phụ thuộc tuyến tính, kiểm tra bằng hạng và định thức | **ToHopTuyenTinh**: hai thanh trượt $a, b$ tạo $au+bv$, cố gắng chạm điểm đích; khi $u, v$ cùng phương thì chỉ chạm được một đường | 3.1.2, 3.2.2 | – |
| `co-so-so-chieu` (2) | cơ sở, số chiều, định lý về số phần tử của cơ sở, bổ sung thành cơ sở, toạ độ, ma trận chuyển cơ sở, công thức đổi toạ độ | **ToaDoTheoCoSo**: lưới xiên theo cơ sở $\{b_1, b_2\}$ (kéo được), một điểm hiển thị đồng thời toạ độ chính tắc và toạ độ theo cơ sở mới | 3.1.3–3.1.5 | CK24-25 c3a, c3b |
| `co-so-khong-gian-con` (2) | cơ sở và số chiều của $\operatorname{span}$ một hệ (qua hạng, hàng khác 0 của bậc thang), cơ sở không gian nghiệm, tổng và giao (nhẹ) | **KhuGauss** với các vectơ xếp thành hàng: hàng khác 0 còn lại là một cơ sở; đếm ẩn tự do cho số chiều không gian nghiệm | 3.2.2–3.2.3 | CK23-24 c3 |

## Chương 4. Ánh xạ tuyến tính (độ khó 2)

| Bài | Khái niệm | Minh hoạ tương tác | Bài giảng | Câu thi |
|---|---|---|---|---|
| `bien-doi-tuyen-tinh-2d` (1) | **bài mẫu của khung** (không viết trùng) | BienDoiTuyenTinh (của khung) | 4.1 | – |
| `anh-xa-tuyen-tinh` (2) | định nghĩa tổng quát, kiểm tra tính tuyến tính, ánh xạ xác định bởi ảnh của một cơ sở, phép toán trên ánh xạ | **KiemTraTuyenTinh**: chọn ánh xạ (tuyến tính, tịnh tiến, bình phương, ...), kéo $u, v$, so sánh $T(u+v)$ với $T(u)+T(v)$ và $T(ku)$ với $kT(u)$ | 4.1 | CK24-25 c4a |
| `hat-nhan-anh` (2) | hạt nhân, ảnh, hạng của ánh xạ, định lý số chiều, đơn cấu, toàn cấu, đẳng cấu | **HatNhanAnh**: ma trận suy biến ép mặt phẳng xuống một đường; các điểm trên $\operatorname{Ker}$ (tô màu) cùng rơi về gốc, ảnh là đường $\operatorname{Im}$ | 4.2 | CK24-25 c4b |
| `ma-tran-doi-co-so` (3) | ma trận của ánh xạ theo cặp cơ sở, biểu thức toạ độ, ma trận đổi cơ sở, $[f]_{B'} = P^{-1}[f]_B P$, ma trận đồng dạng | **HaiCoSoMotAnhXa**: cùng một phép đối xứng/chiếu nhìn trong lưới chuẩn và lưới theo cơ sở thích hợp; ma trận tương ứng hiện song song | 4.3, 3.1.5 | CK23-24 c4a |

## Chương 5. Trị riêng và chéo hoá (độ khó 3)

| Bài | Khái niệm | Minh hoạ tương tác | Bài giảng | Câu thi |
|---|---|---|---|---|
| `tri-rieng-vecto-rieng` (2) | trị riêng, vectơ riêng, không gian riêng, đa thức đặc trưng, thuật toán, bội đại số và bội hình học | **TimVectoRieng**: quay vectơ đơn vị $v$, theo dõi $Av$; khi $Av$ cùng phương với $v$ minh hoạ báo vectơ riêng và $\lambda$ | 4.5 | CK23-24 c4b, CK24-25 c5a |
| `cheo-hoa` (3) | ma trận chéo hoá được, điều kiện (đủ vectơ riêng độc lập, bội hình học = bội đại số), thuật toán, luỹ thừa $A^k = PD^kP^{-1}$, ứng dụng chuỗi Markov | **LuyThuaMaTran**: lặp $v \mapsto Av$, tách $v$ theo cơ sở riêng để thấy thành phần ứng với trị riêng lớn nhất chiếm ưu thế | 4.6 | CK23-24 c4c, CK24-25 c5b |

## Chương 6. Không gian Euclid, dạng toàn phương và SVD (độ khó 3, mở rộng)

| Bài | Khái niệm | Minh hoạ tương tác | Nguồn | Câu thi |
|---|---|---|---|---|
| `tich-vo-huong` (2) | tích vô hướng chính tắc và tổng quát, chuẩn, góc, bất đẳng thức Cauchy–Schwarz, trực giao, cosine similarity | **TichVoHuong**: kéo $u, v$; xem $u\cdot v$, góc, độ dài hình chiếu có dấu | Strang ch.1, 4 | – |
| `truc-giao-hoa` (3) | hệ trực giao/trực chuẩn, phép chiếu lên đường và không gian con, Gram–Schmidt, ma trận trực giao, phân tích QR (nhẹ) | **GramSchmidt**: từng bước trừ đi hình chiếu, vẽ phần bị trừ và vectơ còn lại | Strang ch.4 | – |
| `binh-phuong-toi-thieu` (3) | hệ vô nghiệm, nghiệm bình phương tối thiểu, phương trình chuẩn $A^TAx = A^Tb$, hồi quy tuyến tính | **HoiQuyBinhPhuong**: kéo các điểm dữ liệu, đường hồi quy và phần dư cập nhật; tự chỉnh đường để so tổng bình phương | Strang ch.4 | – |
| `dang-toan-phuong` (3) | ma trận đối xứng, định lý phổ, chéo hoá trực giao, dạng toàn phương, đưa về dạng chính tắc, xác định dương, tiêu chuẩn Sylvester | **DuongMucDangToanPhuong**: đường mức $x^TAx = 1$ (elip/hypebol) cùng các trục chính là vectơ riêng | Strang ch.6 | – |
| `svd` (3) | SVD, giá trị kỳ dị, hình học (quay–co giãn–quay), xấp xỉ hạng thấp, liên hệ PCA | **SVDHinhHoc**: đường tròn đơn vị qua $V^T$, $\Sigma$, $U$ thành elip; đám điểm dữ liệu với hướng thành phần chính | Strang ch.7 | – |

## Logic tính toán có test (TDD)

Thư mục `src/components/tuong-tac/dai-so-tuyen-tinh/lib/`, test ở `tests/unit/dai-so-tuyen-tinh/`:

- `phan-so.ts`: số hữu tỉ chính xác (cộng, trừ, nhân, chia, rút gọn, định dạng LaTeX).
- `ma-tran.ts`: ma trận phân số; nhân, chuyển vị, định thức (khai triển và khử), hạng, nghịch đảo.
- `khu-gauss.ts`: khử Gauss/Gauss–Jordan từng bước, ghi lại phép biến đổi; phân loại nghiệm.
- `hinh-hoc-2d.ts`: diện tích có hướng, hình chiếu, Gram–Schmidt, trị riêng 2×2, hồi quy, SVD 2×2.

## Trạng thái

Cập nhật ở cuối mỗi chương trong mô tả pull request.
