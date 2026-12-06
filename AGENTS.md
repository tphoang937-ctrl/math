# Hướng dẫn cho agent (và người) viết nội dung

Repo này là khung tự học toán: trang tĩnh Astro, bài viết bằng MDX, công thức KaTeX, minh hoạ tương tác bằng Preact. Đọc hết file này trước khi thêm hay sửa nội dung. Ngôn ngữ nội dung và giao diện là tiếng Việt, thuật ngữ theo giáo trình đại học Việt Nam.

## 0. Mức ổn định của khung

| Phần | Trạng thái | Ghi chú |
|---|---|---|
| Thứ tự 7 mục của bài học (mục 3) | **Ổn định** | Không đổi. |
| Frontmatter bài học: `mo_ta`, `thoi_luong`, `nguon[{tai_lieu, vi_tri}]`, `cap_nhat` | **Ổn định** | |
| Cấu trúc lộ trình `src/content/mon/<mon>.yaml` (`chuong[].bai[]`, `do_kho`, `tien_quyet`) | **Ổn định** | |
| `<BaiTap id muc>`, `<LoiGiai>`, `<DapSo gia_tri sai_so don_vi>`, `<TracNghiem lua_chon dung>` | **Ổn định** | |
| `<ThucChien />`, mô hình đề thi / câu thi (mục 6) | **Ổn định** | |
| Hộp nội dung `<DinhNghia> <DinhLy> <TinhChat> <HeQua> <ViDu> <LuuY> <SaiLam>` (prop `tieu_de`) | **Ổn định** | |
| `<CacBuoc>/<Buoc>`, `<LienKetBai id>` | **Ổn định** | |
| Danh mục nguồn `src/content/nguon/<mon>.yaml` (mục 5) | **Ổn định** | |
| Minh hoạ dựng sẵn (`<GioiHanHamSo>` …) và `preset` của chúng | Ổn định về tên; có thể **thêm** preset/props | Không xoá preset đã dùng. |
| Thư viện lõi `src/components/tuong-tac/core` | Có thể mở rộng | Đổi chữ ký hàm sẽ ghi ở mục 11. |
| Giao diện, CSS, trang tổng quan | Có thể đổi | Không ảnh hưởng nội dung. |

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
npm run kiem-tra-noi-dung   # kiểm tra quy ước nội dung (lộ trình, mẫu bài, bài tập, câu thi, quyền riêng tư)
npm run lint && npm run check
npm test                    # test đơn vị (vitest)
npm run build && npm run test:e2e   # test đầu-cuối trên bản build (Playwright, dùng Chrome có sẵn)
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
6. `## Thực chiến` – chỉ chứa `<ThucChien />` (tự lấy câu thi gắn với bài, mục 6).
7. `## Sai lầm thường gặp` – `<SaiLam>`.

Mục "Nguồn tham khảo" do trang tự sinh từ frontmatter `nguon`.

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
- `so_huu: chu-du-an` – file của chính chủ dự án: được ghi `lien_ket` (URL Drive).
  `so_huu: chia-se` – thư viện người khác chia sẻ: **chỉ ghi tên file và môn**, không ghi liên kết hay ID thư mục.
- Liên kết Drive chỉ được xuất hiện trong `src/content/nguon/`.
- Bài học trích nguồn qua frontmatter: `nguon: [{ tai_lieu: <id>, vi_tri: "Chương 2, §2.1, tr. 35–42" }]`.
- Danh mục Drive chi tiết (`DANH-MUC-DRIVE.md`) nằm **ngoài repo**, do chủ dự án cung cấp. Khi có: thay các mục `giu-cho-*` trong `tai-lieu.yaml` bằng mục thật trong `<mon>.yaml`, cập nhật `nguon` của bài, và điều chỉnh lộ trình theo mục lục giáo trình.

## 6. Đề thi và mục "Thực chiến"

Đề thi không để phí: từng câu được gõ lại (không commit PDF gốc) và gắn vào đúng bài học nó kiểm tra.

- Đề: `src/content/de-thi/<mon>/<id-de>.yaml`
  ```yaml
  mon: cau-truc-roi-rac
  loai_ky_thi: cuoi-ky        # giua-ky | cuoi-ky | kiem-tra | khac
  nam_hoc: 2024-2025
  hoc_ky: 2                   # tuỳ chọn: 1 | 2 | 3 (hè)
  ma_de: "02"                 # tuỳ chọn
  thoi_gian: 90               # tuỳ chọn, phút
  tai_lieu: cau-truc-roi-rac-de-ck-2024-2025   # id trong danh mục nguồn (tên file đề gốc, liên kết nếu được phép)
  giu_cho: false
  ```
  Đặt tên id đề: `<gk|ck>-<nam-hoc>-hk<k>-<ma-de>`, ví dụ `ck-2024-2025-hk2-02`.
- Bắt buộc: `mon`, `loai_ky_thi`, `nam_hoc`, `tai_lieu`. **Thông tin không có trên bản gốc thì bỏ trống, không suy đoán**: `hoc_ky`, `ma_de`, `thoi_gian` là tuỳ chọn. Nhãn nguồn tự bỏ phần thiếu (không in giá trị giả); đề không ghi thời gian thì trang luyện đề đếm xuôi, người học có thể tự đặt số phút.
- Id của đề thiếu thông tin: **bỏ hẳn phần không rõ** khỏi id, ví dụ `gk-2023-2024` (không rõ học kỳ, mã đề) thay vì `gk-2023-2024-hk1-01`; `ck-2024-2025-hk2` khi chỉ thiếu mã đề. Trùng id thì thêm hậu tố chữ `a`, `b`… (`gk-2023-2024a`, `gk-2023-2024b`).
- Câu: `src/content/cau-thi/<mon>/<id-de>/cau-NN.mdx`
  ```mdx
  ---
  de_thi: cau-truc-roi-rac/ck-2024-2025-hk2-02
  so_cau: 3
  y: a                       # tuỳ chọn, khi tách câu con
  diem: 1.5                  # nếu đề ghi
  trang: "tr. 1"             # tuỳ chọn
  bai: [cau-truc-roi-rac/dem/hoan-vi-to-hop]   # ≥ 1 bài; một câu có thể thuộc nhiều bài
  muc: van-dung
  loai_loi_giai: tu-soan     # tu-soan (agent/người học soạn) | chinh-thuc (đáp án của đơn vị ra đề)
  ---

  Đề bài gõ lại nguyên văn (LaTeX cho công thức).

  <LoiGiai>

  Lời giải đầy đủ từng bước.

  </LoiGiai>
  ```
- Nhãn nguồn hiển thị tự sinh: "Cuối kỳ Cấu trúc rời rạc HK2 2024-2025, đề 02, câu 3". Lời giải `tu-soan` tự có dòng "Lời giải tự soạn (không phải đáp án chính thức…)".
- Trong bài học, mục `## Thực chiến` chỉ cần `<ThucChien />`: câu được xếp từ dễ tới khó.
- Trang `/de-thi/<mon>/<id-de>/` ghép các câu thành đề trọn vẹn, có đồng hồ (đếm ngược theo `thoi_gian`, hoặc đếm xuôi khi đề không ghi).

### Quy trình tách đề (cho lượt sinh hàng loạt)

1. Lấy đề từ danh mục Drive; thêm mục nguồn `loai: de-thi` vào `src/content/nguon/<mon>.yaml` (chỉ ghi liên kết nếu file của chủ dự án).
2. Tạo file đề `.yaml` như trên.
3. Với từng câu (tách câu con `y` nếu các ý kiểm tra bài khác nhau): gõ lại đề nguyên văn, xác định bài học kiểm tra (`bai`), mức độ (`muc`), điểm.
4. Soạn lời giải đầy đủ từng bước, đặt `loai_loi_giai: tu-soan`. Chỉ dùng `chinh-thuc` khi chép đáp án do đơn vị ra đề công bố, và ghi nguồn đáp án.
5. Nếu câu kiểm tra một bài chưa có trong lộ trình: báo worker sở hữu môn đó thêm bài, không tự sửa file lộ trình của môn khác.
6. Chạy `npm run kiem-tra-noi-dung`: báo lỗi khi câu thiếu nguồn, thiếu lời giải, thiếu mức độ hoặc không gắn bài nào.
7. Dữ liệu chưa có đề thật thì ghi `giu_cho: true` ở cả đề và câu (hiện nhãn GIỮ CHỖ).

## 7. Thành phần tương tác

Xem `docs/thanh-phan-tuong-tac.md` (cách dùng, props, cách viết minh hoạ mới) và trang `/thanh-phan/` (chạy thật). Tóm tắt:

- Dùng ngay trong MDX, không cần import: `<DoThiHam>`, `<GioiHanHamSo>`, `<EpsilonDelta>`, `<GioiHanDaySo>`, `<CatTuyenTiepTuyen>`, `<TongRiemann>`, `<BienDoiTuyenTinh>`, `<PhanPhoiNhiThuc>`.
- Hàm số truyền dưới dạng **chuỗi biểu thức** (`"sin(x)/x"`, `"x < 1 ? x : x + 1"`), vì props phải tuần tự hoá được. Cú pháp: `src/lib/expr.ts`.
- Minh hoạ mới: viết TSX trong `src/components/tuong-tac/demos/` từ các khối lõi (`Plot`, `FunctionGraph`, `DraggablePoint`, `Slider`, `usePlayer`…), viết test trước, bọc `.astro` trong `src/components/mdx/`, đăng ký trong `src/components/mdx/co-ban.ts`.

## 8. Tiến độ và ôn tập

- Tiến độ lưu trong `localStorage` khoá `math-tien-do` (`src/lib/progress.ts`): trạng thái bài (`dang-hoc`/`da-hoc`), kết quả từng bài tập (id `mon/chuong/bai#bt-n`, câu thi `de-thi:<id-cau>`), thẻ ôn tập.
- Ôn tập ngắt quãng: `src/lib/srs.ts` (SM-2). Trang `/on-tap/` mới liệt kê thẻ đến hạn; chế độ ôn theo thẻ là việc sau.
- Đổi cấu trúc dữ liệu: tăng `VERSION`, viết `migrate()` có test.

## 9. Quyền riêng tư và bản quyền

Repo công khai. Script kiểm tra báo lỗi nếu có:
- địa chỉ email của bất kỳ ai;
- đường dẫn tuyệt đối trên máy (thư mục người dùng của macOS, Linux, Windows);
- liên kết Drive ngoài danh mục nguồn, hoặc liên kết cho tài liệu không thuộc chủ dự án.

Không ghi tên riêng của người khác (tác giả bài giảng nội bộ, người chia sẻ…) ngoài tên file tài liệu. Nội dung bài học là tự soạn; đề thi thuộc về đơn vị ra đề.

## 10. Git

- Nhánh làm việc riêng, commit nhỏ, thông điệp tiếng Việt rõ ràng; mở pull request vào `main`, CI (lint, check, kiểm tra nội dung, test, build, e2e) phải xanh.
- Không commit `dist/`, `node_modules/`, file Drive gốc.

## 11. Nhật ký thay đổi (phá vỡ tương thích)

- 2026-12-06: danh mục nguồn chuyển từ một file `tai-lieu.yaml` sang gộp mọi file `src/content/nguon/*.yaml` (mỗi môn một file, id có tiền tố môn). `tai-lieu.yaml` vẫn dùng được cho mục dùng chung (phải ghi `mon`). Trường mới bắt buộc: `so_huu`.
- 2026-12-06: thư mục thành phần riêng của môn thống nhất là `src/components/tuong-tac/<mon>/` (theo cách worker Giải tích 1 đã dùng), thay cho `src/components/mon/<mon>/` ghi trong bản nháp trước.
