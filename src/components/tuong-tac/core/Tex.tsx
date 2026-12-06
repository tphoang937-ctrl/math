import katex from 'katex';

/**
 * Công thức KaTeX bên trong thành phần Preact (CSS KaTeX đã được layout nạp).
 * `display`: công thức khối (lớp tt-tex-khoi, tự cuộn ngang). `class`: lớp riêng của môn để chỉnh kiểu.
 * TeX sai không ném lỗi mà hiện thông báo đỏ tại chỗ (throwOnError: false).
 */
export function Tex({ tex, display = false, class: lop }: { tex: string; display?: boolean; class?: string }) {
  const html = katex.renderToString(tex, { throwOnError: false, displayMode: display, strict: 'ignore' });
  const cls = ['tt-tex', display && 'tt-tex-khoi', lop].filter(Boolean).join(' ');
  return <span class={cls} dangerouslySetInnerHTML={{ __html: html }} />;
}
