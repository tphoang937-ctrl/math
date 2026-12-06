/**
 * Hệ thức truy hồi tuyến tính thuần nhất hệ số hằng bậc 1 và 2:
 *   a_n = c1 a_{n-1} (+ c2 a_{n-2}).
 * Tính lặp, giải phương trình đặc trưng và viết công thức nghiệm dạng TeX
 * (hệ số hữu tỉ hoặc dạng p + q√d khi nghiệm vô tỉ; nghiệm phức dùng dạng lượng giác).
 */

/** Tính a_0, …, a_n theo hệ thức a_n = Σ c_i a_{n-i}, với các điều kiện đầu `dau`. */
export function tinhDay(heSo: number[], dau: number[], n: number): number[] {
  const k = heSo.length;
  const a = dau.slice(0, Math.min(k, n + 1));
  for (let i = a.length; i <= n; i++) {
    let s = 0;
    for (let j = 1; j <= k; j++) s += heSo[j - 1]! * a[i - j]!;
    a.push(s);
  }
  return a;
}

// ---------- số hữu tỉ ----------
interface PhanSo {
  t: number;
  m: number;
}
const ucln = (a: number, b: number): number => (b === 0 ? Math.abs(a) : ucln(b, a % b));
const ps = (t: number, m = 1): PhanSo => {
  if (m === 0) throw new Error('mẫu bằng 0');
  if (t === 0) return { t: 0, m: 1 };
  const g = ucln(t, m) * Math.sign(m);
  return { t: t / g, m: m / g };
};
const tru = (a: PhanSo, b: PhanSo) => ps(a.t * b.m - b.t * a.m, a.m * b.m);
const nhan = (a: PhanSo, b: PhanSo) => ps(a.t * b.t, a.m * b.m);
const chia = (a: PhanSo, b: PhanSo) => ps(a.t * b.m, a.m * b.t);
const giaTri = (a: PhanSo) => a.t / a.m;
const texPs = (a: PhanSo) => (a.m === 1 ? String(Math.abs(a.t)) : `\\frac{${Math.abs(a.t)}}{${a.m}}`);

// ---------- số dạng p + q√d ----------
interface Can {
  p: PhanSo;
  q: PhanSo;
  d: number;
}
const huuTi = (p: PhanSo): Can => ({ p, q: ps(0), d: 1 });
const giaTriCan = (x: Can) => giaTri(x.p) + giaTri(x.q) * Math.sqrt(x.d);

/** Tách D = s²·d với d không có ước chính phương. */
function tachCan(D: number): { s: number; d: number } {
  let s = 1;
  let d = D;
  for (let f = 2; f * f <= d; f++) {
    while (d % (f * f) === 0) {
      d /= f * f;
      s *= f;
    }
  }
  return { s, d };
}

/** TeX của |x| kèm dấu; `don` = có thể nhân trực tiếp không cần ngoặc. */
function texCan(x: Can): { am: boolean; tex: string; don: boolean } {
  const can = `\\sqrt{${x.d}}`;
  if (x.q.t === 0) return { am: x.p.t < 0, tex: texPs(x.p), don: true };
  if (x.p.t === 0) {
    const Q = Math.abs(x.q.t);
    const tu = `${Q === 1 ? '' : Q}${can}`;
    return { am: x.q.t < 0, tex: x.q.m === 1 ? tu : `\\frac{${tu}}{${x.q.m}}`, don: true };
  }
  const M = (x.p.m * x.q.m) / ucln(x.p.m, x.q.m);
  const P = (x.p.t * M) / x.p.m;
  const Q = (x.q.t * M) / x.q.m;
  const tu = `${P} ${Q < 0 ? '-' : '+'} ${Math.abs(Q) === 1 ? '' : Math.abs(Q)}${can}`;
  return M === 1 ? { am: false, tex: tu, don: false } : { am: false, tex: `\\frac{${tu}}{${M}}`, don: true };
}

/** TeX của r^n (r ≠ 1); r âm, phân số hoặc vô tỉ thì có ngoặc. */
function texLuyThua(r: Can): string {
  const t = texCan(r);
  if (r.q.t === 0 && r.p.m === 1 && !t.am) return `${t.tex}^n`;
  if (r.q.t === 0 && r.p.m === 1) return `(-${t.tex})^n`;
  return `\\left(${t.am ? '-' : ''}${t.tex}\\right)^n`;
}

const laMot = (x: Can) => x.q.t === 0 && x.p.t === 1 && x.p.m === 1;
const laKhong = (x: Can) => x.q.t === 0 && x.p.t === 0;

/** Số hạng α·(cơ số); trả dấu và phần TeX không dấu. */
function soHang(he: Can, coSo: string | null): { am: boolean; tex: string } | null {
  if (laKhong(he)) return null;
  const t = texCan(he);
  if (coSo === null) return { am: t.am, tex: t.don ? t.tex : `(${t.tex})` };
  if (he.q.t === 0 && he.p.t !== 0 && Math.abs(he.p.t) === 1 && he.p.m === 1) return { am: t.am, tex: coSo };
  return { am: t.am, tex: `${t.don ? t.tex : `\\left(${t.tex}\\right)`} \\cdot ${coSo}` };
}

function noi(hang: ({ am: boolean; tex: string } | null)[]): string {
  const ds = hang.filter((h): h is { am: boolean; tex: string } => h !== null);
  if (ds.length === 0) return '0';
  return ds.map((h, i) => (i === 0 ? (h.am ? '-' : '') + h.tex : ` ${h.am ? '-' : '+'} ${h.tex}`)).join('');
}

/** Đa thức bậc nhất α + βn dạng TeX (hệ số hữu tỉ). */
function texBacNhat(a: PhanSo, b: PhanSo): { tex: string; don: boolean } {
  const hang: { am: boolean; tex: string }[] = [];
  if (a.t !== 0) hang.push({ am: a.t < 0, tex: texPs(a) });
  if (b.t !== 0) hang.push({ am: b.t < 0, tex: `${Math.abs(b.t) === 1 && b.m === 1 ? '' : texPs(b)}n` });
  return { tex: noi(hang), don: hang.length <= 1 };
}

function soTex(x: number): string {
  const r = Math.round(x * 10000) / 10000;
  if (Number.isInteger(r)) return String(r);
  return String(r).replace('.', '{,}');
}

function texPt(c: number[]): string {
  const hs = (v: number, bien: string, dau: boolean) => {
    if (v === 0) return '';
    const s = v < 0 ? '-' : '+';
    const tri = Math.abs(v) === 1 && bien ? '' : String(Math.abs(v));
    return dau ? ` ${s} ${tri}${bien}` : `${v < 0 ? '-' : ''}${tri}${bien}`;
  };
  if (c.length === 1) return `r${hs(-c[0]!, '', true)} = 0`;
  return `r^2${hs(-c[0]!, 'r', true)}${hs(-c[1]!, '', true)} = 0`;
}

export type LoaiNghiem = 'bac-1' | 'phan-biet' | 'kep' | 'phuc';

export interface LoiGiaiTruyHoi {
  loai: LoaiNghiem;
  /** Phương trình đặc trưng, TeX. */
  ptDacTrung: string;
  /** Các nghiệm đặc trưng (nghiệm kép ghi một lần), TeX. */
  nghiemTex: string[];
  /** Công thức nghiệm, TeX, dạng "a_n = …". */
  tex: string;
  /** Giá trị theo công thức nghiệm (số thực). */
  congThuc: (n: number) => number;
}

/** Giải a_n = c1 a_{n-1} (+ c2 a_{n-2}) với hệ số và điều kiện đầu nguyên. */
export function giaiTruyHoi(heSo: number[], dau: number[]): LoiGiaiTruyHoi {
  if (heSo.length === 0 || heSo.length > 2) throw new Error('Chỉ hỗ trợ hệ thức bậc 1 hoặc 2');
  const [c1, c2 = 0] = heSo as [number, number?];
  const a0 = dau[0] ?? 0;
  const a1 = dau[1] ?? c1 * a0;

  if (c2 === 0) {
    const r = huuTi(ps(c1));
    const he = huuTi(ps(a0));
    const tex = c1 === 1 ? noi([soHang(he, null)]) : noi([soHang(he, texLuyThua(r))]);
    return {
      loai: 'bac-1',
      ptDacTrung: texPt([c1]),
      nghiemTex: [String(c1)],
      tex: `a_n = ${tex}`,
      congThuc: (n) => a0 * Math.pow(c1, n),
    };
  }

  const ptDacTrung = texPt([c1, c2]);
  const D = c1 * c1 + 4 * c2;

  if (D === 0) {
    const r = ps(c1, 2);
    const al = ps(a0);
    const be = tru(chia(ps(a1), r), al);
    const p = texBacNhat(al, be);
    const coSo = texLuyThua(huuTi(r));
    const tex =
      al.t === 0 && be.t === 0
        ? '0'
        : r.t === 1 && r.m === 1
          ? p.tex
          : `${p.don ? p.tex : `(${p.tex})`} \\cdot ${coSo}`;
    const rv = giaTri(r);
    const alv = giaTri(al);
    const bev = giaTri(be);
    return {
      loai: 'kep',
      ptDacTrung,
      nghiemTex: [texCan(huuTi(r)).am ? `-${texPs(r)}` : texPs(r)],
      tex: `a_n = ${tex}`,
      congThuc: (n) => (alv + bev * n) * Math.pow(rv, n),
    };
  }

  if (D < 0) {
    const rho = Math.sqrt(-c2);
    const theta = Math.atan2(Math.sqrt(-D) / 2, c1 / 2);
    const A = a0;
    const B = (a1 / rho - a0 * Math.cos(theta)) / Math.sin(theta);
    const k = [1, 2, 3, 4, 6, 8, 12].find((m) => Math.abs((theta * m) / Math.PI - Math.round((theta * m) / Math.PI)) < 1e-9);
    let goc = `${soTex(theta)}n`;
    if (k) {
      const g = ps(Math.round((theta * k) / Math.PI), k);
      const tu = `${g.t === 1 ? '' : g.t}\\pi n`;
      goc = g.m === 1 ? tu : `\\frac{${tu}}{${g.m}}`;
    }
    const rhoTex = Math.abs(rho - Math.round(rho)) < 1e-12 ? String(Math.round(rho)) : `\\sqrt{${-c2}}`;
    const nhan2 = noi([
      A === 0 ? null : { am: A < 0, tex: `${Math.abs(A) === 1 ? '' : soTex(Math.abs(A))}\\cos ${goc}` },
      Math.abs(B) < 1e-12 ? null : { am: B < 0, tex: `${Math.abs(Math.abs(B) - 1) < 1e-12 ? '' : soTex(Math.abs(B))}\\sin ${goc}` },
    ]);
    const coSo = rhoTex.startsWith('\\') ? `(${rhoTex})` : rhoTex;
    const tex = rhoTex === '1' ? nhan2 : `${coSo}^n \\left(${nhan2}\\right)`;
    const thuc = c1 / 2;
    const ao = Math.sqrt(-D) / 2;
    const phanAo = Math.abs(ao - 1) < 1e-12 ? 'i' : `${soTex(ao)}i`;
    const [r1, r2] = thuc === 0 ? [phanAo, `-${phanAo}`] : [`${soTex(thuc)} + ${phanAo}`, `${soTex(thuc)} - ${phanAo}`];
    return {
      loai: 'phuc',
      ptDacTrung,
      nghiemTex: [r1, r2],
      tex: `a_n = ${tex}`,
      congThuc: (n) => Math.pow(rho, n) * (A * Math.cos(n * theta) + B * Math.sin(n * theta)),
    };
  }

  // D > 0: hai nghiệm thực phân biệt r = (c1 ± √D)/2.
  const { s, d } = tachCan(D);
  let r1: Can, r2: Can, al1: Can, al2: Can;
  if (d === 1) {
    const x1 = ps(c1 + s, 2);
    const x2 = ps(c1 - s, 2);
    const h1 = chia(tru(ps(a1), nhan(ps(a0), x2)), tru(x1, x2));
    const h2 = tru(ps(a0), h1);
    [r1, r2, al1, al2] = [huuTi(x1), huuTi(x2), huuTi(h1), huuTi(h2)];
  } else {
    // α1,2 = a0/2 ± p√D với p = (2a1 − a0 c1)/(2D); √D = s√d.
    const nua = ps(a0, 2);
    const q = nhan(ps(2 * a1 - a0 * c1, 2 * D), ps(s));
    r1 = { p: ps(c1, 2), q: ps(s, 2), d };
    r2 = { p: ps(c1, 2), q: ps(-s, 2), d };
    al1 = { p: nua, q, d };
    al2 = { p: nua, q: ps(-q.t, q.m), d };
  }
  const hang = [
    { he: al1, r: r1 },
    { he: al2, r: r2 },
  ].map(({ he, r }) => (laMot(r) ? soHang(he, null) : soHang(he, texLuyThua(r))));
  const v = [al1, al2, r1, r2].map(giaTriCan);
  const texR = (r: Can) => {
    const t = texCan(r);
    return (t.am ? '-' : '') + t.tex;
  };
  return {
    loai: 'phan-biet',
    ptDacTrung,
    nghiemTex: [texR(r1), texR(r2)],
    tex: `a_n = ${noi(hang)}`,
    congThuc: (n) => v[0]! * Math.pow(v[2]!, n) + v[1]! * Math.pow(v[3]!, n),
  };
}

/** TeX của hệ thức a_n = c1 a_{n-1} + c2 a_{n-2}: bỏ số hạng hệ số 0, không in hệ số ±1. */
export function vietHeThuc(c1: number, c2: number): string {
  const so = (c: number, a: string) => (Math.abs(c) === 1 ? a : `${Math.abs(c)}${a}`);
  const hang: string[] = [];
  for (const [c, a] of [
    [c1, 'a_{n-1}'],
    [c2, 'a_{n-2}'],
  ] as const) {
    if (c === 0) continue;
    hang.push(hang.length === 0 ? `${c < 0 ? '-' : ''}${so(c, a)}` : `${c < 0 ? '-' : '+'} ${so(c, a)}`);
  }
  return `a_n = ${hang.length ? hang.join(' ') : '0'}`;
}
