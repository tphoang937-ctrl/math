# Hướng dẫn cho agent (và người) viết nội dung

Repo này là khung tự học toán: trang tĩnh Astro, bài viết bằng MDX, công thức KaTeX, minh hoạ tương tác bằng Preact. Đọc hết file này trước khi thêm hay sửa nội dung. Ngôn ngữ nội dung và giao diện là tiếng Việt, thuật ngữ theo giáo trình đại học Việt Nam.

## 0. Mức ổn định của khung

| Phần | Trạng thái | Ghi chú |
|---|---|---|
| Thứ tự 7 mục của bài học (mục 3) | **Ổn định** | Không đổi. |
| Frontmatter bài học: `mo_ta`, `thoi_luong`, `nguon[{tai_lieu, vi_tri}]`, `cap_nhat` | **Ổn định** | |
| Cấu trúc lộ trình `src/content/mon/<mon>.yaml` (`chuong[].bai[]`, `do_kho`, `tien_quyet`) | **Ổn định** | |
| `<BaiTap id muc>`, `<LoiGiai>`, `<DapSo gia_tri sai_so don_vi>`, `<TracNghiem lua_chon dung>` | **Ổn định** | |
| `<ThucChien />`, mô hình câu Thực chiến / bộ luyện (mục 6) | **Ổn định** | Đổi 2026-12-06, xem mục 11. |
| Hộp nội dung `<DinhNghia> <DinhLy> <TinhChat> <HeQua> <ViDu> <LuuY> <SaiLam> <CongThuc>` (prop `tieu_de`) | **Ổn định** | `<CongThuc>` thêm 2026-12-06 (mục 3). |
| `<CacBuoc>/<Buoc>`, `<LienKetBai id>` | **Ổn định** | |
| Id neo đầu mục (`#bai-tap`, `#vi-du`…) và thanh mục lục bài học (mục 3) | **Ổn định** | Tự sinh, không cần khai báo. |
| Danh mục nguồn `src/content/nguon/<mon>.yaml` (mục 5) | **Ổn định** | |
| Minh hoạ dựng sẵn (`<GioiHanHamSo>` …) và `preset` của chúng | Ổn định về tên; có thể **thêm** preset/props | Không xoá preset đã dùng. |
| Thư viện lõi `src/components/tuong-tac/core` | Có thể mở rộng | Đổi chữ ký hàm sẽ ghi ở mục 11. |
| Giao diện, CSS, trang tổng quan | Có thể đổi | Không ảnh hưởng nội dung. |
| Trang ẩn (`/lo-trinh/do-thi/`, `/thanh-phan/`) | Chỉ dựng khi dev | Mục 12. |

Mọi thay đổi phá vỡ tương thích được ghi ở **mục 11 – Nhật ký thay đổi**.

## 1. Quy tắc bắt buộc: viết test trước (TDD)

Áp dụng cho **mọi mã chương trình** của trang: thành phần tương tác, logic tính toán (tìm δ theo ε, tổng Riemann, ma trận…), mô hình dữ liệu, script kiểm tra nội dung, và mọi sửa lỗi.

1. Viết test trước (`tests/unit/*.test.ts(x)` cho logic/thành phần, `tests/e2e/*.spec.ts` cho trang).
2. Chạy test, thấy nó **thất bại đúng lý do** (chưa có hàm, sai giá trị…).
3. Viết mã tối thiểu để test qua, rồi dọn mã.
4. Sửa lỗi: viết test tái hiện lỗi trước.
5. Lịch sử git phải thể hiện điều này: commit test đi trước hoặc cùng commit với mã. Không thêm test sau cho có.

Nội dung bài học thuần văn bản không cần test riêng nhưng phải qua `npm run kiem-tra-noi-dung`. Số liệu toán trong `src/lib/math/presets.ts` (giới hạn, δ, N, đạo hàm, tích phân) đều có test đối chiếu bằng số: thêm preset mới thì thêm luôn giá trị đúng để test kiểm.

## 2. Lệnh

```sh
npm install                 # cài phụ thuộc (chỉ trong dự án)
npm run dev                 # chạy thử: http://localhost:4321/math/
npm run kiem-tra-noi-dung   # kiểm tra quy ước nội dung (lộ trình, mẫu bài, bài tập, câu Thực chiến, quyền riêng tư)
npm run lint && npm run check
npm test                    # test đơn vị (vitest)
npm run test:e2e            # test đầu-cuối: Playwright tự build bản có dữ liệu fixture (NOI_DUNG_THU=1 → dist-e2e/) rồi chạy, dùng Chrome có sẵn
npm run them-thuc-chien -- <mon> …  # cấp id và tạo file cho câu Thực chiến / bộ luyện mới (mục 6)
npm run chuyen-doi-thuc-chien       # chuyển đề/câu thi dạng cũ sang dạng mới (mục 6)
npm run verify              # chạy tất cả (trừ e2e) – phải xanh trước khi commit
```

## 3. Mẫu bài học

File: `src/content/bai/<mon>/<chuong>/<bai>.mdx`, sao chép từ `templates/bai-hoc.mdx`. Đường dẫn phải trùng một bài đã khai báo trong `src/content/mon/<mon>.yaml`; **tên bài lấy từ file lộ trình**, không viết tiêu đề cấp 1.

Các tiêu đề cấp 2 bắt buộc, đúng thứ tự, không thêm mục cấp 2 khác (dùng cấp 3 bên trong):

1. `## Trực giác` – ý tưởng bằng lời, chưa cần ký hiệu nặng.
2. `## Minh hoạ tương tác` – ít nhất một thành phần tương tác, kèm một câu hướng dẫn kéo/chỉnh gì, quan sát gì.
3. `## Định nghĩa` – phát biểu chặt chẽ (`<DinhNghia>`, `<DinhLy>`…).
4. `## Ví dụ` – ví dụ có lời giải (`<ViDu>`).
5. `## Bài tập` – bài tập tự kiểm (xem dưới).
6. `## Thực chiến` – chỉ chứa `<ThucChien />` (tự lấy câu Thực chiến gắn với bài, mục 6).
7. `## Sai lầm thường gặp` – `<SaiLam>`.

Mục "Nguồn tham khảo" do trang tự sinh từ frontmatter `nguon`.

### Thanh mục lục (tự sinh)

Trang bài học có thanh mục lục (màn rộng: dính ở lề phải; điện thoại: thanh "Mục lục" gọn ở đỉnh, bấm để mở) tô sáng mục đang đọc, kèm số ví dụ, bài tập, câu Thực chiến và số bài đã làm. Thanh **tự sinh lúc build** (`src/lib/rehype-muc-luc.ts`), bài viết không cần thêm gì; bài thiếu mục nào thì thanh không có mục đó.

- Thanh liệt kê mọi đầu mục `##` và `###` ở **thân bài**, đúng thứ tự trong file, `###` lồng dưới `##` đứng trước nó, cuối cùng là "Nguồn tham khảo". Đầu mục `####` trở xuống và đầu mục nằm **bên trong thẻ thành phần** (`<ViDu>`, `<BaiTap>`…) không vào thanh.
- Nhãn trên thanh là chữ của đầu mục (công thức `$...$` vẫn hiện bằng KaTeX). Đặt `###` ngắn, tự giải thích (≤ 6–7 từ, ít công thức) để thanh dễ đọc; muốn tách ý nhỏ mà không hiện lên thanh thì dùng `####` hoặc chữ đậm.
- Số trên thanh: mục `## Ví dụ` đếm các `<ViDu>` trong mục; mục chứa `<BaiTap>` đếm bài tập (kể cả dưới `###` con) và hiện "đã làm/tổng" theo tiến độ; mục chứa `<ThucChien />` đếm câu Thực chiến của bài. Vì vậy đặt `<ViDu>` trong mục Ví dụ, `<BaiTap>` trong mục Bài tập như mẫu.
- Id neo của đầu mục là chữ của đầu mục bỏ dấu, chữ thường, nối bằng gạch: `## Bài tập` → `#bai-tap`, `## Minh hoạ tương tác` → `#minh-hoa-tuong-tac`, `## Nguồn tham khảo` → `#nguon-tham-khao`; trùng tên thì thêm `-2`, `-3`; không trùng id bài tập. Id **chỉ đổi khi đổi chữ của đầu mục** (thêm bài tập, ví dụ không làm đổi), nên dùng được cho liên kết sâu: `[xem bài tập](#bai-tap)`. Đừng đổi tên đầu mục đã công bố chỉ để sửa câu chữ nhỏ.

### Bài tập

```mdx
<BaiTap id="bt-1" muc="nhan-biet">

Đề bài, có thể dùng $\LaTeX$.

<DapSo gia_tri="1/4" />            {/* tuỳ chọn: chấm tự động; nhận "1/4", "0,25", "sqrt(2)", "pi/3"; nhiều đáp số: gia_tri={["2", "-2"]} */}

<LoiGiai>

**Bước 1.** ...

**Bước 2.** ... Kết luận.

</LoiGiai>

</BaiTap>
```

- `muc` bắt buộc, một trong `nhan-biet` (Nhận biết), `thong-hieu` (Thông hiểu), `van-dung` (Vận dụng), `van-dung-cao` (Vận dụng cao). Mức hiển thị trên từng bài tập.
- Bài tập trong một bài **xếp từ dễ tới khó** (mức không giảm). Nên có ≥ 3 bài, trải ≥ 2 mức.
- Mỗi bài tập **bắt buộc** có `<LoiGiai>` **đầy đủ từng bước** (không chỉ đáp số). Lời giải nằm ngay dưới đề, có nút bật/tắt, mặc định ẩn.
- Chấm tự động: `<DapSo>` (số) hoặc `<TracNghiem lua_chon={[...]} dung={chỉ số từ 0} />`. Không có hai thứ đó thì người học tự đánh giá sau khi xem lời giải (nút có sẵn trong `<LoiGiai>`).
- `id` duy nhất trong bài, dạng `bt-1`, `bt-2`…; đừng đổi id đã công bố (tiến độ người học gắn với id).
- Bài học trong một chương và chương trong một môn cũng xếp từ dễ tới khó: trường `do_kho` (1 Cơ bản, 2 Trung bình, 3 Nâng cao) trong file lộ trình không được giảm theo thứ tự.

### Viết toán

- Công thức: `$...$` (dòng) và `$$ ... $$` (khối, đứng riêng dòng, có dòng trống trước sau).
- Số thập phân dùng dấu phẩy: trong LaTeX viết `0{,}5`; trong văn bản viết `0,5`.
- Ký hiệu theo giáo trình VN: tổ hợp $C_n^k$, phương sai $D(X)$ (ghi thêm $\mathrm{Var}$ khi cần), khoảng $[a; b]$ hoặc $[a, b]$ thống nhất trong một bài.
- MDX: ký tự `<` và `{` ngoài công thức sẽ bị hiểu là JSX; viết trong `$...$` hoặc dùng `&lt;`.
- Trong thẻ thành phần (`<BaiTap>`, `<LoiGiai>`, hộp…), để **dòng trống** sau thẻ mở và trước thẻ đóng thì Markdown bên trong mới được xử lý.
- Kiểm tra lại mọi định nghĩa, ví dụ, đáp số. Bài tập có `<DapSo>` thì tính lại đáp số bằng cách thứ hai.

### Trình bày nhiều công thức

Công thức rời nhau đặt cạnh nhau làm bài khó đọc. Quy ước (script kiểm tra cảnh báo các vi phạm (b), (c)):

- **(a) Danh sách công thức cần nhớ** (bảng đạo hàm, nguyên hàm cơ bản, khai triển Maclaurin, VCB tương đương, tính chất định thức, công thức phân phối…): đặt trong khung `<CongThuc tieu_de="…">`, bên trong là danh sách Markdown, **mỗi chấm một công thức**, có thể kèm tên ngắn hoặc điều kiện. `tieu_de` là chữ thường, không chứa `$…$`. Mục dài tự cuộn ngang trong khung (không làm tràn trang trên điện thoại). Danh sách ngắn trong lời giải (hai, ba công thức) có thể chỉ là danh sách chấm, không cần khung.

  ```mdx
  <CongThuc tieu_de="khai triển Maclaurin khi x → 0">

  - $e^x = 1 + x + \dfrac{x^2}{2!} + \dots + \dfrac{x^n}{n!} + o(x^n)$
  - $\dfrac{1}{1 - x} = 1 + x + x^2 + \dots + x^n + o(x^n)$
  - $\dfrac{1}{1 + x^2} = 1 - x^2 + x^4 - \dots$, khi $|x| < 1$

  </CongThuc>
  ```

- **(b) Không nhét công thức cao vào giữa câu văn**: một dòng văn chứa từ hai công thức cao trở lên (`\dfrac`, `\displaystyle`, tổng/tích phân dạng display) thì tách mỗi công thức ra dòng `$$ … $$` riêng hoặc thành mục danh sách; công thức phụ trong câu thì viết cỡ dòng (`\frac`, `\sum` không `\displaystyle`). Trong mục danh sách mỗi chấm một công thức, `\dfrac` dùng thoải mái.
- **(c) Dấu câu không rơi xuống dòng riêng**: dấu chấm, phẩy sau công thức khối viết **bên trong** `$$ … $$` (`x = 1 .`), không để thành một dòng riêng sau `$$`.
- **(d) Khối căn hàng** (`aligned`, `gathered`, `array` nhiều dòng) chỉ dùng cho **một** chuỗi biến đổi liên tiếp (dòng sau suy ra từ dòng trước, thường căn ở `=`, `\iff`) hoặc cho ma trận, hệ phương trình. Không dùng để gom các công thức độc lập: dùng (a). Hai công thức đi đôi (cận dưới/cận trên, hai đạo hàm riêng) vẫn có thể đứng chung một dòng `$$` cách nhau `\qquad`.

## 4. Lộ trình: thêm môn / chương / bài

- Mỗi môn một file `src/content/mon/<mon>.yaml` (`ten`, `ten_ngan`, `mo_ta`, `thu_tu`, `nhom`, `chuong`). Xem file có sẵn làm mẫu.
- Id (môn, chương, bài) chỉ dùng chữ thường không dấu, số, gạch nối. Id bài đầy đủ là `mon/chuong/bai`.
- `tien_quyet`: danh sách id đầy đủ của bài cần học trước (có thể khác môn). Bài tiên quyết cùng môn phải đứng trước. Không được có chu trình.
- Bài chưa có MDX vẫn có trang khung và đỉnh trên đồ thị; khi viết xong thì chỉ cần thêm file MDX.
- Không đổi id bài đã có nội dung hoặc đã được tham chiếu (bài khác, câu thi, tiến độ người học).

### Ranh giới sở hữu file (làm song song nhiều agent)

- Mỗi worker nội dung sở hữu **file lộ trình** `src/content/mon/<mon>.yaml`, **file nguồn** `src/content/nguon/<mon>.yaml`, thư mục `src/content/bai/<mon>/`, `src/content/de-thi/<mon>/`, `src/content/cau-thi/<mon>/` và `src/components/tuong-tac/<mon>/` của môn mình.
- Khung **không** sửa file lộ trình của các môn đã giao cho worker: giai-tich-1, giai-tich-2, dai-so-tuyen-tinh, cau-truc-roi-rac, xac-suat, thong-ke, giai-tich-so. Worker giữ nguyên các id mà bài mẫu và câu thi giữ chỗ đang tham chiếu.
- File dùng chung (`src/components/**` ngoài các thư mục `tuong-tac/<mon>/`, `src/lib/**`, `scripts/**`, `src/content.config.ts`, `templates/`, `AGENTS.md`) chỉ sửa qua pull request của khung.
- Thứ tự mục bài học giữ nguyên: Bài tập → Thực chiến → Sai lầm thường gặp → Nguồn tham khảo.

### Thành phần riêng của một môn

Thành phần chỉ một môn dùng (ví dụ đồ thị 3D mặt $z = f(x,y)$ cho Giải tích 2) đặt trong `src/components/tuong-tac/<mon>/` và import trực tiếp trong MDX:

```mdx
import MatCong from '../../../../components/tuong-tac/giai-tich-2/MatCong.astro';

<MatCong bieu_thuc="x^2 - y^2" />
```

Thành phần Preact cần chạy phía trình duyệt thì bọc trong một file `.astro` với `client:visible` (xem `src/components/mdx/GioiHanHamSo.astro`). Vẫn theo TDD (mục 1). Khi một thành phần hữu ích cho nhiều môn, đề xuất đưa vào thư viện chung.

## 5. Nguồn tài liệu (Google Drive)

- **Không commit** file giáo trình, sách, đề thi gốc (PDF…) vào repo; `.gitignore` đã chặn `*.pdf`.
- Danh mục nguồn: mọi file trong `src/content/nguon/` được gộp lại:
  - `<mon>.yaml` – tài liệu của một môn; id **phải bắt đầu bằng** `<mon>-`; trường `mon` suy ra từ tên file.
  - `tai-lieu.yaml` – mục dùng chung / giữ chỗ; phải ghi `mon`.
  - Trùng id giữa các file là lỗi build.
- Mỗi mục: `id`, `ten` (tên file đúng như trong Drive), `loai` (`giao-trinh` | `bai-giang` | `sach` | `bai-tap` | `de-thi` | `khac`), `so_huu`, `trang_thai` (`da-xac-minh` | `chua-xac-minh` | `giu-cho`), tuỳ chọn `duong_dan_drive` (thư mục trong Drive, dạng chữ), `ghi_chu`.
- `so_huu: chu-du-an` – file của chính chủ dự án; `lien_ket` chỉ dùng cho trang công khai không phải Google Drive/Docs.
  `so_huu: chia-se` – thư viện người khác chia sẻ: **chỉ ghi tên file và môn**, không ghi liên kết hay ID thư mục.
- **Không ghi liên kết Google Drive/Docs ở bất kỳ đâu trong repo** (kể cả danh mục nguồn và file của chủ dự án): repo công khai. Truy vết bằng tên file và `duong_dan_drive` dạng chữ.
- Bài học trích nguồn qua frontmatter: `nguon: [{ tai_lieu: <id>, vi_tri: "Chương 2, §2.1, tr. 35–42" }]`.
- Danh mục Drive chi tiết (`DANH-MUC-DRIVE.md`) nằm **ngoài repo**, do chủ dự án cung cấp. Khi có: thay các mục `giu-cho-*` trong `tai-lieu.yaml` bằng mục thật trong `<mon>.yaml`, cập nhật `nguon` của bài, và điều chỉnh lộ trình theo mục lục giáo trình.

## 6. Câu Thực chiến và bộ luyện

Câu lấy từ đề thi được gõ lại (không commit PDF gốc), gắn vào đúng bài học nó kiểm tra và **chỉ mang mác "Thực chiến"**. Không ghi, không hiển thị thông tin đề: năm học, học kỳ, mã đề, loại kỳ thi, trường, học phần, số câu trong đề. Id do công cụ cấp, không mã hoá thông tin đề.

### Thêm câu và bộ luyện: `npm run them-thuc-chien`

```sh
npm run them-thuc-chien -- giai-tich-1 --bai giai-tich-1/gioi-han/gioi-han-ham-so     # một câu lẻ
npm run them-thuc-chien -- giai-tich-1 --bo moi --so 5 --thoi-gian 90                # bộ luyện mới + 5 câu
npm run them-thuc-chien -- giai-tich-1 --bo bo-002 --so 2                            # thêm 2 câu vào bộ có sẵn
```

Lệnh cấp id tuần tự không trùng trong môn (câu `tc-0001`, `tc-0002`…; bộ `bo-001`…), tạo file mẫu và in đường dẫn. Không tự đặt id bằng tay; bộ kiểm tra báo lỗi nếu tên file không đúng dạng `tc-NNNN` / `bo-NNN`. Đừng đổi id đã công bố (tiến độ người học gắn với id).

- Câu: `src/content/cau-thi/<mon>/tc-NNNN.mdx`
  ```mdx
  ---
  bai: [giai-tich-1/gioi-han/gioi-han-ham-so]   # bắt buộc, ≥ 1 bài; một câu có thể thuộc nhiều bài
  muc: van-dung                                  # bắt buộc: nhan-biet | thong-hieu | van-dung | van-dung-cao
  bo_de: bo-002                                  # tuỳ chọn: bộ luyện chứa câu
  thu_tu: 3                                      # bắt buộc khi có bo_de: thứ tự trong bộ
  diem: 1.5                                      # tuỳ chọn, chỉ hiện trong trang bộ luyện
  loai_loi_giai: tu-soan                         # tuỳ chọn, mặc định tu-soan; chinh-thuc khi chép đáp án do đơn vị ra đề công bố
  nguon_noi_bo: giai-tich-1-de-ck-2024-2025      # tuỳ chọn: id tài liệu trong danh mục nguồn, chỉ để truy vết, KHÔNG hiển thị
  ---

  Đề bài gõ lại nguyên văn (LaTeX cho công thức).

  <LoiGiai>

  Lời giải đầy đủ từng bước.

  </LoiGiai>
  ```
- Bộ luyện: `src/content/de-thi/<mon>/bo-NNN.yaml`, mọi trường tuỳ chọn:
  ```yaml
  thoi_gian: 90                  # phút, chỉ ghi khi đề gốc có; bỏ trống thì trang luyện đếm xuôi (người học có thể tự đặt)
  nguon_noi_bo: giai-tich-1-de-ck-2024-2025   # truy vết, không hiển thị
  giu_cho: false
  ```
- **Thông tin không có trên bản gốc thì bỏ trống, không suy đoán** (ví dụ thời gian làm bài).
- Trường thông tin đề cũ (`de_thi`, `so_cau`, `nam_hoc`, `hoc_ky`, `ma_de`, `loai_ky_thi`…) không còn dùng: bị bỏ qua, bộ kiểm tra cảnh báo để xoá.

### Hiển thị

- Trong bài học, mục `## Thực chiến` chỉ cần `<ThucChien />`: câu xếp từ dễ tới khó; mỗi câu chỉ có mác "Thực chiến", mức độ khó và (với `tu-soan`) dòng "Lời giải tự soạn (không phải đáp án chính thức…)".
- Trang `/de-thi/<mon>/` liệt kê các bộ ẩn danh "Bộ luyện 1, 2…" (theo số trong id); `/de-thi/<mon>/bo-NNN/` ghép các câu thành bộ trọn vẹn (Câu 1, 2… theo `thu_tu`), có đồng hồ.

### Quy trình tách đề (cho lượt sinh hàng loạt)

1. Lấy đề từ danh mục Drive; nếu cần truy vết, thêm mục nguồn `loai: de-thi` vào `src/content/nguon/<mon>.yaml` (không ghi liên kết Drive).
2. `npm run them-thuc-chien -- <mon> --bo moi --so <số câu> [--thoi-gian <phút nếu đề ghi>]`.
3. Với từng câu (tách thành nhiều câu nếu các ý kiểm tra bài khác nhau): gõ lại đề nguyên văn, điền `bai`, `muc`, `diem` (nếu đề ghi), `nguon_noi_bo` (tuỳ chọn).
4. Soạn lời giải đầy đủ từng bước (`tu-soan` là mặc định). Chỉ dùng `chinh-thuc` khi chép đáp án do đơn vị ra đề công bố.
5. Nếu câu kiểm tra một bài chưa có trong lộ trình: báo worker sở hữu môn đó thêm bài, không tự sửa file lộ trình của môn khác.
6. Chạy `npm run kiem-tra-noi-dung`: báo lỗi khi câu thiếu lời giải, thiếu mức độ, không gắn bài nào, sai dạng id, trỏ tới bộ không tồn tại hoặc trùng thứ tự trong bộ.
7. Dữ liệu chưa có đề thật thì ghi `giu_cho: true` (hiện nhãn GIỮ CHỖ).

### Dữ liệu dạng cũ: `npm run chuyen-doi-thuc-chien`

Đề `de-thi/<mon>/<id-mã-hoá-thông-tin>.yaml` và câu `cau-thi/<mon>/<đề>/cau-NN.mdx` (dạng trước 2026-12-06) được chuyển thành `bo-NNN` / `tc-NNNN`: bỏ thông tin đề và thời gian ghi tạm/ước lượng, giữ bài học, mức độ, điểm, lời giải; `tai_lieu` thành `nguon_noi_bo`. Bản đồ id cũ → mới ghi vào `src/lib/doi-id-thuc-chien.json` để giữ tiến độ người học. Chạy lại trên dữ liệu đã chuyển thì không đổi gì. Nhánh còn file dạng cũ: rebase lên `main`, chạy lệnh này, chạy `npm run kiem-tra-noi-dung`, commit.

## 7. Thành phần tương tác

Xem `docs/thanh-phan-tuong-tac.md` (cách dùng, props, cách viết minh hoạ mới) và trang `/thanh-phan/` (chạy thật, chỉ có khi `npm run dev`, mục 12). Tóm tắt:

- Dùng ngay trong MDX, không cần import: `<DoThiHam>`, `<GioiHanHamSo>`, `<EpsilonDelta>`, `<GioiHanDaySo>`, `<CatTuyenTiepTuyen>`, `<TongRiemann>`, `<BienDoiTuyenTinh>`, `<PhanPhoiNhiThuc>`.
- Hàm số truyền dưới dạng **chuỗi biểu thức** (`"sin(x)/x"`, `"x < 1 ? x : x + 1"`), vì props phải tuần tự hoá được. Cú pháp: `src/lib/expr.ts`.
- Minh hoạ mới: viết TSX trong `src/components/tuong-tac/demos/` từ các khối lõi (`Plot`, `FunctionGraph`, `DraggablePoint`, `Slider`, `usePlayer`…), viết test trước, bọc `.astro` trong `src/components/mdx/`, đăng ký trong `src/components/mdx/co-ban.ts`.
- Thành phần riêng của môn (mục 4) nằm trong `src/components/tuong-tac/<mon>/`, import trực tiếp trong MDX, test trong `tests/unit/<mon>/`. Hiện có ở: cau-truc-roi-rac, co-so-toan, dai-so-tuyen-tinh, giai-tich-1, giai-tich-2, giai-tich-so, xac-suat. Trang `/thanh-phan/` chỉ trình diễn thành phần dùng chung; trước khi viết mới, xem thư mục các môn khác để dùng lại. Công thức KaTeX bên trong thành phần Preact: dùng `Tex` của lõi (`import { Tex } from '…/core'`, props `tex`, `display`, `class`), không viết bản riêng.
- **Ô nhập biểu thức** (người học gõ công thức, tập hợp, khoảng, điều kiện, phân số…): bắt buộc gắn hàng nút `<BanPhimKyHieu>` của lõi (`import { BanPhimKyHieu, BO_KY_HIEU, KY_HIEU } from '…/core'`, ô đích truyền bằng `ref`, không dùng id). Chỉ đưa vào những nút mà bộ phân tích của ô **thật sự chấp nhận** (chuỗi chèn có thể khác nhãn, ví dụ nhãn ≤ chèn `<=` cho `src/lib/expr.ts`), và viết test rằng chuỗi `data-chen` của mọi nút qua được parser của ô (mẫu: `tests/unit/ban-phim-cac-o.test.tsx`). Không viết chú thích "Gõ: …" dài; vẫn giữ cách gõ tắt bằng bàn phím và nhắc bằng `nhac_go_tat`. Ô chỉ nhập số thuần thì không cần. `<DapSo>` có sẵn hàng nút (`ky_hieu="dap-so" | "phan-so" | "khong"`).
- **Gõ dở không làm mất hình**: minh hoạ vẽ theo nội dung ô nhập phải giữ hình/bảng của giá trị hợp lệ gần nhất khi ô đang sai hoặc gõ dở, dùng `useHopLeGanNhat(giaTriHopLeHoacNull)` + `<KhungCho dang_cho>` quanh hình (mờ đi, nhãn "Đang chờ biểu thức hợp lệ…") + `<KetQuaCho dang_cho loi co_hinh_cu>` trong `readout` (thông báo dịu kèm lý do, kết quả cũ giữ chỗ nên vùng không co). Không `return` sớm bỏ hình, không dùng `role="alert"` cho lỗi cú pháp lúc gõ. Chưa từng hợp lệ thì vẽ hình rỗng cùng cỡ (hoặc `<div class="tt-giu-cho" />`). Giữ **hàm/biểu thức đã phân tích** chứ không giữ kết quả đã tính khi kết quả còn phụ thuộc điều khiển khác (n, miền…). Test mẫu: `tests/unit/giu-hinh-cac-o.test.tsx`.
- **Khung kết quả treo, trang không nhảy**: giữ bố cục của `Demo` (kết quả trên, ô nhập dưới). `KhungCho` và `KetQuaCho` tự giữ chiều cao lớn nhất đã hiện (`useGiuChieuCao`), không co lại khi kết quả nhỏ đi. Hình/bảng có chiều cao đổi theo nội dung gõ vào thì đặt `cao_giu_cho` (chiều cao giữ chỗ từ đầu, ví dụ `"17rem"` cho bảng chân trị 3 biến) và với bảng dài thêm `cuon` (vượt trần thì cuộn bên trong khung, tiêu đề cột dính). Hàng nút ký hiệu và gợi ý chiếm trọn một hàng ngay dưới ô nhập. Test mẫu: `tests/unit/vung-treo.test.tsx`.
- **Id duy nhất trên toàn trang**: mỗi minh hoạ là một island Preact, một trang có thể có nhiều minh hoạ và nhiều bản của cùng một minh hoạ. Mọi id trong thành phần tương tác (cặp `<label for>`/ô nhập, `aria-labelledby`, `aria-describedby`, `aria-controls`, id của `marker`/`clipPath`/`mask`/gradient SVG dùng qua `url(#…)`) lấy từ hook của lõi `useIdTT('ten-goi-nho')` (`import { useIdTT } from '…/core'`), mỗi id một lần gọi hoặc ghép hậu tố sau id của hook (`` `${id}-c${i}` ``). Cấm: id cứng (`id="mui"`, `url(#mui)`), id dựng từ props/kích thước (`` `clip-${width}` ``), gọi `useId` của Preact trực tiếp. Test `tests/unit/id-cung.test.ts` dò các mẫu này trong `src/components/tuong-tac/`; `tests/unit/island-id.test.tsx` kiểm qua đúng renderer của trang; `npm run kiem-tra-id-trung` quét bản build (CI). Id ổn định giữa SSR và hydrate nhờ renderer Preact riêng (`src/lib/island/`, đăng ký trong `astro.config.mjs`) gắn số thứ tự island vào useId.
- Công thức dòng dài (≥ 50 ký tự TeX) tự được bọc trong khung cuộn ngang (`src/lib/rehype-cong-thuc-dai.mjs`); bảng trong bài cũng tự cuộn. Không cần chèn thủ công.

## 8. Tiến độ và ôn tập

- Tiến độ lưu trong `localStorage` khoá `math-tien-do` (`src/lib/progress.ts`): trạng thái bài (`dang-hoc`/`da-hoc`), kết quả từng bài tập (id `mon/chuong/bai#bt-n`, câu Thực chiến `de-thi:<mon>/tc-NNNN`), thẻ ôn tập. `VERSION` 2 đổi khoá câu Thực chiến cũ theo `src/lib/doi-id-thuc-chien.json` (khoá là dạng băm `bamId` của id cũ, để JS của trang không chứa thông tin đề).
- Ôn tập ngắt quãng: `src/lib/srs.ts` (SM-2). Trang `/on-tap/` mới liệt kê thẻ đến hạn; chế độ ôn theo thẻ là việc sau.
- Đổi cấu trúc dữ liệu: tăng `VERSION`, viết `migrate()` có test.

## 9. Quyền riêng tư và bản quyền

Repo công khai. Script kiểm tra báo lỗi nếu có:
- địa chỉ email của bất kỳ ai;
- đường dẫn tuyệt đối trên máy (thư mục người dùng của macOS, Linux, Windows);
- liên kết Google Drive/Docs ở bất kỳ đâu;
- chữ hiển thị (bài học, câu Thực chiến, thành phần `tuong-tac/`) nhắc thông tin đề: năm học, học kỳ, giữa/cuối kỳ kèm năm, mã đề, "câu 3a đề…". Viết "câu Thực chiến" thay vào.

Không ghi tên riêng của người khác (tác giả bài giảng nội bộ, người chia sẻ…) ngoài tên file tài liệu. Nội dung bài học là tự soạn; đề thi thuộc về đơn vị ra đề.

## 10. Git

- Nhánh làm việc riêng, commit nhỏ, thông điệp tiếng Việt rõ ràng; mở pull request vào `main`, CI (lint, check, kiểm tra nội dung, test, build, e2e) phải xanh.
- Không commit `dist/`, `node_modules/`, file Drive gốc.

## 11. Nhật ký thay đổi (phá vỡ tương thích)

- 2026-12-06: danh mục nguồn chuyển từ một file `tai-lieu.yaml` sang gộp mọi file `src/content/nguon/*.yaml` (mỗi môn một file, id có tiền tố môn). `tai-lieu.yaml` vẫn dùng được cho mục dùng chung (phải ghi `mon`). Trường mới bắt buộc: `so_huu`.
- 2026-12-06: (quyết định của chủ dự án) câu từ đề thi chỉ mang mác "Thực chiến", không lưu/hiển thị thông tin đề; id tự sinh bằng `npm run them-thuc-chien` (`cau-thi/<mon>/tc-NNNN.mdx`, `de-thi/<mon>/bo-NNN.yaml`); đề thành bộ luyện ẩn danh "Bộ luyện N". Schema mới: câu chỉ bắt buộc `bai`, `muc` (+ đề, lời giải); bỏ `de_thi`, `so_cau`, `y`, `trang`; bộ luyện bỏ `mon`, `loai_ky_thi`, `nam_hoc`, `hoc_ky`, `ma_de`, `tai_lieu`. Dữ liệu cũ: `npm run chuyen-doi-thuc-chien`. Tiến độ người học v2 (đổi khoá theo bản đồ id).
- 2026-12-06: test e2e của khung dùng dữ liệu fixture riêng `tests/fixtures/noi-dung` (môn `e2e-mau`, chỉ có khi `NOI_DUNG_THU=1`), không dựa vào nội dung thật; `npm run test:e2e` tự build vào `dist-e2e/`.
- 2026-12-06: thư mục thành phần riêng của môn thống nhất là `src/components/tuong-tac/<mon>/` (theo cách worker Giải tích 1 đã dùng), thay cho `src/components/mon/<mon>/` ghi trong bản nháp trước.
- 2026-12-06: thanh mục lục bài học (mục 3). Id neo của đầu mục đổi từ dạng có dấu do Astro sinh (`#bài-tập`, công thức trong đầu mục làm id dài và đổi theo phiên bản KaTeX) sang dạng không dấu ổn định (`#bai-tap`). Trong repo không có liên kết nào tới id cũ; không cần sửa bài.
- 2026-12-06: (quyết định của chủ dự án) cấm liên kết Google Drive/Docs ở mọi nơi trong repo, kể cả `lien_ket` của file chủ dự án; script kiểm tra báo lỗi. Thêm quy tắc chữ hiển thị không nhắc thông tin đề (mục 9).
- 2026-12-07: id trong thành phần tương tác lấy từ `useIdTT` của lõi (mục 7), không dùng id cứng hay `useId` trực tiếp; renderer Preact của trang thay bằng `src/lib/island/tich-hop.ts` (bọc `@astrojs/preact`) để useId không trùng giữa các island. Thành phần cũ đã được thay; thành phần mới phải theo (test `id-cung` báo lỗi).

## 12. Hệ thiết kế (giao diện bài học)

Kiểu dùng chung nằm ở `src/styles/global.css`, dựng theo nguyên tắc của Human Interface Guidelines áp dụng cho web: phân cấp bằng cỡ và độ đậm chữ, cột đọc vừa mắt, nhịp khoảng cách bội số 4px, màu ngữ nghĩa (một màu một nghĩa), tương phản AA ở cả hai giao diện, vùng chạm đủ lớn, chuyển động ngắn và tắt được. Phông là ngăn xếp phông hệ thống.

### Token (biến CSS trên `:root`)

| Nhóm | Token | Ghi chú |
|---|---|---|
| Nền | `--nen` (trang), `--nen-hop` (thẻ, hộp, minh hoạ), `--nen-2` (ô số liệu, mã) | |
| Chữ | `--chu`, `--chu-nhat` (chữ phụ, vẫn ≥ 4,5:1) | |
| Đường kẻ | `--vien` (phân cách), `--vien-dieu-khien` (ô nhập, nút, ≥ 3:1), `--nhat` (nét phụ đồ thị, ≥ 3:1) | |
| Ngữ nghĩa | `--chinh` (nhấn, liên kết), `--tren-chinh` (chữ trên nền `--chinh`/`--tot`/`--xau`/`--phu`), `--tot` (đúng), `--xau` (sai), `--phu`, `--nhan` (màu thứ hai, ba của đồ thị), `--vong-focus` | Đừng tô chữ `#fff` trên nền token: dùng `--tren-chinh`. |
| Loại khối | `--mau-dinh-nghia`, `--mau-dinh-ly` (cả Tính chất, Hệ quả), `--mau-vi-du`, `--mau-luu-y`, `--mau-sai-lam`, `--mau-thuc-chien`, `--mau-cong-thuc` | |
| Chữ | `--font`, `--font-mono`, `--co-chu-nho` 13px, `--co-chu-phu` 15px, `--co-chu` 17px, `--co-h3`, `--co-h2`, `--co-h1`, `--dong-chu` | Không dùng cỡ nhỏ hơn 13px cho chữ đọc. |
| Khoảng cách | `--k-1` … `--k-8` = 4, 8, 12, 16, 24, 32, 48, 64px | |
| Bán kính, bóng | `--bo-nho` 6px, `--bo` 10px, `--bo-lon` 14px, `--bo-tron`; `--bong-the`, `--bong-noi` | Bóng rất nhẹ; không dùng hiệu ứng kính mờ cho nội dung đọc. |
| Bố cục | `--rong-doc` (cột đọc 44rem), `--cham` 44px (điều khiển chính), `--cham-nho` (36px, lên 44px trên màn cảm ứng) | |
| Chuyển động | `--chuyen-dong` (200ms) | Bọc trong `@media (prefers-reduced-motion: no-preference)`. |

- Mỗi token màu khai báo **một lần** dạng `--ten: light-dark(<sáng>, <tối>)`. Thêm token chữ mới thì thêm vào `tests/unit/tuong-phan.test.ts` (kiểm AA cả hai giao diện).
- Không đổi tên token đã có: thành phần tương tác của các môn đọc thẳng `--chinh`, `--nen`… nên hưởng theo khi đổi giá trị.
- Thành phần mới: chỉ dùng token, không viết mã màu cứng (trừ bảng màu phân loại cố định như màu các lớp trong một phân hoạch, khi đó tự kiểm tương phản).

### Trang ẩn khỏi bản công khai

Trang "Đồ thị kiến thức" (`/lo-trinh/do-thi/`) và "Thành phần" (`/thanh-phan/`, mẫu thành phần cho người viết) không dành cho người học: mã ở `src/trang-an/`, **chỉ dựng khi `npm run dev`** (gõ thẳng đường dẫn), không có trong bản build công khai và không có liên kết nào trỏ tới. Bật lại hẳn (dựng trang, hiện mục trên thanh điều hướng và liên kết ở trang chủ): biến môi trường `HIEN_TRANG_AN=1` lúc build/dev (`src/lib/trang-an.ts`). Đừng thêm liên kết cứng tới hai trang này.

### Giao diện sáng/tối

Một cơ chế: `:root { color-scheme: light dark }` theo hệ thống; người học chọn ở nhóm nút trên đầu trang (Theo hệ thống / Sáng / Tối) thì `<html data-theme="light|dark">` ghi đè. Lựa chọn lưu ở `localStorage` khoá `math-giao-dien` (`src/lib/giao-dien.ts`), áp dụng bằng script chạy sớm trong `<head>` nên không nháy sai màu. Thành phần không cần biết đang ở giao diện nào; nếu thật cần (vẽ canvas), đọc `getComputedStyle(document.documentElement).getPropertyValue('--chinh')` lúc vẽ.

### Các khối trình bày (bài viết không phải làm gì thêm)

- **Đầu bài** (tự sinh): môn › chương, nút Bài trước/Bài sau, tiêu đề, `mo_ta`, chip độ khó, thời lượng (`thoi_luong`), ngày cập nhật, trạng thái học, "Cần học trước".
- **Hộp** `<DinhNghia> <DinhLy> <TinhChat> <HeQua> <ViDu> <LuuY> <SaiLam>` và khung `<CongThuc>` (danh sách công thức, mục 3): nhãn loại nhỏ có màu, `tieu_de` hiện như tiêu đề in đậm cạnh nhãn (viết ngắn, không cần ngoặc). `<ViDu>` tự đánh số "Ví dụ 1, 2…" theo thứ tự trong bài.
- **Thẻ bài tập** `<BaiTap>`: tự đánh số "Bài tập 1, 2…", mức độ hiện bằng chữ kèm thang 4 vạch. Câu Thực chiến trong bài: "Thực chiến 1, 2…". Số do plugin `src/lib/rehype-danh-so.ts` điền; muốn số khác thì ghi `so="…"` (hiếm khi cần). Số không phải id: thêm, bớt bài tập làm đổi số nhưng không đổi `id`.
- **Lời giải** `<LoiGiai>`: nút "Hiện/Ẩn lời giải" cao 44px, có `aria-expanded`, mở mượt (tắt khi giảm chuyển động), chạy cả khi không có JavaScript.
- **Minh hoạ** dựng bằng `Demo` của lõi: khung bề mặt nâng, nhãn nhỏ "Tương tác" trên tiêu đề.
- **Cuối bài** (tự sinh): nút Đánh dấu đã học, "Bài này mở đường cho", thẻ Bài trước / Bài sau.

### Tab trong mục dài (tự sinh)

Để người học không bị ngợp, các mục dài được chia thành tab lúc build (`src/lib/rehype-chia-tab.ts`), bài viết không phải sửa:

| Mục | Chia theo | Điều kiện |
|---|---|---|
| `## Bài tập` | mức độ (`muc` của `<BaiTap>`), nhãn kèm số bài | mục chỉ gồm các `<BaiTap>`, ≥ 3 bài, ≥ 2 mức |
| `## Ví dụ` | từng `<ViDu>` ("Ví dụ 1, 2…") | ≥ 3 ví dụ |
| `## Định nghĩa` | mục con `###` (nhãn là chữ của đầu mục) | ≥ 3 mục con |
| `## Thực chiến` | từng câu ("Câu 1, 2…", `ThucChien.astro`) | ≥ 3 câu |

- Đoạn đứng trước phần tử đầu tiên của mục (mở đầu, hộp định nghĩa chung) luôn hiện ở trên thanh tab. Muốn một mục **không** bị chia: chèn một đoạn văn hoặc `###` xen giữa các `<BaiTap>` (mục Bài tập), hoặc viết ít hơn 3 phần tử.
- Không có JavaScript hoặc khi in: mọi phần tử hiện đầy đủ. Có nút "Hiện tất cả" để đọc một mạch, nút "Tiếp: …" cuối mỗi ô.
- Id neo không đổi; liên kết sâu (`#bt-3`, `#ten-muc-con`) và thanh mục lục tự mở đúng tab. Tab đang chọn được nhớ theo bài (`localStorage` khoá `math-tab`).
- Bộ điều khiển phía trình duyệt: `src/lib/tab.ts` (WAI-ARIA tablist, mũi tên trái/phải, Home/End). Ô ẩn bằng `hidden`: trạng thái bên trong (lời giải đang mở, đáp số đã nhập, minh hoạ) không mất khi chuyển tab.
