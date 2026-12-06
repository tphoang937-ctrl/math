# Đề cương môn Cơ sở toán (Tập hợp – Lôgic)

Môn nền tảng: ngôn ngữ của mệnh đề, lượng từ, chứng minh, tập hợp, quan hệ và ánh xạ mà mọi môn
phía sau (Giải tích, Đại số tuyến tính, Xác suất, Cấu trúc rời rạc) dùng mà không nhắc lại.
Đề cương bám theo giáo trình của chủ dự án (*Giáo trình Cơ sở toán 1*, bản scan; mục lục lấy từ
bộ ghi chú ôn tập của chủ dự án) và năm đề thi kết thúc học phần có trong thư mục ôn tập.

Cấu trúc máy đọc được nằm ở `src/content/mon/co-so-toan.yaml` (id bài, độ khó, tiên quyết).
Tệp này là bản mô tả cho người đọc: khái niệm chính, phụ thuộc, minh hoạ tương tác dự kiến và
các dạng câu thi gắn vào từng bài.

Ký hiệu độ khó bài: 1 = cơ bản, 2 = trung bình, 3 = nâng cao.

## Đối chiếu với giáo trình

Giáo trình xếp **Chương 1 Tập hợp – Quan hệ – Ánh xạ** (tr. 6–35) trước **Chương 2 Lôgic**
(tr. 36–62). Trang này đảo lại: học lôgic trước, vì mọi chứng minh bao hàm, tính chất quan hệ,
đơn ánh/toàn ánh đều là lập luận "lấy $x$ tuỳ ý… suy ra…", tức là lượng từ và phép kéo theo.
Người ôn thi theo giáo trình vẫn đi được theo thứ tự cũ: các bài tập hợp chỉ dùng lôgic ở mức
"và, hoặc, không, nếu… thì".

| Giáo trình | Trang | Bài trên trang này |
|---|---|---|
| Ch.1 Bài 1–2: tập hợp, phép toán, tập các tập con, tích Descartes | tr. 6–16 | `tap-hop/tap-hop-va-phep-toan`, `tap-hop/tich-descartes` |
| Ch.1 Bài 2: tập số, khoảng, tập nghiệm bất phương trình | tr. 6–7, 11–12 | `tap-hop/khoang-bat-phuong-trinh` |
| Ch.1 Bài 3: quan hệ hai ngôi, quan hệ tương đương, quan hệ thứ tự | tr. 17–25 | chương `quan-he` (3 bài) |
| Ch.1 Bài 4: ánh xạ | tr. 26–35 | `anh-xa/anh-xa`, `anh-xa/don-toan-song-anh` |
| Ch.2 Bài 1–2: lôgic mệnh đề, công thức, luật, quy tắc suy luận | tr. 36–50 | `logic/menh-de`, `logic/tuong-duong-logic` |
| Ch.2 Bài 3: hàm mệnh đề và lượng từ | tr. 51–57 | `logic/luong-tu` |
| Ch.2 Bài 4: suy luận, chứng minh, quy nạp | tr. 58–62 | `logic/phuong-phap-chung-minh`, `logic/quy-nap` |
| (ngoài giáo trình) lực lượng, tập đếm được | | `anh-xa/luc-luong` |
| (ngoài giáo trình) tiên đề số thực, sup/inf | | `so-thuc/truong-so-thuc` |

Hai bài cuối không có trong giáo trình nhưng các môn khác cần: Giải tích 1 dựa vào
`so-thuc/truong-so-thuc` (tiên đề cận trên đúng), Giải tích thực dựa vào `anh-xa/luc-luong`.
Bài "Số phức" trong bản khung ban đầu bị bỏ (không có trong giáo trình, không môn nào tham chiếu).

## Sơ đồ phụ thuộc

```
Chương 1  menh-de → tuong-duong-logic → luong-tu → phuong-phap-chung-minh → quy-nap
Chương 2  tap-hop-va-phep-toan  ⇐ luong-tu, phuong-phap-chung-minh
          khoang-bat-phuong-trinh ⇐ tap-hop-va-phep-toan
          tich-descartes          ⇐ tap-hop-va-phep-toan, quy-nap
Chương 3  quan-he-hai-ngoi        ⇐ tich-descartes
          quan-he-tuong-duong, quan-he-thu-tu ⇐ quan-he-hai-ngoi
Chương 4  anh-xa                  ⇐ tich-descartes
          don-toan-song-anh       ⇐ anh-xa
          luc-luong               ⇐ don-toan-song-anh, quan-he-tuong-duong, quy-nap
Chương 5  truong-so-thuc          ⇐ luong-tu, quan-he-thu-tu, khoang-bat-phuong-trinh
```

Môn Cấu trúc rời rạc có các bài trùng tên (mệnh đề, lượng từ, tập hợp, quan hệ, ánh xạ). Hai
môn giữ thư mục riêng; ở đây dạy kỹ định nghĩa và chứng minh (đúng phong cách đề thi tự luận),
còn Cấu trúc rời rạc thiên về tính toán, đếm và ứng dụng.

---

## Chương 1. Lôgic mệnh đề, lượng từ và chứng minh (độ khó 1)

### 1.1 `logic/menh-de`: Mệnh đề và các phép toán lôgic (1)
- Khái niệm: mệnh đề, giá trị chân lí; phủ định, hội, tuyển, kéo theo, tương đương; bảng chân
  lí; quy ước viết hội $pq$ của giáo trình; kéo theo khi giả thiết sai; mệnh đề đảo, phản,
  phản đảo.
- Minh hoạ: **BangChanTri**: gõ một công thức ($\neg$, $\wedge$, $\vee$, $\to$, $\leftrightarrow$),
  bảng chân lí tự sinh từng cột con, tô cột kết quả; báo hằng đúng / hằng sai / thoả được.
- Thực chiến: (nền cho câu 4 các đề).

### 1.2 `logic/tuong-duong-logic`: Công thức, tương đương lôgic và luật lôgic (1)
- Khái niệm: công thức, thứ tự ưu tiên; hai công thức bằng nhau ($\equiv$); hằng đúng, luật
  ($\models$); 21 đẳng thức cơ bản (giao hoán, kết hợp, phân phối, De Morgan, hấp thu, khử kéo
  theo…); biến đổi tương đương; chứng minh luật bằng bảng chân lí và bằng biến đổi.
- Phụ thuộc: 1.1.
- Minh hoạ: **SoSanhCongThuc**: hai công thức đặt cạnh nhau, bảng chân lí chung, dòng khác
  nhau tô đỏ; dùng để kiểm tra từng bước biến đổi.
- Thực chiến: câu 4a của ba đề 90 phút (chứng minh luật), câu 4 của hai đề 60 phút (biến đổi
  tương đương với phép kéo theo).

### 1.3 `logic/luong-tu`: Hàm mệnh đề và lượng từ (1)
- Khái niệm: hàm mệnh đề, miền xác định, miền đúng $E_{P}$; phép toán trên hàm mệnh đề ứng với
  phép toán tập hợp trên miền đúng; lượng từ $\forall$, $\exists$, $\exists!$; giá trị chân lí;
  phủ định mệnh đề có lượng từ; lượng từ lồng nhau và thứ tự lượng từ.
- Phụ thuộc: 1.2.
- Minh hoạ: **MienDung**: chọn hàm mệnh đề trên một miền số nguyên, các điểm của miền đúng sáng
  lên trên trục số; đổi $\forall$/$\exists$ và lấy phủ định để thấy giá trị chân lí đổi theo;
  chỉ ra phản ví dụ hoặc nhân chứng.
- Thực chiến: câu 4b của hai đề (miền đúng, phủ định mệnh đề có lượng từ).

### 1.4 `logic/phuong-phap-chung-minh`: Suy luận và các phương pháp chứng minh (2)
- Khái niệm: suy luận hợp lôgic, quy tắc suy luận (modus ponens, modus tollens, tam đoạn luận,
  …); chứng minh trực tiếp, phản đảo, phản chứng, chia trường hợp; chứng minh "khi và chỉ
  khi"; phản ví dụ; chứng minh tồn tại.
- Phụ thuộc: 1.2, 1.3.
- Minh hoạ: **TimPhanVidu**: một giả thuyết dạng $\forall n\, P(n)$ (ví dụ $n^2+n+41$ nguyên tố),
  quét $n$ từng bước; vài nghìn trường hợp đúng vẫn chưa chứng minh, một phản ví dụ là đủ bác bỏ.
- Thực chiến: (nền cho mọi câu chứng minh).

### 1.5 `logic/quy-nap`: Số tự nhiên và quy nạp toán học (2)
- Khái niệm: tập $\mathbb N$ và nguyên lí sắp thứ tự tốt; nguyên lí quy nạp (bước cơ sở, bước
  quy nạp), quy nạp bắt đầu từ $n_0$, quy nạp mạnh; định nghĩa đệ quy; vì sao thiếu một bước thì
  lập luận gãy.
- Phụ thuộc: 1.4.
- Minh hoạ: **DominoQuyNap**: hàng quân domino $n = 1, 2, \ldots$; bật/tắt bước cơ sở, làm gãy
  bước quy nạp tại một $k$; bấm chạy để xem những quân nào đổ; kèm kiểm tra số một công thức.
- Thực chiến: câu 4b của một đề (chia hết, quy nạp).

## Chương 2. Tập hợp (độ khó 1)

### 2.1 `tap-hop/tap-hop-va-phep-toan`: Tập hợp và các phép toán tập hợp (1)
- Khái niệm: tập hợp, phần tử, cách cho tập hợp (liệt kê, tính chất đặc trưng); tập rỗng; tập
  con, bằng nhau; hợp, giao, hiệu, phần bù $C_X A$; tính chất (giao hoán, kết hợp, phân phối,
  De Morgan); chứng minh bao hàm và đẳng thức bằng phần tử; biểu đồ Ven.
- Phụ thuộc: 1.3, 1.4.
- Minh hoạ: dùng lại **VennTuongTac** của môn Cấu trúc rời rạc: gõ một biểu thức của $A, B, C$
  (∪, ∩, \, phần bù), miền tương ứng trên biểu đồ Ven được tô; chế độ so sánh hai biểu thức.
- Thực chiến: câu 1 (hợp, giao tập hữu hạn; chứng minh bao hàm, đẳng thức phần bù) của cả năm đề.

### 2.2 `tap-hop/khoang-bat-phuong-trinh`: Tập số, khoảng và tập nghiệm bất phương trình (1)
- Khái niệm: $\mathbb N \subset \mathbb Z \subset \mathbb Q \subset \mathbb R$; khoảng, đoạn,
  nửa khoảng; tập nghiệm bất phương trình bậc nhất, bậc hai, trị tuyệt đối; hợp, giao, hiệu,
  phần bù của các khoảng.
- Phụ thuộc: 2.1.
- Minh hoạ: **TrucSoKhoang**: nhập hai bất phương trình (bậc nhất, bậc hai, $|ax+b|$ so với hằng)
  hoặc hai tập viết bằng khoảng; $A$, $B$ và kết quả vẽ trên trục số (đầu mút đóng/mở, nghiệm vô
  tỉ ghi dạng căn); chọn phép toán $A\cup B$, $A\cap B$, $A\setminus B$, $B\setminus A$, $C_{\mathbb R}A$.
- Thực chiến: câu 1 / 1a của ba đề (hợp, giao, hiệu tập nghiệm bất phương trình bậc hai).

### 2.3 `tap-hop/tich-descartes`: Tập các tập con và tích Descartes (2)
- Khái niệm: tập các tập con $\mathcal P(X)$, $|\mathcal P(X)| = 2^n$ (chứng minh bằng quy nạp
  và bằng xâu nhị phân); cặp có thứ tự, tích Descartes, $|A\times B| = |A|\,|B|$; tính chất
  với hợp, giao.
- Phụ thuộc: 2.1, 1.5.
- Minh hoạ: **LuoiDescartes**: $A\times B$ là lưới điểm; chọn $A' \subset A$, $B'\subset B$ để
  thấy $A'\times B'$ là một "hình chữ nhật" con; bảng xâu nhị phân ↔ tập con của $\mathcal P(X)$.
- Thực chiến: không có câu thi nào trong năm đề kiểm tra riêng bài này.

## Chương 3. Quan hệ (độ khó 2)

### 3.1 `quan-he/quan-he-hai-ngoi`: Quan hệ hai ngôi và các tính chất (1)
- Khái niệm: quan hệ là tập con của $X\times X$; cách cho (liệt kê, ma trận, đồ thị có hướng);
  phản xạ, đối xứng, phản xứng, bắc cầu; cách chứng minh và cách bác bỏ (phản ví dụ).
- Phụ thuộc: 2.3.
- Minh hoạ: **MaTranQuanHe**: bật/tắt từng cặp trong ma trận quan hệ trên $\{1,\ldots,n\}$, đồ
  thị có hướng vẽ lại; bốn tính chất được kiểm tức thì, tính chất nào sai thì chỉ ra cặp vi phạm.

### 3.2 `quan-he/quan-he-tuong-duong`: Quan hệ tương đương, lớp tương đương và tập thương (2)
- Khái niệm: quan hệ tương đương; lớp tương đương $[a]$; định lí: các lớp hoặc trùng nhau hoặc
  rời nhau; phân hoạch (sự phân lớp) và tương ứng một–một với quan hệ tương đương; tập thương
  $X/\mathcal R$; đồng dư modulo $m$.
- Phụ thuộc: 3.1.
- Minh hoạ: **PhanHoach**: chọn quy tắc (đồng dư mod $m$, cùng chữ số tận cùng, $x^2 = y^2$, …)
  trên một tập số nguyên; các phần tử tự gom thành cụm màu theo lớp; bấm một phần tử để thấy
  lớp $[a]$.
- Thực chiến: câu 2 của ba đề (chứng minh quan hệ tương đương, lớp tương đương, tập thương).

### 3.3 `quan-he/quan-he-thu-tu`: Quan hệ thứ tự và biểu đồ Hasse (2)
- Khái niệm: quan hệ thứ tự, tập sắp thứ tự; thứ tự toàn phần / bộ phận; phần tử lớn nhất, nhỏ
  nhất, tối đại, tối tiểu; chặn trên, chặn dưới, cận trên đúng, cận dưới đúng; biểu đồ Hasse.
- Phụ thuộc: 3.1.
- Minh hoạ: **BieuDoHasse**: quan hệ chia hết trên tập ước của $n$ (hoặc bao hàm trên
  $\mathcal P(X)$), Hasse tự vẽ; chọn một tập con để thấy chặn trên, chặn dưới, sup, inf.
- Thực chiến: câu 2 của hai đề (chứng minh quan hệ thứ tự, toàn phần hay bộ phận).

## Chương 4. Ánh xạ (độ khó 2)

### 4.1 `anh-xa/anh-xa`: Ánh xạ, ảnh, tạo ảnh và ánh xạ hợp (1)
- Khái niệm: ánh xạ (mỗi phần tử có đúng một ảnh), ánh xạ bằng nhau, đồ thị của ánh xạ; ảnh
  $f(A)$, tạo ảnh $f^{-1}(B)$ và các tính chất với hợp, giao; ánh xạ hợp (tích) $g\circ f$,
  tính kết hợp.
- Phụ thuộc: 2.3.
- Minh hoạ: **SoDoMuiTen** (chế độ ảnh/tạo ảnh): sơ đồ mũi tên giữa hai tập hữu hạn, kéo đầu mũi
  tên để đổi ảnh; chọn tập con bên trái để thấy ảnh, bên phải để thấy tạo ảnh.
- Thực chiến: câu 3a của hai đề (ảnh, tạo ảnh qua hàm bậc hai, phân thức, bậc nhất), câu 3c
  (ánh xạ tích).

### 4.2 `anh-xa/don-toan-song-anh`: Đơn ánh, toàn ánh, song ánh và ánh xạ ngược (2)
- Khái niệm: đơn ánh, toàn ánh, song ánh; cách chứng minh và phản ví dụ; ánh xạ ngược, điều
  kiện tồn tại; hợp của đơn/toàn/song ánh; $f\circ g$ đơn thì $g$ đơn, toàn thì $f$ toàn.
- Phụ thuộc: 4.1.
- Minh hoạ: **SoDoMuiTen** (chế độ phân loại): sửa mũi tên, nhãn đơn/toàn/song ánh đổi tức thì
  kèm lí do (hai phần tử chung ảnh, phần tử không có tạo ảnh); song ánh thì bật nút đảo chiều
  mũi tên để thấy $f^{-1}$.
- Thực chiến: câu 3 của cả năm đề (chứng minh song ánh, tìm ánh xạ ngược, xét đơn/toàn ánh).

### 4.3 `anh-xa/luc-luong`: Lực lượng của tập hợp, tập đếm được và không đếm được (3)
- Khái niệm: hai tập cùng lực lượng (có song ánh); tập hữu hạn, vô hạn; tập đếm được;
  $\mathbb Z$, $\mathbb N\times\mathbb N$, $\mathbb Q$ đếm được; $\mathbb R$ không đếm được
  (đường chéo Cantor); định lí Cantor $|X| < |\mathcal P(X)|$; định lí Cantor–Bernstein (phát
  biểu).
- Phụ thuộc: 4.2, 3.2, 1.5.
- Minh hoạ: **DuongCheoCantor**: một "danh sách" các số trong $(0;1)$, từng bước đổi chữ số thứ
  $n$ của số thứ $n$ để dựng số không có trong danh sách; kèm **DemHuuTi**: đường zigzag đi
  qua lưới $p/q$.

## Chương 5. Số thực (độ khó 2)

### 5.1 `so-thuc/truong-so-thuc`: Tiên đề số thực, cận trên đúng và cận dưới đúng (2)
- Khái niệm: $\mathbb R$ là trường sắp thứ tự; $\sqrt 2 \notin \mathbb Q$ (lỗ hổng của $\mathbb Q$);
  tập bị chặn, cận trên đúng, cận dưới đúng; tiên đề cận trên đúng; đặc trưng $\varepsilon$
  của sup; tính chất Archimedes; $\mathbb Q$ trù mật trong $\mathbb R$.
- Phụ thuộc: 1.3, 3.3, 2.2.
- Minh hoạ: dùng lại **SupInfTrenTrucSo** của môn Giải tích 1 (thêm tập mẫu khi cần), kèm dãy
  thập phân xấp xỉ $\sqrt 2$ từ dưới lên.

---

## Thực chiến

Năm đề kết thúc học phần trong thư mục ôn tập của chủ dự án (đều có cấu trúc bốn câu: Tập hợp –
Quan hệ – Ánh xạ – Lôgic) được gõ lại từng câu và gắn vào bài nó kiểm tra. Theo quyết định của chủ
dự án, câu thi chỉ mang nhãn "Thực chiến": không hiển thị năm học, học kỳ, mã đề, trường hay học
phần. Lời giải đều tự soạn (`loai_loi_giai: tu-soan`).

## Kế hoạch pull request

1. Đề cương này, lộ trình, danh mục nguồn.
2. Chương 1 Lôgic (5 bài) và các câu thi phần lôgic.
3. Chương 2 Tập hợp (3 bài) và các câu thi câu 1.
4. Chương 3 Quan hệ (3 bài) và các câu thi câu 2.
5. Chương 4 Ánh xạ (3 bài) và các câu thi câu 3.
6. Chương 5 Số thực (1 bài).

Mỗi bài: ít nhất 3 ví dụ, 8 bài tập trải đủ bốn mức, một minh hoạ tương tác (logic viết theo TDD,
test trong `tests/unit/co-so-toan/`).
