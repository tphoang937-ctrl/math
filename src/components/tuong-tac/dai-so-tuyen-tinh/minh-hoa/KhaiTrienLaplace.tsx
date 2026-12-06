import { useMemo, useState } from 'preact/hooks';
import { Demo, Select } from '../../core';
import { docPhanSo, laKhong, ps, toNumber, toTex, type PhanSo } from '../lib/phan-so';
import type { MaTran } from '../lib/ma-tran';
import { goiYKhaiTrien, khaiTrien, type TheoDong } from '../lib/dinh-thuc';
import { BangMaTran } from './chung/BangMaTran';
import { Tex } from './chung/Tex';
import { chiSo } from './chung/chu';

export interface KhaiTrienLaplaceProps {
  /** ma trận vuông; phần tử là số hoặc chuỗi phân số "3/2" */
  maTran: (number | string)[][];
  tieuDe?: string;
}

const doc = (x: number | string): PhanSo => (typeof x === 'number' ? ps(x) : (docPhanSo(x) ?? ps(0)));
const sangKhoa = (t: TheoDong) => ('hang' in t ? `hang-${t.hang}` : `cot-${t.cot}`);
const tuKhoa = (s: string): TheoDong => {
  const [loai, k] = s.split('-');
  return loai === 'hang' ? { hang: Number(k) } : { cot: Number(k) };
};
const ngoac = (tex: string) => (tex.startsWith('-') ? `(${tex})` : tex);

/**
 * Khai triển Laplace theo một hàng hoặc một cột: mỗi số hạng là phần tử · (−1)^(i+j) · định thức con.
 * Chọn dòng khai triển (mặc định dòng nhiều số 0 nhất); bấm một số hạng để thấy hàng, cột bị gạch.
 */
export default function KhaiTrienLaplace({ maTran, tieuDe }: KhaiTrienLaplaceProps) {
  const M: MaTran = useMemo(() => maTran.map((h) => h.map(doc)), [maTran]);
  const n = M.length;
  const goiY = useMemo(() => goiYKhaiTrien(M), [M]);
  const [khoa, setKhoa] = useState(sangKhoa(goiY));
  const [chon, setChon] = useState<number | null>(null);
  const theo = tuKhoa(khoa);
  const kt = useMemo(() => khaiTrien(M, tuKhoa(khoa)), [M, khoa]);
  const sh = chon === null ? null : kt.soHang[chon]!;

  const options = [
    ...Array.from({ length: n }, (_, k) => ({ value: `hang-${k}`, label: `hàng ${k + 1}` })),
    ...Array.from({ length: n }, (_, k) => ({ value: `cot-${k}`, label: `cột ${k + 1}` })),
  ];
  const tenGoiY = 'hang' in goiY ? `hàng ${goiY.hang + 1}` : `cột ${goiY.cot + 1}`;
  const trongDong = (i: number, j: number) => ('hang' in theo ? i === theo.hang : j === theo.cot);

  return (
    <Demo
      title={tieuDe ?? 'Khai triển định thức theo một hàng hoặc một cột'}
      controls={
        <Select
          label="Khai triển theo"
          value={khoa}
          options={options}
          onChange={(v) => {
            setKhoa(v);
            setChon(null);
          }}
        />
      }
      readout={
        <div>
          <ol class="dstt-so-hang">
            {kt.soHang.map((s, k) => {
              const ten = `M_{${s.i + 1}${s.j + 1}}`;
              const dau = s.dau === 1 ? '+' : '-';
              const tex = laKhong(s.phanTu)
                ? `${dau}\\,0 \\cdot ${ten} = 0`
                : `${dau}\\,${ngoac(toTex(s.phanTu))} \\cdot ${ten} = ${dau}\\,${ngoac(toTex(s.phanTu))} \\cdot ${ngoac(toTex(s.dinhThucCon))} = ${toTex(s.giaTri)}`;
              return (
                <li key={k}>
                  <button
                    type="button"
                    aria-pressed={chon === k}
                    aria-label={`Số hạng hàng ${s.i + 1}, cột ${s.j + 1}`}
                    onClick={() => setChon(chon === k ? null : k)}
                  >
                    <Tex tex={tex} />
                  </button>
                </li>
              );
            })}
          </ol>
          <p data-det={String(toNumber(kt.tong))}>
            det A = tổng các số hạng = <strong><Tex tex={toTex(kt.tong)} /></strong>
          </p>
          {sh && (
            <div class="dstt-phan-bu">
              <p>
                M{chiSo(sh.i + 1)}{chiSo(sh.j + 1)}: bỏ hàng {sh.i + 1} và cột {sh.j + 1}, dấu (−1)^{sh.i + sh.j + 2} ={' '}
                {sh.dau === 1 ? '+1' : '−1'}.
              </p>
              {sh.phanBu.length > 0 && <BangMaTran maTran={sh.phanBu} nhan={`Ma trận con M${sh.i + 1}${sh.j + 1}`} />}
              <p>
                det M{chiSo(sh.i + 1)}{chiSo(sh.j + 1)} = <Tex tex={toTex(sh.dinhThucCon)} />
              </p>
            </div>
          )}
        </div>
      }
      note={`Gợi ý: ${tenGoiY} có nhiều số 0 nhất. Số hạng ứng với phần tử 0 bằng 0, không cần tính định thức con. Đổi dòng khai triển: các số hạng khác đi nhưng tổng luôn như nhau.`}
    >
      <BangMaTran
        maTran={M}
        nhan="Ma trận A"
        danhDau={(i, j) => (sh ? (i === sh.i || j === sh.j ? 'xoa' : undefined) : trongDong(i, j) ? 'dong' : undefined)}
      />
    </Demo>
  );
}
