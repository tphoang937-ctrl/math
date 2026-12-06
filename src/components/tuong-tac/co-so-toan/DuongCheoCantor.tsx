import { useState } from 'preact/hooks';
import { Demo, PlayerControls, Select, usePlayer } from '../core';
import { chuSoMoi, danhSachNgauNhien, dungSoCantor, khaiTrien, viTriKhac } from './lib/luc-luong';
import './co-so-toan.css';

export interface DuongCheoCantorProps {
  /** số dòng của danh sách (khi không truyền danh_sach) */
  n?: number;
  /** danh sách cố định: các xâu chữ số sau dấu phẩy, ví dụ "5123" là 0,5123… */
  danh_sach?: string[];
}

type Mau = 'ngau-nhien' | 'huu-ti';

const DUOI = '₀₁₂₃₄₅₆₇₈₉';
export const chiSoDuoi = (k: number) => [...String(k)].map((c) => DUOI[Number(c)]).join('');

/** Vài số hữu tỉ trong (0; 1) để thấy danh sách "đẹp" cũng bị đường chéo bỏ sót. */
const HUU_TI: [number, number][] = [
  [1, 2],
  [1, 3],
  [2, 7],
  [3, 8],
  [5, 9],
  [1, 6],
  [4, 7],
  [7, 11],
  [2, 13],
  [9, 10],
];

export default function DuongCheoCantor({ n: nMacDinh = 6, danh_sach }: DuongCheoCantorProps) {
  const [mau, setMau] = useState<Mau>('ngau-nhien');
  const [seed, setSeed] = useState(2036);
  const [chon, setChon] = useState<number | null>(null);
  const n = danh_sach ? danh_sach.length : Math.min(nMacDinh, HUU_TI.length);
  const k = n + 3; // số chữ số hiển thị mỗi dòng
  const player = usePlayer({ steps: n + 1, duration: 900 * (n + 1) });
  const buoc = player.step;

  let ds: string[];
  let nhan: (string | null)[];
  if (danh_sach) {
    ds = danh_sach;
    nhan = ds.map(() => null);
  } else if (mau === 'huu-ti') {
    ds = HUU_TI.slice(0, n).map(([p, q]) => khaiTrien(p, q, k));
    nhan = HUU_TI.slice(0, n).map(([p, q]) => `${p}/${q}`);
  } else {
    ds = danhSachNgauNhien(n, k, seed);
    nhan = ds.map(() => null);
  }
  const y = dungSoCantor(ds, buoc);
  const doiDanhSach = (f: () => void) => {
    f();
    setChon(null);
    player.reset();
  };

  const khac = chon !== null && chon < buoc ? viTriKhac(y, ds[chon]) : -1;
  const x = (i: number) => `x${chiSoDuoi(i + 1)}`;

  let loiBuoc;
  if (buoc === 0) {
    loiBuoc = <p>Bấm ▶| để dựng y từng chữ số: ở bước n, nhìn chữ số thứ n của xₙ (ô trên đường chéo) và chọn cho y một chữ số khác.</p>;
  } else {
    const i = buoc - 1;
    const d = Number(ds[i][i]);
    loiBuoc = (
      <p>
        Bước {buoc}: chữ số thứ {buoc} của {x(i)} là {d}, nên chữ số thứ {buoc} của y là {chuSoMoi(d)} (quy tắc: 5 → 4, chữ số khác → 5). Vậy
        y ≠ {x(i)}.
        {buoc === n && (
          <>
            {' '}
            <strong>Xong: y = 0,{y}…, và y khác mọi số trong danh sách</strong> (khác xₙ ở chữ số thứ n), nên danh sách này không chứa hết (0; 1). Danh sách thật vô hạn, nhưng lập luận giống hệt: bước n chỉ cần dòng n.
          </>
        )}
      </p>
    );
  }

  return (
    <Demo
      title="Đường chéo Cantor"
      controls={
        <>
          <PlayerControls player={player} stepped label="Dựng y" />
          {!danh_sach && (
            <div class="cst-hang">
              <Select<Mau>
                label="Danh sách"
                value={mau}
                options={[
                  { value: 'ngau-nhien', label: 'ngẫu nhiên' },
                  { value: 'huu-ti', label: 'các số hữu tỉ' },
                ]}
                onChange={(v) => doiDanhSach(() => setMau(v))}
              />
              {mau === 'ngau-nhien' && (
                <button type="button" class="cst-nut" onClick={() => doiDanhSach(() => setSeed((s) => s + 1))}>
                  Danh sách khác
                </button>
              )}
            </div>
          )}
        </>
      }
      readout={
        <>
          {loiBuoc}
          {chon !== null &&
            (chon < buoc ? (
              <p>
                y và {x(chon)} khác nhau ở chữ số thứ {khac + 1}
                {khac < chon ? ` (khác sớm hơn cả đường chéo, nhưng chữ số thứ ${chon + 1} chắc chắn khác)` : ' (ô trên đường chéo)'}.
              </p>
            ) : (
              <p>
                Dựng tới bước {chon + 1} thì mới so được y với {x(chon)}.
              </p>
            ))}
        </>
      }
      note="Mỗi dòng là một số trong (0; 1) viết dạng thập phân. Bấm ▶| (hoặc Dựng y) để đi từng bước; bấm tên một dòng để so y với số đó. Thử “Danh sách khác” nhiều lần: không danh sách nào thoát."
    >
      <div class="cst-cuon">
        <table class="cst-cantor">
          <thead>
            <tr>
              <th />
              <th />
              {Array.from({ length: k }, (_, j) => (
                <th key={j} class="cst-cantor-cot">
                  {j + 1}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ds.map((s, i) => (
              <tr key={i} class={`cst-cantor-hang${chon === i ? ' cst-chon' : ''}`}>
                <th>
                  <button type="button" class="cst-nut" aria-label={`So y với ${x(i)}`} aria-pressed={chon === i} onClick={() => setChon(chon === i ? null : i)}>
                    {x(i)}
                  </button>
                </th>
                <td class="cst-cantor-dau">{nhan[i] ? `${nhan[i]} = 0,` : '0,'}</td>
                {[...s].map((c, j) => {
                  const lop = [j === i ? 'cst-cheo' : '', j === i && i < buoc ? 'cst-dung' : '', chon === i && j === khac ? 'cst-khac' : ''].filter(Boolean).join(' ');
                  return (
                    <td key={j} class={lop || undefined}>
                      {c}
                    </td>
                  );
                })}
              </tr>
            ))}
            <tr class="cst-cantor-y">
              <th>y</th>
              <td class="cst-cantor-dau">0,</td>
              {Array.from({ length: n }, (_, j) => (
                <td key={j} class={[j < buoc ? 'cst-moi' : 'cst-chua', j === khac ? 'cst-khac' : ''].filter(Boolean).join(' ')}>
                  {j < buoc ? y[j] : '?'}
                </td>
              ))}
              {Array.from({ length: k - n }, (_, j) => (
                <td key={`t${j}`} class="cst-chua">
                  {j === 0 ? '…' : ''}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </Demo>
  );
}
