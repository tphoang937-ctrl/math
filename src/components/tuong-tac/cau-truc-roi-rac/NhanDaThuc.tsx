import { useMemo, useState } from 'preact/hooks';
import { Demo, Slider, Tex } from '../core';
import { daThucRangBuoc, demNghiem, lietKeNghiem, nhanDaThuc, texDaThuc, type RangBuoc } from './lib/ham-sinh';

export interface NhanDaThucProps {
  /** ràng buộc từng biến (2 … 5 biến); bỏ trống `max` là không chặn trên */
  bien?: { min: number; max?: number | null; buoc?: number }[];
  /** vế phải N (0 … 20) */
  N?: number;
}

const CHI_SO = ['₁', '₂', '₃', '₄', '₅'];
const MAC_DINH: RangBuoc[] = [
  { min: 0, max: Infinity },
  { min: 0, max: Infinity },
  { min: 0, max: Infinity },
];
const TOI_DA_LIET_KE = 60;
const kep = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Math.round(v) || 0));

/** Hệ số của x^N trong tích các hàm sinh = số nghiệm nguyên x₁ + … + x_k = N có ràng buộc. */
export default function NhanDaThuc({ bien = MAC_DINH, N: N0 = 6 }: NhanDaThucProps) {
  const [ds, setDs] = useState<RangBuoc[]>(bien.slice(0, 5).map((b) => ({ ...b, max: b.max ?? Infinity })));
  const [N, setN] = useState(kep(N0, 0, 20));

  const sua = (i: number, moi: Partial<RangBuoc>) => setDs(ds.map((b, j) => (j === i ? { ...b, ...moi } : b)));
  const tich = useMemo(() => ds.reduce((p, b) => nhanDaThuc(p, daThucRangBuoc(b, N), N), [1]), [ds, N]);
  const so = useMemo(() => demNghiem(ds, N), [ds, N]);
  const nghiem = useMemo(() => (so <= TOI_DA_LIET_KE ? lietKeNghiem(ds, N) : []), [ds, N, so]);

  const vePhai = ds.map((_, i) => `x_${i + 1}`).join(' + ');
  const texTich = ds.map((b) => `\\left(${texDaThuc(b)}\\right)`).join('');

  const controls = (
    <>
      <div class="ctrr-bien-ds">
        {ds.map((b, i) => (
          <div class="ctrr-hang" key={i}>
            <label class="tt-number">
              <span>x{CHI_SO[i]} ≥</span>
              <input
                type="number"
                step={1}
                value={b.min}
                onInput={(e) => sua(i, { min: kep(Number((e.target as HTMLInputElement).value), 0, 20) })}
              />
            </label>
            <label class="tt-number">
              <span>x{CHI_SO[i]} ≤</span>
              <input
                type="number"
                step={1}
                placeholder="∞"
                value={Number.isFinite(b.max) ? b.max : ''}
                onInput={(e) => {
                  const s = (e.target as HTMLInputElement).value.trim();
                  sua(i, { max: s === '' ? Infinity : kep(Number(s), 0, 40) });
                }}
              />
            </label>
            <label class="tt-number">
              <span>x{CHI_SO[i]} bước</span>
              <input
                type="number"
                step={1}
                min={1}
                value={b.buoc ?? 1}
                onInput={(e) => sua(i, { buoc: kep(Number((e.target as HTMLInputElement).value), 1, 10) })}
              />
            </label>
          </div>
        ))}
      </div>
      <div class="tt-buttons">
        <button type="button" disabled={ds.length >= 5} onClick={() => setDs([...ds, { min: 0, max: Infinity }])}>
          Thêm biến
        </button>
        <button type="button" disabled={ds.length <= 2} onClick={() => setDs(ds.slice(0, -1))}>
          Bớt biến
        </button>
      </div>
      <Slider label="N" value={N} min={0} max={20} step={1} onChange={(v) => setN(kep(v, 0, 20))} format={(v) => String(v)} />
    </>
  );

  const readout = (
    <div class="ctrr-truy-hoi">
      <p>
        Số nghiệm của <Tex tex={`${vePhai} = ${N}`} /> là hệ số của <Tex tex={`x^{${N}}`} />:{' '}
        <strong data-testid="so-nghiem">{so}</strong>
      </p>
      {so > 0 && so <= TOI_DA_LIET_KE && (
        <p class="ctrr-day-so" aria-label="Các nghiệm">
          {nghiem.map((x) => (
            <span class="ctrr-chip" data-testid="nghiem" key={x.join(',')}>
              ({x.join(', ')})
            </span>
          ))}
        </p>
      )}
      {so > TOI_DA_LIET_KE && <p class="ctrr-ghi">Quá nhiều nghiệm để liệt kê.</p>}
    </div>
  );

  return (
    <Demo
      title="Hàm sinh: nhân đa thức để đếm nghiệm"
      controls={controls}
      readout={readout}
      note="Mỗi biến ứng với một đa thức chứa các lũy thừa x^k mà biến được phép nhận. Khai triển tích, mỗi cách chọn một số hạng từ mỗi ngoặc có tổng số mũ N cho đúng một nghiệm, nên hệ số của x^N là số nghiệm."
    >
      <div class="ctrr-cong-thuc">
        <Tex tex={texTich} display />
      </div>
      <div class="ctrr-scroll">
        <table class="ctrr-bang">
          <tbody>
            <tr>
              <th>mũ</th>
              {tich.map((_, k) => (
                <td class="bien" key={k}>
                  {k}
                </td>
              ))}
            </tr>
            <tr>
              <th>hệ số</th>
              {tich.map((h, k) => (
                <td key={k} data-testid="he-so" data-mu={k} data-chon={String(k === N)} class={k === N ? 'bat ket-qua' : ''}>
                  {h}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </Demo>
  );
}
