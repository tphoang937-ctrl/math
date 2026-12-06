import { useMemo, useState } from 'preact/hooks';
import { Demo } from '../../core';
import { docPhanSo, ps, toNumber, toTex, type PhanSo } from '../lib/phan-so';
import type { MaTran } from '../lib/ma-tran';
import { moTaPhep, type PhepBienDoi } from '../lib/khu-gauss';
import { dinhThucBangKhu } from '../lib/dinh-thuc';
import { BangMaTran } from './chung/BangMaTran';
import { Tex } from '../../core';

export interface DinhThucTamGiacProps {
  maTran: (number | string)[][];
  tieuDe?: string;
}

const doc = (x: number | string): PhanSo => (typeof x === 'number' ? ps(x) : (docPhanSo(x) ?? ps(0)));
const doiHang = (p: PhepBienDoi) => (p.loai === 'doi-cho' ? [p.i, p.j] : [p.i]);
const ngoac = (tex: string) => (tex.startsWith('-') ? `(${tex})` : tex);

/**
 * Tính định thức bằng cách đưa về tam giác trên: đổi chỗ hai hàng làm định thức đổi dấu,
 * cộng bội của một hàng vào hàng khác giữ nguyên định thức; cuối cùng nhân các phần tử chéo.
 */
export default function DinhThucTamGiac({ maTran, tieuDe }: DinhThucTamGiacProps) {
  const M0: MaTran = useMemo(() => maTran.map((h) => h.map(doc)), [maTran]);
  const r = useMemo(() => dinhThucBangKhu(M0), [M0]);
  const N = r.buoc.length;
  const [k, setK] = useState(0);
  const b = k > 0 ? r.buoc[k - 1]! : null;
  const hienTai = b ? b.maTran : M0;
  const dau = b ? b.dau : 1;
  const xong = k === N;

  return (
    <Demo
      title={tieuDe ?? 'Tính định thức bằng biến đổi về dạng tam giác'}
      controls={
        <>
          <button type="button" onClick={() => setK(0)} disabled={k === 0}>
            Về đầu
          </button>
          <button type="button" onClick={() => setK(Math.max(0, k - 1))} disabled={k === 0}>
            Bước trước
          </button>
          <button type="button" onClick={() => setK(Math.min(N, k + 1))} disabled={k === N}>
            Bước tiếp
          </button>
          <button type="button" onClick={() => setK(N)} disabled={k === N}>
            Tới cuối
          </button>
        </>
      }
      readout={
        <div>
          <p>
            Bước {k}/{N}
            {b && (
              <>
                {': '}
                <Tex tex={moTaPhep(b.phep)} />.{' '}
                {b.phep.loai === 'doi-cho'
                  ? 'Đổi chỗ hai hàng: định thức đổi dấu.'
                  : 'Cộng một bội của hàng khác vào một hàng: định thức không đổi.'}
              </>
            )}
          </p>
          <p>
            <Tex tex={`\\det A = ${dau === 1 ? '' : '-'}\\det M`} />, với M là ma trận hiện tại.
          </p>
          {xong && (
            <p data-det={String(toNumber(r.giaTri))}>
              Ma trận đã có dạng tam giác trên, định thức của nó bằng tích các phần tử trên đường chéo:{' '}
              <Tex tex={`\\det A = ${dau === 1 ? '' : '-\\left('}${r.cheo.map((x) => ngoac(toTex(x))).join(' \\cdot ')}${dau === 1 ? '' : '\\right)'} = ${toTex(r.giaTri)}`} />
            </p>
          )}
        </div>
      }
      note="Thuật toán chọn phần tử trụ ưu tiên ±1 như khi làm tay. Nếu trên đường chéo có số 0 thì định thức bằng 0."
    >
      <BangMaTran
        maTran={hienTai}
        nhan="Ma trận hiện tại"
        hangDoi={b ? doiHang(b.phep) : []}
        danhDau={(i, j) => (xong && i === j ? 'truc' : undefined)}
      />
    </Demo>
  );
}
