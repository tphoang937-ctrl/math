# math – Tự học toán có trực quan và tương tác

Khung hệ thống tự học toán bậc đại học (định hướng Khoa học dữ liệu): lộ trình môn → chương → bài, đồ thị phụ thuộc giữa các bài, mẫu bài học thống nhất, minh hoạ kéo thả được, bài tập tự kiểm có lời giải từng bước, mục "Thực chiến" từ đề thi, theo dõi tiến độ trên trình duyệt.

Trang: <https://tphoang937-ctrl.github.io/math/>

## Chạy trên máy

```sh
npm install
npm run dev        # mở http://localhost:4321/math/
```

Cần Node ≥ 22.18. Mọi phụ thuộc nằm trong dự án.

| Lệnh | Việc |
|---|---|
| `npm run build` / `npm run preview` | Build tĩnh ra `dist/` và xem thử |
| `npm run kiem-tra-noi-dung` | Kiểm tra quy ước nội dung |
| `npm run lint`, `npm run check` | ESLint, kiểm tra kiểu Astro/TypeScript |
| `npm test` | Test đơn vị (Vitest) |
| `npm run test:e2e` | Test đầu-cuối trên bản build (Playwright, dùng Chrome có sẵn trên máy) |
| `npm run chup-anh` | Chụp ảnh màn hình các bài mẫu vào `docs/anh-chup/` |
| `npm run verify` | Kiểm tra nội dung + lint + check + test + build |

## Công nghệ và lý do

- **Astro 7** (trang tĩnh): bài viết bằng **MDX**, content collections có lược đồ (zod) bắt lỗi frontmatter ngay khi build, xuất HTML tĩnh nên nhẹ và đưa lên GitHub Pages trực tiếp. Kiến trúc "đảo" (islands) chỉ nạp JavaScript cho phần tương tác, phần chữ là HTML thuần.
- **Preact** cho minh hoạ tương tác: API như React nhưng nhỏ (~4 KB); đồ thị vẽ bằng **SVG** tự viết (thư viện lõi trong `src/components/tuong-tac/core`), kiểm soát hoàn toàn kéo thả, bàn phím, chế độ tối và kiểm thử được.
- **KaTeX** (remark-math + rehype-katex) render công thức lúc build: không tốn JS phía trình duyệt.
- **dagre** bố trí đồ thị phụ thuộc lúc build.
- **Vitest + Testing Library** cho logic và thành phần, **Playwright** cho trang thật.

## Cấu trúc thư mục

```
src/
  content/
    mon/<mon>.yaml                 lộ trình: chương → bài, độ khó, tiên quyết
    bai/<mon>/<chuong>/<bai>.mdx   nội dung bài học
    nguon/<mon>.yaml, tai-lieu.yaml  danh mục tài liệu Drive (chỉ tên/liên kết)
    de-thi/<mon>/<de>.yaml         thông tin đề thi
    cau-thi/<mon>/<de>/cau-NN.mdx  từng câu thi, gắn vào bài học
  components/
    tuong-tac/core/                Plot, FunctionGraph, DraggablePoint, Slider, usePlayer…
    tuong-tac/demos/               minh hoạ: giới hạn, ε–δ, dãy, đạo hàm, Riemann, ma trận, nhị thức
    mdx/                           thẻ dùng trong MDX (không cần import)
    bai-hoc/                       BaiTap, LoiGiai, DapSo, TracNghiem, ThucChien, hộp nội dung…
    lo-trinh/                      đồ thị phụ thuộc, áp tiến độ
  lib/                             expr (biểu thức), math/*, progress, srs, curriculum, nguon
  pages/                           lộ trình, môn, bài, đồ thị, đề thi, tiến độ, ôn tập, thành phần
scripts/kiem-tra-noi-dung.ts       kiểm tra tự động quy ước nội dung
templates/bai-hoc.mdx              mẫu bài học
tests/unit, tests/e2e              test
docs/                              tài liệu thành phần, ảnh chụp
AGENTS.md                          quy ước cho agent/người viết nội dung
```

## Viết nội dung

Đọc [AGENTS.md](AGENTS.md) và [docs/thanh-phan-tuong-tac.md](docs/thanh-phan-tuong-tac.md). Mọi mã chương trình theo TDD (viết test trước).

## Bản quyền

- Mã nguồn: giấy phép [MIT](LICENSE).
- Nội dung bài học do dự án tự soạn. Lời giải các câu thi ghi "tự soạn" không phải đáp án chính thức.
- Đề thi thuộc về đơn vị ra đề; repo chỉ chứa nội dung được gõ lại để học tập, không chứa file đề, giáo trình hay sách gốc.
