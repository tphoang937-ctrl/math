/** Ghép đường dẫn nội bộ với BASE_URL (GitHub Pages đặt trang ở /math/). */
export function href(path = ''): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const p = path.replace(/^\//, '');
  const out = `${base}/${p}`;
  return out.endsWith('/') || out.includes('#') || /\.[a-z0-9]+$/i.test(out) ? out : `${out}/`;
}

export const lessonHref = (id: string) => href(`bai/${id}/`);
export const subjectHref = (id: string) => href(`mon/${id}/`);
export const examHref = (subject: string, exam?: string) =>
  href(exam ? `de-thi/${subject}/${exam}/` : `de-thi/${subject}/`);
