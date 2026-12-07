/** Tìm id trùng trong một trang HTML (dùng cho script kiểm tra bản build và test e2e). */
export function timIdTrung(html: string): Record<string, number> {
  const sach = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|template)\b[\s\S]*?<\/\1\s*>/gi, '');
  const dem = new Map<string, number>();
  const the = /<[a-zA-Z][^\s/>]*((?:\s+[^\s=>]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*\/?>/g;
  const thuocTinh = /\s+([^\s=>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
  for (const m of sach.matchAll(the)) {
    for (const a of m[1].matchAll(thuocTinh)) {
      if (a[1].toLowerCase() !== 'id') continue;
      const v = a[2] ?? a[3] ?? a[4];
      if (v) dem.set(v, (dem.get(v) ?? 0) + 1);
    }
  }
  return Object.fromEntries([...dem].filter(([, n]) => n > 1));
}
