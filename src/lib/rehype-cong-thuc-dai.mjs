/**
 * Plugin rehype (chạy sau rehype-katex): bọc công thức DÒNG dài trong <span class="cong-thuc-dai">,
 * CSS cho khung này tự cuộn ngang (src/styles/global.css). Công thức không có chỗ ngắt dòng
 * (ví dụ bọc trong \big( … \big)) nếu không bọc sẽ làm cả trang cuộn ngang trên điện thoại.
 * Công thức khối (.katex-display) đã tự cuộn nên giữ nguyên.
 */

/** Độ dài mã TeX (ký tự) từ đó coi là công thức dài. */
export const NGUONG_DAI = 50;

const classes = (n) => {
  const c = n.properties?.className;
  return Array.isArray(c) ? c : typeof c === 'string' ? c.split(/\s+/) : [];
};

/** Mã TeX gốc (thẻ annotation trong phần MathML của KaTeX). */
function tex(n) {
  if (n.type === 'element' && n.tagName === 'annotation') return (n.children ?? []).map((c) => c.value ?? '').join('');
  for (const c of n.children ?? []) {
    const t = tex(c);
    if (t !== null) return t;
  }
  return null;
}

function walk(node) {
  const kids = node.children;
  if (!kids) return;
  for (let i = 0; i < kids.length; i++) {
    const k = kids[i];
    // nút thành phần MDX (mdxJsxFlowElement…) không phải element nhưng chứa nội dung: vẫn đi vào
    if (k.type !== 'element') {
      walk(k);
      continue;
    }
    const cls = classes(k);
    if (cls.includes('katex-display') || cls.includes('cong-thuc-dai')) continue;
    if (cls.includes('katex')) {
      if ((tex(k) ?? '').length >= NGUONG_DAI) {
        kids[i] = { type: 'element', tagName: 'span', properties: { className: ['cong-thuc-dai'] }, children: [k] };
      }
      continue;
    }
    walk(k);
  }
}

export default function rehypeCongThucDai() {
  return (tree) => walk(tree);
}
