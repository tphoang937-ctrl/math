import { toText, toTex, laKhong, type PhanSo } from '../../lib/phan-so';
import type { PhanLoai } from '../../lib/khu-gauss';
import { Tex } from '../../../core';
import { chiSo } from './chu';

/** Nghiệm tổng quát dạng x = x₀ + t₁v₁ + ... (LaTeX, vectơ cột). */
export function nghiemTongQuatTex(k: Extract<PhanLoai, { loai: 'vo-so' }>, an = 'x'): string {
  const n = k.nghiemRieng.length;
  const dong = Array.from({ length: n }, (_, r) => {
    const parts: string[] = [];
    if (!laKhong(k.nghiemRieng[r]!)) parts.push(toTex(k.nghiemRieng[r]!));
    k.coSo.forEach((v, s) => {
      const c = v[r]!;
      if (laKhong(c)) return;
      const t = `t_{${s + 1}}`;
      const neg = c.t < 0n;
      const abs: PhanSo = neg ? { t: -c.t, m: c.m } : c;
      const coef = abs.t === 1n && abs.m === 1n ? '' : toTex(abs);
      const term = `${coef}${t}`;
      parts.push(parts.length === 0 ? (neg ? `-${term}` : term) : neg ? `- ${term}` : `+ ${term}`);
    });
    return `${an}_{${r + 1}} = ${parts.length ? parts.join(' ') : '0'}`;
  });
  const thamSo = k.coSo.map((_, s) => `t_{${s + 1}}`).join(', ');
  return `\\begin{cases} ${dong.join(' \\\\ ')} \\end{cases} \\quad (${thamSo} \\in \\mathbb{R})`;
}

export function KetLuanNghiem({ k, an = 'x' }: { k: PhanLoai; an?: string }) {
  const hang = (
    <>
      r(A) = {k.hangA}, r(Ā) = {k.hangBoSung}
    </>
  );
  if (k.loai === 'vo-nghiem')
    return (
      <p>
        {hang}: <span class="tt-bad">hệ vô nghiệm</span> (có hàng dạng 0 = c với c ≠ 0, tức r(A) &lt; r(Ā)).
      </p>
    );
  if (k.loai === 'duy-nhat')
    return (
      <p>
        {hang} = số ẩn: <span class="tt-ok">hệ có nghiệm duy nhất</span>{' '}
        {k.x.map((v, i) => `${an}${chiSo(i + 1)} = ${toText(v)}`).join('; ')}.
      </p>
    );
  return (
    <div>
      <p>
        {hang} &lt; số ẩn ({k.nghiemRieng.length}): <span class="tt-ok">hệ có vô số nghiệm</span>, {k.anTuDo.length} ẩn tự do (
        {k.anTuDo.map((j) => `${an}${chiSo(j + 1)}`).join(', ')}).
      </p>
      <Tex tex={nghiemTongQuatTex(k, an)} display />
    </div>
  );
}
