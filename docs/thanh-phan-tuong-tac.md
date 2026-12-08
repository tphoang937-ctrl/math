# Thư viện thành phần tương tác

Xem chạy thật ở trang `/thanh-phan/` (chỉ có khi `npm run dev`, không có trong bản build công khai; mã ở `src/trang-an/thanh-phan.astro`). Mọi thành phần dưới đây dùng trực tiếp trong MDX bài học, **không cần import** (đăng ký tại `src/components/mdx/co-ban.ts`).

## 1. Minh hoạ dựng sẵn

| Thẻ MDX | Props | Preset (`preset=`) |
|---|---|---|
| `<GioiHanHamSo>` | `preset`, `presets` (mảng id cho phép chọn) | `lo-hong`, `sinx-x`, `nhay`, `dau`, `dao-dong`, `vo-cuc`, `can` |
| `<EpsilonDelta>` | `preset`, `presets` | `tuyen-tinh`, `binh-phuong`, `lo-hong`, `sinx-x`, `nhay` |
| `<GioiHanDaySo>` | `preset`, `presets` | `mot-chia-n`, `dan-dau`, `n-chia-n1`, `so-e`, `sin-n-chia-n`, `phan-ky` |
| `<CatTuyenTiepTuyen>` | `preset`, `presets` | `x2`, `x3`, `sin`, `exp`, `abs` |
| `<TongRiemann>` | `preset`, `presets` | `x2`, `sin`, `exp`, `bac3`, `nua-tron` |
| `<BienDoiTuyenTinh>` | `preset` | `dong-nhat`, `quay-90`, `quay-30`, `truot`, `co-gian`, `doi-xung`, `chieu`, `doi-xung-2-1` |
| `<PhanPhoiNhiThuc>` | `n`, `p` | – |

Preset nằm ở `src/lib/math/presets.ts`. Thêm preset: ghi đúng giá trị chính xác (giới hạn, δ theo ε, N theo ε, đạo hàm, tích phân); `tests/unit/presets.test.ts` tự kiểm tra bằng số. Viết/chạy test trước khi thêm (TDD).

## 2. Đồ thị tổng quát `<DoThiHam>`

```mdx
<DoThiHam
  bieu_thuc={["a*sin(b*x)", "a"]}
  tham_so={{ a: { min: 0, max: 2, value: 1 }, b: { min: 0.5, max: 3, value: 1, label: "tần số b" } }}
  x={[-6, 6]} y={[-3, 3]}
  diem                      {/* điểm kéo thả bám theo đồ thị thứ nhất */}
  tieu_de="y = a·sin(bx)"
  ghi_chu="Kéo thanh trượt để đổi biên độ và tần số."
/>
```

Cú pháp biểu thức (`src/lib/expr.ts`): `+ - * / ^`, so sánh `< <= > >= == !=`, `&& ||`, điều kiện `c ? a : b` (hàm từng khúc), hàm `sin cos tan cot asin acos atan sinh cosh tanh exp ln log log2 sqrt cbrt abs sign floor ceil round min max pow`, hằng `pi e`. Phải viết dấu nhân: `2*x`.

## 3. Bài tập và trình bày

| Thẻ | Props | Ghi chú |
|---|---|---|
| `<BaiTap>` | `id` (bắt buộc), `muc` (bắt buộc: `nhan-biet`/`thong-hieu`/`van-dung`/`van-dung-cao`), `tieu_de` | Phải chứa `<LoiGiai>` |
| `<LoiGiai>` | `ghi_chu` | Nút bật/tắt, ẩn mặc định; có nút tự đánh giá khi bài không chấm tự động |
| `<DapSo>` | `gia_tri` (chuỗi/số hoặc mảng), `sai_so` (tương đối, mặc định 1e-6), `don_vi`, `ky_hieu` (`dap-so` mặc định, `phan-so`, `khong`) | Nhận `1/2`, `0,5`, `sqrt(2)`, `pi/4`, `√2`, `π`. Dưới ô có hàng nút / − √ π ^ ( ); `ky_hieu="phan-so"` chỉ còn / −, `"khong"` ẩn hàng nút |
| `<TracNghiem>` | `lua_chon` (mảng chuỗi), `dung` (chỉ số từ 0) | |
| `<CacBuoc tieu_de>` + `<Buoc>` | | Hiện từng bước, có nút "Bước tiếp" |
| `<DinhNghia> <DinhLy> <TinhChat> <HeQua> <ViDu> <LuuY> <SaiLam>` | `tieu_de` | Hộp nội dung |
| `<LienKetBai id="mon/chuong/bai">` | nội dung tuỳ chọn | Build lỗi nếu id không có |
| `<ThucChien />` | `bai` (mặc định bài hiện tại) | Câu thi gắn với bài |

## 4. Viết minh hoạ mới

Công thức trong minh hoạ: `<Tex tex="\frac{a}{b}" />` (dòng) hoặc `<Tex tex="…" display />` (khối, tự cuộn ngang), import từ `src/components/tuong-tac/core`; prop `class` để thêm lớp riêng của môn.

Khối lõi (`src/components/tuong-tac/core`, Preact, SVG):

- `<Plot x={[a,b]} y={[c,d]} label="…">` – khung toạ độ; con bên trong dùng toạ độ toán qua `usePlot()`.
- `<FunctionGraph f={fn} tone domain samples dashed>` – tự ngắt tại bước nhảy/tiệm cận (`samplePath`).
- `<Point x y hollow tone label>`, `<Segment from to>`, `<Line x0 y0 m>`, `<HBand y0 y1>`, `<VBand x0 x1>`, `<Polygon points>`, `<Arrow from to>`, `<Label>`.
- `<DraggablePoint x y onChange constrain step label>` – kéo bằng chuột/cảm ứng và **bàn phím** (mũi tên, Shift để nhanh). `constrain` dùng để bám trục hoặc bám đồ thị: `constrain={(x) => [x, f(x)]}`.
- Điều khiển: `<Slider label value min max step log format onChange>`, `<Select>`, `<Toggle>`, `<NumberInput>`, khung `<Demo title controls readout note>`.
- Ô nhập biểu thức: `<BanPhimKyHieu ky_hieu={BO_KY_HIEU.logic} o_nhap={ref} nhac_go_tat />` đặt dưới ô (input/textarea có `ref`). Bấm nút chèn ký hiệu tại con trỏ (thay vùng chọn), giữ focus ở ô, phát sự kiện `input` nên `onInput` của ô chạy như khi gõ; nút không lấy focus, cao ≥ 40px (44px trên màn cảm ứng), tự xuống dòng. `o_nhap` nhận mảng ref khi nhiều ô dùng chung một hàng nút (chèn vào ô được focus gần nhất). Bộ dựng sẵn `BO_KY_HIEU`: `logic`, `boole`, `tapHop`, `khoang`, `dieuKien` (cú pháp `src/lib/expr.ts`: `<=`, `==`, `&&`, `mod()`…), `dapSo`, `phanSo`; ký hiệu lẻ trong `KY_HIEU` (`{ nhan, chen, ten, con_tro?, go_tat? }`) để tự ghép. `nhac_go_tat` thêm một dòng nhỏ "Có thể gõ tắt: …" lấy từ `go_tat`, thay cho chú thích "Gõ: …" dài.
- Gõ dở biểu thức: `const { giaTri, dangCho } = useHopLeGanNhat(hopLe ? giaTriMoi : null)` trả giá trị hợp lệ gần nhất; bọc hình trong `<KhungCho dang_cho={dangCho}>` (mờ + nhãn chờ phủ lên, không đổi kích thước; prop `loi` để ghi luôn lý do trên nhãn) và `readout` trong `<KetQuaCho dang_cho loi co_hinh_cu>` (thông báo dịu chồng lên kết quả cũ đang giữ chỗ). Chưa từng hợp lệ: vẽ hình rỗng cùng cỡ hoặc `<div class="tt-giu-cho" />`. Hai khung tự giữ chiều cao lớn nhất đã hiện (`useGiuChieuCao`); `KhungCho` có thêm `cao_giu_cho` (chiều cao đặt sẵn từ đầu) và `cuon` (vượt trần thì cuộn bên trong, tiêu đề bảng dính).
- Id phần tử (`for` của nhãn, `aria-labelledby`/`-describedby`, `id` của marker/clipPath/mask/gradient SVG dùng qua `url(#…)`): `const id = useIdTT('mui')` của lõi, mỗi id một lần gọi (hoặc ghép hậu tố `${id}-c${i}`). Không viết id cứng (`id="mui"`, `url(#mui)`), không dựng id từ props hay kích thước (`clip-${width}`), không gọi `useId` trực tiếp: hai bản của cùng minh hoạ trên một trang sẽ trùng id. Test `tests/unit/id-cung.test.ts` dò các mẫu này.
- Hoạt ảnh: `const player = usePlayer({ duration, steps })` + `<PlayerControls player stepped />`; `player.t` chạy 0 → 1, `player.step` khi chia bước; tôn trọng `prefers-reduced-motion`.
- Màu (`tone`): `chinh`, `phu`, `tot`, `xau`, `nhan`, `nhat` – tự đổi theo chế độ sáng/tối.

Quy trình (TDD):

1. Viết logic thuần trong `src/lib/math/*.ts` và test trong `tests/unit/` trước (ví dụ `findDeltaMax`, `riemannSum`).
2. Viết test thành phần (`@testing-library/preact`, môi trường jsdom) – xem `tests/unit/components.test.tsx`.
3. Viết TSX trong `src/components/tuong-tac/demos/`, chỉ nhận props tuần tự hoá được (số, chuỗi, mảng, object), hàm truyền dạng chuỗi biểu thức.
4. Bọc `.astro` trong `src/components/mdx/` (`<C client:visible {...props} />` trong `<div class="tt-dao" data-thanh-phan="Ten">`), đăng ký trong `co-ban.ts`, thêm vào trang `/thanh-phan/` (`src/trang-an/thanh-phan.astro`) và bảng ở trên.
5. Thêm kiểm tra e2e nếu minh hoạ có tương tác quan trọng.

Thành phần chỉ một môn dùng: đặt ở `src/components/tuong-tac/<mon>/` và import trực tiếp trong MDX (xem AGENTS.md).
