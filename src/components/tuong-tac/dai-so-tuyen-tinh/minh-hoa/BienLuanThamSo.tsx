import { useMemo, useRef, useState } from 'preact/hooks';
import { BanPhimKyHieu, BO_KY_HIEU, Demo, Slider } from '../../core';
import { ps, docPhanSo, toText, toNumber, type PhanSo } from '../lib/phan-so';
import { dinhThuc, type MaTran } from '../lib/ma-tran';
import { khuGauss, phanLoaiNghiem } from '../lib/khu-gauss';
import { docDaThuc, giaTri, daThucTex, type DaThuc } from '../lib/bieu-thuc-m';
import { BangMaTran } from './chung/BangMaTran';
import { DuongThangHe } from './chung/DuongThangHe';
import { KetLuanNghiem } from './chung/KetLuanNghiem';
import { Tex } from '../../core';

export interface BienLuanThamSoProps {
  /** ma trận bổ sung [A | b], phần tử là đa thức theo m dạng chuỗi: "3", "m", "2m-1", "m^2" */
  heSo: string[][];
  giaTriDau?: number;
  min?: number;
  max?: number;
  thamSo?: string;
}

/**
 * Biện luận hệ phương trình theo tham số: kéo m (hoặc nhập chính xác một phân số), ma trận
 * bổ sung được thay số và khử lại ngay; so sánh r(A) với r(Ā) theo định lý Kronecker–Capelli.
 */
export default function BienLuanThamSo({ heSo, giaTriDau = 0, min = -5, max = 5, thamSo = 'm' }: BienLuanThamSoProps) {
  const P: DaThuc[][] = useMemo(
    () =>
      heSo.map((h) =>
        h.map((s) => {
          const p = docDaThuc(s, thamSo);
          if (!p) throw new Error(`BienLuanThamSo: không đọc được "${s}"`);
          return p;
        }),
      ),
    [heSo, thamSo],
  );
  const [mv, setMv] = useState<PhanSo>(ps(giaTriDau));
  const [nhap, setNhap] = useState(toText(ps(giaTriDau)).replace('−', '-'));
  const oNhap = useRef<HTMLInputElement>(null);
  const nAn = P[0]!.length - 1;
  const M: MaTran = P.map((h) => h.map((p) => giaTri(p, mv)));
  const ech = khuGauss(M, { soCotTruc: nAn }).ketQua;
  const kl = phanLoaiNghiem(M);
  const vuong = P.length === nAn;
  const det = vuong ? dinhThuc(M.map((h) => h.slice(0, nAn))) : null;
  const nghiem2 = nAn === 2 && kl.loai === 'duy-nhat' ? ([toNumber(kl.x[0]!), toNumber(kl.x[1]!)] as [number, number]) : null;
  const heTex = `\\left(\\begin{array}{${'c'.repeat(nAn)}|c} ${P.map((h) => h.map((p) => daThucTex(p, thamSo)).join(' & ')).join(' \\\\ ')} \\end{array}\\right)`;

  return (
    <Demo
      title={`Biện luận hệ phương trình theo tham số ${thamSo}`}
      controls={
        <>
          <Slider
            label={thamSo}
            value={toNumber(mv)}
            min={min}
            max={max}
            step={0.1}
            onChange={(v) => {
              const x = ps(Math.round(v * 10), 10);
              setMv(x);
              setNhap(toText(x).replace('−', '-'));
            }}
          />
          <label class="tt-number">
            <span>Nhập {thamSo} chính xác (ví dụ 4/5)</span>
            <input
              ref={oNhap}
              aria-label={`Nhập ${thamSo} chính xác`}
              value={nhap}
              size={8}
              onInput={(e) => {
                const s = (e.target as HTMLInputElement).value;
                setNhap(s);
                const x = docPhanSo(s);
                if (x) setMv(x);
              }}
            />
          </label>
          <BanPhimKyHieu ky_hieu={BO_KY_HIEU.phanSo} o_nhap={oNhap} />
        </>
      }
      readout={
        <>
          <p>
            Ma trận bổ sung theo {thamSo}: <Tex tex={`\\bar A = ${heTex}`} />
          </p>
          <p>
            Tại {thamSo} = {toText(mv)}
            {det && (
              <>
                : det A = {toText(det)}
                {det.t === 0n ? ' (bằng 0 – cần xét hạng)' : ' (khác 0 nên hệ Cramer, nghiệm duy nhất)'}
              </>
            )}
            .
          </p>
          <KetLuanNghiem k={kl} />
        </>
      }
      note="Bảng là dạng bậc thang của ma trận bổ sung tại giá trị tham số hiện tại. Thử tìm các giá trị làm r(A) giảm: ở đó hệ chuyển sang vô nghiệm hoặc vô số nghiệm."
    >
      <div class="dstt-gauss">
        <BangMaTran maTran={ech} vach={nAn} nhan="Dạng bậc thang của ma trận bổ sung" />
        {nAn === 2 && <DuongThangHe maTran={M} nghiem={nghiem2} />}
      </div>
    </Demo>
  );
}
