// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import preact from '@astrojs/preact';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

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
    remarkPlugins: [remarkMath],
    rehypePlugins: [[rehypeKatex, { strict: 'warn', throwOnError: false }]],
  },
});
