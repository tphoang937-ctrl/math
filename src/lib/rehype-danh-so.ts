/**
 * Plugin rehype đánh số <ViDu> và <BaiTap> theo thứ tự trong bài (mỗi loại một dãy 1, 2, 3…),
 * bằng cách thêm thuộc tính `so` cho thẻ thành phần. Bài viết không phải ghi số; thẻ đã có `so` thì giữ nguyên.
 * Thẻ lồng trong một <BaiTap> không được đánh số (ví dụ minh hoạ bên trong đề bài).
 */
interface Thuoc {
  type: string;
  name?: string;
  value?: unknown;
}
interface Nut {
  type: string;
  name?: string | null;
  attributes?: Thuoc[];
  children?: Nut[];
}

const DANH_SO = ['ViDu', 'BaiTap'] as const;

export function rehypeDanhSo() {
  return (tree: Nut) => {
    const dem: Record<string, number> = {};
    const di = (n: Nut) => {
      if (n.type === 'mdxJsxFlowElement' && n.name && (DANH_SO as readonly string[]).includes(n.name)) {
        n.attributes ??= [];
        if (!n.attributes.some((a) => a.type === 'mdxJsxAttribute' && a.name === 'so')) {
          dem[n.name] = (dem[n.name] ?? 0) + 1;
          n.attributes.push({ type: 'mdxJsxAttribute', name: 'so', value: String(dem[n.name]) });
        }
        if (n.name === 'BaiTap') return;
      }
      (n.children ?? []).forEach(di);
    };
    di(tree);
  };
}

export default rehypeDanhSo;
