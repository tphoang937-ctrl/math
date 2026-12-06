import { useState } from 'preact/hooks';
import { Demo } from '../core';
import { fmt } from '../../../lib/math/format';
import { bangCheo, zHaiTiLe } from './lib/dinh-tinh';
import { ghiP } from './lib/kiem-dinh';
import './thong-ke.css';

/**
 * Bảng chéo sửa được: mỗi ô hiện Count (gõ để sửa), Expected Count và được tô theo phần dư chuẩn hoá
 * (O − E)/√E: xanh khi nhiều hơn mức độc lập, đỏ khi ít hơn. Bảng 2×2 kèm kiểm định hai tỉ lệ (z² = χ²).
 */
export default function BangCheo({ bien_hang, bien_cot, ten_hang, ten_cot, O: O0 }: { bien_hang: string; bien_cot: string; ten_hang: string[]; ten_cot: string[]; O: number[][] }) {
  const [O, setO] = useState(O0.map((h) => [...h]));
  const hopLe = O.every((h) => h.every((x) => Number.isFinite(x) && x >= 0)) && O.every((h) => h.some((x) => x > 0)) && O[0]!.every((_, j) => O.some((h) => h[j]! > 0));
  const b = hopLe ? bangCheo(O) : null;
  const sua = (i: number, j: number, v: string) => {
    const x = Math.max(0, Math.round(Number(v)));
    setO((o) => o.map((h, a) => h.map((y, c) => (a === i && c === j ? (Number.isFinite(x) ? x : 0) : y))));
  };
  const hai = O.length === 2 && O[0]!.length === 2;
  const z = hai && b ? zHaiTiLe({ k1: O[0]![0]!, n1: b.tongHang[0]!, k2: O[1]![0]!, n2: b.tongHang[1]! }) : null;
  return (
    <Demo
      title={`Bảng chéo ${bien_hang} × ${bien_cot}: quan sát và kỳ vọng`}
      readout={
        b ? (
          <>
            <p class="tk-so">
              χ² = {fmt(b.chi2, 3)}; df = {b.df}; {ghiP(b.p)}. E nhỏ nhất = {fmt(b.minE, 2)}; {b.soONho5} ô ({fmt(b.tiLeONho5 * 100, 1)}%) có E &lt; 5
              {b.tiLeONho5 > 0.2 || b.minE < 1 ? ' – vi phạm điều kiện, không nên dùng χ² xấp xỉ' : ' – thoả điều kiện'}.
            </p>
            <p>
              <strong class={b.p < 0.05 ? 'tk-xau' : 'tk-tot'}>{b.p < 0.05 ? `Bác bỏ H₀ ở mức 5%: ${bien_hang} và ${bien_cot} có liên hệ.` : `Chưa đủ cơ sở bác bỏ H₀ ở mức 5%: chưa thấy liên hệ giữa ${bien_hang} và ${bien_cot}.`}</strong>
            </p>
            {z && (
              <p class="tk-so">
                Hai tỉ lệ "{ten_cot[0]}": {fmt(z.phat1, 4)} ({ten_hang[0]}) và {fmt(z.phat2, 4)} ({ten_hang[1]}); tỉ lệ gộp {fmt(z.pGop, 4)}; z = {fmt(z.z, 3)}, z² = {fmt(z.z * z.z, 3)} (bằng χ²).
              </p>
            )}
          </>
        ) : (
          <p>Mỗi hàng và mỗi cột cần ít nhất một số đếm dương.</p>
        )
      }
      note="Trong mỗi ô: số lớn là Count (gõ để sửa), số nhỏ là Expected Count khi hai biến độc lập. Màu xanh: Count nhiều hơn kỳ vọng; đỏ: ít hơn; màu càng đậm thì ô đóng góp càng nhiều vào χ²."
    >
      <div class="tk-spss-khung">
        <table class="tk-cheo">
          <thead>
            <tr>
              <th>
                {bien_hang} \ {bien_cot}
              </th>
              {ten_cot.map((t) => (
                <th key={t}>{t}</th>
              ))}
              <th>Tổng</th>
            </tr>
          </thead>
          <tbody>
            {O.map((h, i) => (
              <tr key={i}>
                <th>{ten_hang[i]}</th>
                {h.map((o, j) => {
                  const e = b?.E[i]![j] ?? 0;
                  const r = b && e > 0 ? (o - e) / Math.sqrt(e) : 0;
                  const a = Math.min(0.55, Math.abs(r) / 6);
                  const nen = r >= 0 ? `color-mix(in srgb, var(--chinh) ${Math.round(a * 100)}%, transparent)` : `color-mix(in srgb, var(--xau) ${Math.round(a * 100)}%, transparent)`;
                  return (
                    <td key={j} class="tk-cheo-o" style={{ background: nen }}>
                      <input type="number" min={0} step={1} value={o} aria-label={`Count: ${ten_hang[i]} – ${ten_cot[j]}`} onInput={(ev) => sua(i, j, (ev.target as HTMLInputElement).value)} />
                      <small>E = {b ? fmt(e, 1) : '–'}</small>
                    </td>
                  );
                })}
                <td>{b?.tongHang[i]}</td>
              </tr>
            ))}
            <tr>
              <th>Tổng</th>
              {b?.tongCot.map((t, j) => (
                <td key={j}>{t}</td>
              ))}
              <td>{b?.N}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </Demo>
  );
}
