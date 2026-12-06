/**
 * Thư mục chứa nội dung. Bản build thật chỉ đọc src/content; bản build cho test e2e
 * (biến môi trường NOI_DUNG_THU=1) đọc thêm dữ liệu fixture của test, để test không phụ
 * thuộc nội dung thật (nội dung do worker từng môn sở hữu, có thể đổi bất cứ lúc nào).
 */
export const FIXTURE_ROOT = 'tests/fixtures/noi-dung';

type Env = Record<string, string | undefined>;

export function contentRoots(env: Env): string[] {
  return env.NOI_DUNG_THU === '1' ? ['src/content', FIXTURE_ROOT] : ['src/content'];
}

/** Mẫu glob (tính từ gốc repo) của một collection trên mọi thư mục nội dung. */
export function contentPatterns(collection: string, pattern: string, env: Env): string[] {
  return contentRoots(env).map((r) => `${r}/${collection}/${pattern}`);
}

/** id của một mục: đường dẫn bỏ thư mục gốc, tên collection và phần mở rộng. */
export function entryId(path: string): string {
  let p = path.replace(/\\/g, '/');
  for (const r of ['src/content/', `${FIXTURE_ROOT}/`]) if (p.startsWith(r)) p = p.slice(r.length);
  return p.slice(p.indexOf('/') + 1).replace(/\.[^./]+$/, '');
}
