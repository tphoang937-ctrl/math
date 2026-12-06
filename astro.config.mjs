// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import preact from '@astrojs/preact';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { unified } from '@astrojs/markdown-remark';

// GitHub Pages: trang nằm ở https://<tài-khoản>.github.io/math/
// Đổi SITE/BASE qua biến môi trường nếu triển khai chỗ khác.
const site = process.env.SITE ?? 'https://tphoang937-ctrl.github.io';
const base = process.env.BASE ?? '/math';

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  integrations: [preact(), mdx()],
  markdown: {
    // Astro 7 mặc định dùng bộ xử lý Sätteri; dùng unified để có remark-math + rehype-katex.
    processor: unified({
      remarkPlugins: [remarkMath],
      rehypePlugins: [[rehypeKatex, { strict: 'warn', throwOnError: false }]],
    }),
  },
});
