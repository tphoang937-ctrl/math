import katex from 'katex';

/** Công thức KaTeX trong thành phần Preact (CSS KaTeX đã được layout nạp). */
export function Tex({ tex, display = false }: { tex: string; display?: boolean }) {
  const html = katex.renderToString(tex, { throwOnError: false, displayMode: display, strict: 'ignore' });
  return <span class={display ? 'dstt-tex dstt-tex-khoi' : 'dstt-tex'} dangerouslySetInnerHTML={{ __html: html }} />;
}
