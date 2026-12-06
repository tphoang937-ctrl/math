import { useMemo, useState } from 'preact/hooks';
import { Select, Demo } from '../core';
import { fmt } from '../../../lib/math/format';
import { phanTichLU, phanTichPLU, type Mat } from './lib/he-tuyen-tinh';
import { NutBuoc } from './BangLap';

const PRESET: { id: string; ten: string; A: Mat }[] = [
  {
    id: 'de-thi',
    ten: 'A = [8 4 −1; −2 5 1; 2 −1 6]',
    A: [
      [8, 4, -1],
      [-2, 5, 1],
      [2, -1, 6],
    ],
  },
  {
    id: 'bon',
    ten: 'Ma trận 4 × 4 ba đường chéo',
    A: [
      [4, 1, 0, 0],
      [1, 4, 1, 0],
      [0, 1, 4, 1],
      [0, 0, 1, 4],
    ],
  },
  {
    id: 'can-doi-hang',
    ten: 'A = [1 2 3; 2 4 1; 1 1 1] (định thức con chính cấp 2 bằng 0)',
    A: [
      [1, 2, 3],
      [2, 4, 1],
      [1, 1, 1],
    ],
  },
];

const CS = '₀₁₂₃₄₅₆₇₈₉';
const cs = (i: number, j: number) => `${CS[i + 1]}${CS[j + 1]}`;
const so = (v: number) => fmt(Math.abs(v) < 1e-12 ? 0 : v, 5);
const ngoac = (v: number) => (v < 0 ? `(${so(v)})` : so(v));

/**
 * Phân tích Doolittle A = LU điền từng ô: hàng k của U rồi cột k của L, mỗi ô hiện công thức và phép tính.
 */
export default function PhanTichLU({ preset = 'de-thi', buoc = 0 }: { preset?: string; buoc?: number }) {
  const [id, setId] = useState(preset);
  const P = PRESET.find((p) => p.id === id) ?? PRESET[0]!;
  const A = P.A;
  const n = A.length;
  const kq = useMemo(() => phanTichLU(A), [A]);
  const plu = useMemo(() => (kq ? null : phanTichPLU(A)), [A, kq]);
  const tong = kq ? kq.buoc.length : 0;
  const [k, setK] = useState(buoc);
  const kk = Math.min(k, tong);
  const daDien = new Set(kq ? kq.buoc.slice(0, kk).map((b) => `${b.loai}${b.i}${b.j}`) : []);
  const moi = kq && kk > 0 ? kq.buoc[kk - 1]! : null;

  let congThuc = '';
  if (moi && kq) {
    const { i, j, loai } = moi;
    if (loai === 'u') {
      const tg = Array.from({ length: i }, (_, s) => `l${cs(i, s)}u${cs(s, j)}`);
      const so_ = Array.from({ length: i }, (_, s) => `${ngoac(kq.L[i]![s]!)}·${ngoac(kq.U[s]![j]!)}`);
      congThuc = tg.length
        ? `u${cs(i, j)} = a${cs(i, j)} − ${tg.join(' − ')} = ${so(A[i]![j]!)} − ${so_.join(' − ')} = ${so(moi.giaTri)}`
        : `u${cs(i, j)} = a${cs(i, j)} = ${so(moi.giaTri)}`;
    } else {
      const tg = Array.from({ length: j }, (_, s) => `l${cs(i, s)}u${cs(s, j)}`);
      const so_ = Array.from({ length: j }, (_, s) => `${ngoac(kq.L[i]![s]!)}·${ngoac(kq.U[s]![j]!)}`);
      congThuc = tg.length
        ? `l${cs(i, j)} = (a${cs(i, j)} − ${tg.join(' − ')}) / u${cs(j, j)} = (${so(A[i]![j]!)} − ${so_.join(' − ')}) / ${ngoac(kq.U[j]![j]!)} = ${so(moi.giaTri)}`
        : `l${cs(i, j)} = a${cs(i, j)} / u${cs(j, j)} = ${so(A[i]![j]!)} / ${ngoac(kq.U[j]![j]!)} = ${so(moi.giaTri)}`;
    }
  }
  const xong = kq && kk === tong;
  const det = kq ? kq.U.reduce((t, h, i) => t * h[i]!, 1) : 0;

  const oStyle = (loai: 'u' | 'l', i: number, j: number) => {
    const laMoi = moi && moi.loai === loai && moi.i === i && moi.j === j;
    return {
      textAlign: 'right' as const,
      padding: '4px 10px',
      minWidth: '4.5em',
      ...(laMoi ? { outline: '2px solid var(--chinh)', background: 'var(--nen-2)', fontWeight: 700 } : {}),
    };
  };

  const luoi = (ten: string, loai: 'u' | 'l') => (
    <table class="tt-table" style={{ fontVariantNumeric: 'tabular-nums' }} aria-label={`Ma trận ${ten}`}>
      <caption style={{ fontWeight: 600 }}>{ten}</caption>
      <tbody>
        {Array.from({ length: n }, (_, i) => (
          <tr key={i}>
            {Array.from({ length: n }, (_, j) => {
              let noiDung = '';
              let laMoi = false;
              if (!kq) noiDung = '·';
              else if (loai === 'l' && i === j) noiDung = '1';
              else if ((loai === 'l' && j > i) || (loai === 'u' && j < i)) noiDung = '0';
              else if (daDien.has(`${loai}${i}${j}`)) {
                noiDung = so(loai === 'l' ? kq.L[i]![j]! : kq.U[i]![j]!);
                laMoi = !!moi && moi.loai === loai && moi.i === i && moi.j === j;
              } else noiDung = '?';
              return (
                <td key={j} style={oStyle(loai, i, j)} data-o-moi={laMoi ? '' : undefined}>
                  {noiDung}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );

  return (
    <Demo
      title="Phân tích LU (Doolittle) từng ô"
      controls={
        <>
          <Select
            label="Ma trận"
            value={P.id}
            options={PRESET.map((p) => ({ value: p.id, label: p.ten }))}
            onChange={(v) => {
              setId(v);
              setK(0);
            }}
          />
          {kq && <NutBuoc k={kk} setK={setK} max={tong} />}
        </>
      }
      readout={
        kq ? (
          <>
            <p data-ket-qua="cong-thuc" style={{ fontVariantNumeric: 'tabular-nums' }}>
              {congThuc || 'Bấm "Bước tiếp": điền hàng 1 của U, cột 1 của L, rồi hàng 2 của U, cột 2 của L…'}
            </p>
            {xong && (
              <p>
                Xong: A = LU. Định thức det A = u₁₁u₂₂…uₙₙ = <strong data-ket-qua="dinh-thuc">{so(det)}</strong>. Giải Ax = b: thế xuôi Ly = b, rồi thế
                ngược Ux = y; mỗi vế phải mới chỉ tốn khoảng 2n² phép tính.
              </p>
            )}
          </>
        ) : (
          <p>
            Doolittle dừng vì gặp trụ u = 0 (định thức con chính bằng 0), dù A khả nghịch. Cách chữa: đổi hàng trước, tức phân tích PA = LU. Ở đây
            thứ tự hàng của PA là ({plu?.P.map((p) => p + 1).join(', ')}).
          </p>
        )
      }
      note="Mỗi ô của U và L chỉ dùng các ô đã điền ở hàng trên và cột trái: đó là lý do thứ tự điền hàng của U rồi cột của L. Các số trong L chính là hệ số nhân của khử Gauss."
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--k-5)', justifyContent: 'center', padding: 'var(--k-3)', overflowX: 'auto' }}>
        {(
          <table class="tt-table" style={{ fontVariantNumeric: 'tabular-nums' }} aria-label="Ma trận A">
            <caption style={{ fontWeight: 600 }}>A</caption>
            <tbody>
              {A.map((h, i) => (
                <tr key={i}>
                  {h.map((v, j) => (
                    <td key={j} style={{ textAlign: 'right', padding: '4px 10px' }}>
                      {so(v)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {luoi('L', 'l')}
        {luoi('U', 'u')}
      </div>
    </Demo>
  );
}
