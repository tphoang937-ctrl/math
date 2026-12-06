import { useMemo, useState } from 'preact/hooks';
import { Demo, Slider, Tex } from '../core';
import { cotYeu, kichThuocBia, maGray, nguyenToCot, oCua, oKarnaugh, phuToiThieu, vietHangTu, vietTong, type HangTu } from './lib/bool';

export interface BiaKarnaughProps {
  /** số biến: 2, 3 hoặc 4 */
  n?: number;
  /** các ô bằng 1 (chỉ số từ tối tiểu, biến đầu là bit cao) */
  minterms?: number[];
  /** các ô không quan tâm */
  khong_quan_tam?: number[];
  bien?: string[];
  tieu_de?: string;
}

const MAU = ['var(--chinh)', 'var(--tot)', 'var(--nhan)', 'var(--xau)', 'var(--phu)'];
const NHAN = ['0', '1', '–'];

export default function BiaKarnaugh({ n = 4, minterms = [], khong_quan_tam = [], bien, tieu_de }: BiaKarnaughProps) {
  const [N, setN] = useState(n);
  const B = bien && bien.length === N ? bien : ['x', 'y', 'z', 't'].slice(0, N);
  const [o, setO] = useState<number[]>(() => {
    const a = Array(2 ** n).fill(0) as number[];
    minterms.forEach((m) => (a[m] = 1));
    khong_quan_tam.forEach((m) => (a[m] = 2));
    return a;
  });
  const [chon, setChon] = useState<number | null>(null);
  const [phuXem, setPhuXem] = useState(0);

  const mt = o.flatMap((v, i) => (v === 1 ? [i] : []));
  const dc = o.flatMap((v, i) => (v === 2 ? [i] : []));
  const { P, yeu, phu } = useMemo(() => {
    const P = nguyenToCot(mt, N, dc);
    return { P, yeu: cotYeu(mt, P, N), phu: phuToiThieu(mt, N, dc) };
  }, [o, N]);
  const laYeu = (h: HangTu) => yeu.some((e) => e.mask === h.mask && e.gia_tri === h.gia_tri);
  const phuHien = phu[Math.min(phuXem, phu.length - 1)] ?? [];
  const nhomChon = chon !== null && P[chon] ? new Set(oCua(P[chon]!, N)) : null;

  const doiN = (k: number) => {
    setN(k);
    setO(Array(2 ** k).fill(0));
    setChon(null);
    setPhuXem(0);
  };
  const bam = (i: number) => {
    setO(o.map((v, j) => (j === i ? (v + 1) % 3 : v)));
    setChon(null);
    setPhuXem(0);
  };

  const { bitHang, bitCot } = kichThuocBia(N);
  const hang = maGray(bitHang);
  const cot = maGray(bitCot);
  const nhanHang = B.slice(0, bitHang).join('');
  const nhanCot = B.slice(bitHang).join('');
  const ma = (v: number, k: number) => v.toString(2).padStart(k, '0');

  const vbPhu = phu.map((c) => `f = ${vietTong(c, B)}`).join(' hoặc ');
  const vbNguyenTo =
    P.map((h) => `${vietHangTu(h, B)}${laYeu(h) ? ' (cốt yếu)' : ''}`).join('; ') + (P.length && yeu.length === 0 ? '. Không có nguyên tố cốt yếu.' : '');

  return (
    <Demo
      title={tieu_de ?? 'Bìa Karnaugh: gom ô thành nhóm, tìm dạng tối tiểu'}
      controls={
        <>
          <Slider label="Số biến" value={N} min={2} max={4} step={1} onChange={doiN} format={String} />
          <div class="tt-buttons">
            <button type="button" onClick={() => (setO(o.map(() => 0)), setChon(null))}>
              Xoá hết
            </button>
            {phu.length > 1 && (
              <button type="button" onClick={() => setPhuXem((phuXem + 1) % phu.length)}>
                Xem dạng tối tiểu khác ({Math.min(phuXem, phu.length - 1) + 1}/{phu.length})
              </button>
            )}
          </div>
        </>
      }
      readout={
        <>
          <div data-testid="nguyen-to" data-van-ban={vbNguyenTo}>
            <p>
              Nguyên tố cốt (nhóm lớn nhất không mở rộng được){P.length ? '' : ': chưa có ô nào bằng 1'}. Bấm một nhóm để tô các ô nó phủ:
            </p>
            <div class="tt-buttons bool-nhom">
              {P.map((h, i) => (
                <button key={i} type="button" aria-label={`Nhóm ${vietHangTu(h, B)}`} aria-pressed={chon === i} onClick={() => setChon(chon === i ? null : i)}>
                  <Tex tex={vietHangTu(h, B, 'latex')} />
                  {laYeu(h) ? ' cốt yếu' : ''}
                </button>
              ))}
            </div>
            {P.length > 0 && yeu.length === 0 && <p>Không có nguyên tố cốt yếu: ô nào cũng được ít nhất hai nhóm phủ, phải thử chọn.</p>}
          </div>
          <div data-testid="phu" data-van-ban={vbPhu}>
            <p>{phu.length > 1 ? `Có ${phu.length} dạng tối tiểu; đang tô:` : 'Dạng tối tiểu (đang tô trên bìa):'}</p>
            <div class="ctrr-cong-thuc">
              <Tex tex={`f = ${vietTong(phuHien, B, 'latex')}`} />
            </div>
          </div>
        </>
      }
      note="Bấm một ô để đổi 0 → 1 → – (không quan tâm) → 0. Mỗi nhóm hợp lệ là một hình chữ nhật 1, 2, 4, 8 hoặc 16 ô (kể cả vòng qua mép bìa); viền màu cho biết ô thuộc nhóm nào trong dạng tối tiểu."
    >
      <div class="ctrr-scroll">
        <table class="bool-bia">
          <thead>
            <tr>
              <th class="goc">
                {nhanHang} \ {nhanCot}
              </th>
              {cot.map((c) => (
                <th key={c}>{ma(c, bitCot)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {hang.map((h, r) => (
              <tr key={h}>
                <th>{ma(h, bitHang)}</th>
                {cot.map((_, c) => {
                  const i = oKarnaugh(N, r, c);
                  const vong = phuHien.flatMap((hh, k) => (oCua(hh, N).includes(i) ? [k] : []));
                  const bong = vong.map((k, j) => `inset 0 0 0 ${3 * (j + 1)}px ${MAU[k % MAU.length]}`).join(', ');
                  return (
                    <td key={c}>
                      <button
                        type="button"
                        aria-label={`Ô m${i}: ${o[i] === 2 ? 'không quan tâm' : o[i]}`}
                        class={`o-bia ${o[i] === 1 ? 'mot' : o[i] === 2 ? 'tuy' : ''} ${nhomChon?.has(i) ? 'trong-nhom' : ''}`}
                        style={bong ? { boxShadow: bong } : undefined}
                        onClick={() => bam(i)}
                      >
                        {NHAN[o[i]!]}
                      </button>
                      <span class="chi-so">{i}</span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Demo>
  );
}
