/** Hiển thị một công thức LaTeX bằng KaTeX bên trong minh hoạ (Preact). */
import './xac-suat.css';
import katex from 'katex';

export default function Tex({ tex, block }: { tex: string; block?: boolean }) {
  const html = katex.renderToString(tex, { throwOnError: false, displayMode: !!block });
  return <span class="xs-tex" dangerouslySetInnerHTML={{ __html: html }} />;
}
