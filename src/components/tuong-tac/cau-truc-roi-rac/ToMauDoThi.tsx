/** Tô màu đỉnh bằng tay hoặc bằng thuật toán (tham lam, Welsh–Powell, sắc số); kéo đỉnh để tìm cách vẽ phẳng, đếm giao cắt và kiểm tra bất đẳng thức phẳng. */
import { useMemo, useState } from 'preact/hooks';
import { Demo } from '../core';
import KhungDoThi, { tenCanh } from './KhungDoThi';
import { taoDoThi, type CanhNhap } from './lib/do-thi';
import { batDangThucPhang, sacSo, toMauThamLam, welshPowell, xungDotMau } from './lib/do-thi-trong-so';
import { demGiaoCat, viTriVong, type Diem } from './lib/ve-do-thi';

export interface ToMauDoThiProps {
  dinh: string[];
  canh: CanhNhap[];
  vi_tri?: Diem[];
  /** số màu trong bảng màu (tối đa 6) */
  so_mau?: number;
  /** ẩn phần đồ thị phẳng (giao cắt, bất đẳng thức) */
  chi_to_mau?: boolean;
  tieu_de?: string;
}

const W = 360;
const H = 260;
const TEN_MAU = ['1', '2', '3', '4', '5', '6'];

export default function ToMauDoThi({ dinh, canh, vi_tri, so_mau = 4, chi_to_mau = false, tieu_de }: ToMauDoThiProps) {
  const g = useMemo(() => taoDoThi(dinh, canh), [dinh, canh]);
  const viTriDau = vi_tri ?? viTriVong(dinh.length, W, H, 95);
  const [pos, setPos] = useState<Diem[]>(viTriDau);
  const [mau, setMau] = useState<number[]>(() => dinh.map(() => -1));
  const [chi, setChi] = useState<{ k: number } | null>(null);
  const soMau = Math.min(6, Math.max(2, so_mau));
  const n = dinh.length;

  const xd = xungDotMau(g, mau);
  const daTo = mau.filter((x) => x >= 0).length;
  const dung = new Set(mau.filter((x) => x >= 0)).size;
  const gc = useMemo(() => demGiaoCat(g, pos), [g, pos]);
  const bdt = useMemo(() => batDangThucPhang(g), [g]);
  const canhCat = new Set(gc.cap.flat());

  const bamDinh = (v: number) => {
    setMau((m) => m.map((x, i) => (i === v ? (x + 2) % (soMau + 1) - 1 : x)));
  };

  let trangThai: string;
  if (daTo === 0) trangThai = 'Chưa tô đỉnh nào.';
  else if (xd.length) trangThai = `Cạnh có hai đầu cùng màu: ${xd.map((i) => tenCanh(g, i)).join(', ')}.`;
  else if (daTo < n) trangThai = `Đã tô ${daTo}/${n} đỉnh, chưa có hai đỉnh kề cùng màu.`;
  else trangThai = `Cách tô hợp lệ, dùng ${dung} màu.`;

  return (
    <Demo
      title={tieu_de ?? (chi_to_mau ? 'Tô màu đồ thị' : 'Tô màu và vẽ phẳng')}
      controls={
        <div class="tt-buttons">
          <button type="button" onClick={() => setMau(toMauThamLam(g))}>
            Tô tham lam (theo thứ tự đỉnh)
          </button>
          <button type="button" onClick={() => setMau(welshPowell(g).mau)}>
            Tô Welsh–Powell
          </button>
          <button
            type="button"
            onClick={() => {
              const r = sacSo(g);
              setMau(r.mau);
              setChi({ k: r.k });
            }}
          >
            Cho xem sắc số
          </button>
          <button type="button" onClick={() => (setMau(dinh.map(() => -1)), setChi(null))}>
            Xoá màu
          </button>
          {!chi_to_mau && (
            <button type="button" onClick={() => setPos(viTriDau)}>
              Vị trí ban đầu
            </button>
          )}
        </div>
      }
      readout={
        <>
          <p data-testid="trang-thai">{trangThai}</p>
          {chi && (
            <p data-testid="sac-so">
              Sắc số χ = {chi.k}: không thể tô bằng {chi.k - 1} màu (đã thử hết mọi cách), và hình đang hiện một cách tô {chi.k} màu.
            </p>
          )}
          {!chi_to_mau && (
            <>
              <p data-testid="giao-cat">
                {gc.so
                  ? `Cách vẽ hiện tại có ${gc.so} cặp cạnh cắt nhau (tô đỏ). Kéo đỉnh để thử bỏ hết giao cắt.`
                  : 'Cách vẽ hiện tại không có cặp cạnh nào cắt nhau: đây là một cách vẽ phẳng.'}
              </p>
              <p data-testid="bat-dang-thuc">
                {bdt.n < 3
                  ? 'Đồ thị dưới 3 đỉnh luôn phẳng.'
                  : bdt.viPham
                    ? `m = ${bdt.m} > ${bdt.gioiHan} = ${bdt.khongTamGiac ? `2 · ${bdt.n} − 4` : `3 · ${bdt.n} − 6`}${bdt.khongTamGiac ? ' (không có tam giác)' : ''}, nên đồ thị không phẳng: kéo thế nào cũng còn giao cắt.`
                    : `m = ${bdt.m} ≤ ${bdt.khongTamGiac ? `2 · ${bdt.n} − 4` : `3 · ${bdt.n} − 6`} = ${bdt.gioiHan}${bdt.khongTamGiac ? ' (không có tam giác)' : ''}: bất đẳng thức không loại được; thử tìm cách vẽ phẳng.`}
              </p>
            </>
          )}
        </>
      }
      note={`Bấm một đỉnh để đổi màu (lần lượt ${soMau} màu rồi về chưa tô); số nhỏ cạnh đỉnh là số hiệu màu.${chi_to_mau ? '' : ' Kéo đỉnh để vẽ lại; cạnh tô đỏ đang cắt một cạnh khác.'}`}
    >
      <KhungDoThi
        g={g}
        pos={pos}
        W={W}
        H={H}
        phuDe={(v) => (mau[v]! >= 0 ? TEN_MAU[mau[v]!] : undefined)}
        lopDinh={(v) => (mau[v]! >= 0 ? `mau mau-${mau[v]}` : '')}
        lopCanh={(i) => [xd.includes(i) ? 'loai' : '', !chi_to_mau && canhCat.has(i) ? 'cat' : ''].join(' ')}
        onBamDinh={bamDinh}
        onKeoDinh={chi_to_mau ? undefined : (i, p) => setPos((ps) => ps.map((q, j) => (j === i ? p : q)))}
        moTa="Đồ thị để tô màu"
      />
    </Demo>
  );
}
