// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
// Preact của Astro, kèm useId không trùng giữa các island (src/lib/island/use-id.ts)
import preact from './src/lib/island/tich-hop.ts';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeCongThucDai from './src/lib/rehype-cong-thuc-dai.mjs';
import rehypeMucLuc from './src/lib/rehype-muc-luc.ts';
import rehypeDanhSo from './src/lib/rehype-danh-so.ts';
import rehypeChiaTab from './src/lib/rehype-chia-tab.ts';
import { unified } from '@astrojs/markdown-remark';
import trangAn from './src/lib/trang-an.ts';

// GitHub Pages: trang nằm ở https://<tài-khoản>.github.io/math/
// Đổi SITE/BASE qua biến môi trường nếu triển khai chỗ khác.
const site = process.env.SITE ?? 'https://tphoang937-ctrl.github.io';
const base = process.env.BASE ?? '/math';

// Bản build cho test e2e (NOI_DUNG_THU=1) có thêm dữ liệu fixture của test: build ra thư mục riêng
// để không lẫn với bản build thật (dist/).
const outDir = process.env.NOI_DUNG_THU === '1' ? './dist-e2e' : './dist';

export default defineConfig({
  site,
  outDir,
  base,
  trailingSlash: 'always',
  // trangAn: Đồ thị kiến thức, Thành phần chỉ dựng khi dev hoặc HIEN_TRANG_AN=1 (src/lib/trang-an.ts)
  integrations: [preact(), mdx(), trangAn()],
  markdown: {
    // Astro 7 mặc định dùng bộ xử lý Sätteri; dùng unified để có remark-math + rehype-katex.
    processor: unified({
      remarkPlugins: [remarkMath],
      // rehypeDanhSo: đánh số <ViDu>, <BaiTap> (Ví dụ 1, Bài tập 2…) mà bài không phải ghi số
      // rehypeChiaTab: chia mục Bài tập / Ví dụ / Định nghĩa dài thành tab (sau mục lục và đánh số)
      // rehypeMucLuc chạy trước KaTeX: cần mã TeX gốc của công thức trong đầu mục (thanh mục lục bài học)
      rehypePlugins: [rehypeMucLuc, rehypeDanhSo, rehypeChiaTab, [rehypeKatex, { strict: 'warn', throwOnError: false }], rehypeCongThucDai],
    }),
  },
});
