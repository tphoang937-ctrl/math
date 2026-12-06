import { useMemo, useRef, useState } from 'preact/hooks';
import { BanPhimKyHieu, BO_KY_HIEU, Demo } from '../../core';
import { ps, docPhanSo, toNumber, type PhanSo } from '../lib/phan-so';
import { co, type MaTran } from '../lib/ma-tran';
import { khuGauss, apDung, moTaPhep, laBacThang, laBacThangRutGon, phanLoaiNghiem, type PhepBienDoi } from '../lib/khu-gauss';
import { BangMaTran } from './chung/BangMaTran';
import { DuongThangHe } from './chung/DuongThangHe';
import { KetLuanNghiem } from './chung/KetLuanNghiem';
import { Tex } from '../../core';

export interface KhuGaussProps {
  /** ma trận ban đầu; phần tử là số hoặc chuỗi phân số "3/2" */
  maTran: (number | string)[][];
  /** số cột hệ số: có thì vẽ vạch dọc sau cột đó (ma trận bổ sung [A | b] hoặc [A | I]) */
  soCotHeSo?: number;
  /** tự động chạy tới dạng bậc thang rút gọn (Gauss–Jordan) */
  rutGon?: boolean;
  tieuDe?: string;
}

const doc = (x: number | string): PhanSo => (typeof x === 'number' ? ps(x) : (docPhanSo(x) ?? ps(0)));
const doiHang = (p: PhepBienDoi) => (p.loai === 'doi-cho' ? [p.i, p.j] : [p.i]);

/**
 * Khử Gauss từng bước với phân số chính xác. Hai chế độ:
 *  - Tự động: phát lại từng phép biến đổi do thuật toán chọn (trụ ưu tiên ±1 như làm tay).
 *  - Tự làm: người học tự chọn phép biến đổi sơ cấp và áp dụng, có hoàn tác.
 * Hệ hai ẩn thì vẽ mỗi phương trình thành một đường thẳng: giao điểm không đổi qua mọi bước.
 */
export default function KhuGauss({ maTran, soCotHeSo, rutGon = false, tieuDe }: KhuGaussProps) {
  const M0: MaTran = useMemo(() => maTran.map((h) => h.map(doc)), [maTran]);
  const [m, n] = co(M0);
  const laHe = soCotHeSo !== undefined && soCotHeSo === n - 1;
  const r = useMemo(() => khuGauss(M0, { rutGon, soCotTruc: soCotHeSo }), [M0, rutGon, soCotHeSo]);
  const [cheDo, setCheDo] = useState<'tu-dong' | 'tu-lam'>('tu-dong');
  const [k, setK] = useState(0);
  const [lichSu, setLichSu] = useState<{ phep: PhepBienDoi; maTran: MaTran }[]>([]);
  const [loai, setLoai] = useState<PhepBienDoi['loai']>('cong');
  const [hi, setHi] = useState(1);
  const [hj, setHj] = useState(0);
  const [hk, setHk] = useState('-1');
  const oK = useRef<HTMLInputElement>(null);
  const [loi, setLoi] = useState('');

  const N = r.buoc.length;
  const tuDong = cheDo === 'tu-dong';
  const cuoiTuLam = lichSu[lichSu.length - 1];
  const hienTai = tuDong ? (k === 0 ? M0 : r.buoc[k - 1]!.maTran) : (cuoiTuLam?.maTran ?? M0);
  const phepVua = tuDong ? (k > 0 ? r.buoc[k - 1]!.phep : null) : (cuoiTuLam?.phep ?? null);
  const xong = tuDong ? k === N : laBacThang(hienTai);
  const kl = laHe ? phanLoaiNghiem(M0) : null;
  const laNghichDao = soCotHeSo !== undefined && n === 2 * soCotHeSo && m === soCotHeSo;
  const truc = useMemo(() => {
    const s = new Set<string>();
    if (!laBacThang(hienTai)) return s;
    hienTai.forEach((h, i) => {
      const j = h.findIndex((x, c) => x.t !== 0n && (soCotHeSo === undefined || c < soCotHeSo));
      if (j >= 0) s.add(`${i},${j}`);
    });
    return s;
  }, [hienTai, soCotHeSo]);

  const apDungTay = () => {
    setLoi('');
    try {
      let phep: PhepBienDoi;
      if (loai === 'doi-cho') phep = { loai, i: hi, j: hj };
      else {
        const kk = docPhanSo(hk);
        if (!kk) throw new Error('Hệ số k chưa hợp lệ (ví dụ: -3, 1/2)');
        phep = loai === 'nhan' ? { loai, i: hi, k: kk } : { loai, i: hi, j: hj, k: kk };
      }
      if (phep.loai === 'doi-cho' && phep.i === phep.j) throw new Error('Chọn hai hàng khác nhau để đổi chỗ');
      setLichSu([...lichSu, { phep, maTran: apDung(hienTai, phep) }]);
    } catch (e) {
      setLoi((e as Error).message);
    }
  };

  const hangOpts = Array.from({ length: m }, (_, i) => ({ value: String(i), label: `h${i + 1}` }));
  const hai = laHe && n === 3;
  const nghiem2 = kl && kl.loai === 'duy-nhat' && hai ? ([toNumber(kl.x[0]!), toNumber(kl.x[1]!)] as [number, number]) : null;

  return (
    <Demo
      title={tieuDe ?? (rutGon ? 'Khử Gauss–Jordan từng bước' : 'Khử Gauss từng bước')}
      controls={
        <>
          <div class="tt-buttons" role="group" aria-label="Chế độ">
            <button type="button" aria-pressed={tuDong} onClick={() => setCheDo('tu-dong')}>
              Xem thuật toán
            </button>
            <button type="button" aria-pressed={!tuDong} onClick={() => setCheDo('tu-lam')}>
              Tự làm
            </button>
          </div>
          {tuDong ? (
            <div class="tt-buttons">
              <button type="button" onClick={() => setK(0)} disabled={k === 0}>
                ⏮ Về đầu
              </button>
              <button type="button" onClick={() => setK(Math.max(0, k - 1))} disabled={k === 0}>
                ◀ Bước trước
              </button>
              <button type="button" onClick={() => setK(Math.min(N, k + 1))} disabled={k === N}>
                Bước tiếp ▶
              </button>
              <button type="button" onClick={() => setK(N)} disabled={k === N}>
                Tới cuối ⏭
              </button>
            </div>
          ) : (
            <div class="dstt-tu-lam">
              <label>
                <span>Phép biến đổi</span>
                <select aria-label="Phép biến đổi" value={loai} onChange={(e) => setLoai((e.target as HTMLSelectElement).value as PhepBienDoi['loai'])}>
                  <option value="cong">hᵢ → hᵢ + k·hⱼ</option>
                  <option value="nhan">hᵢ → k·hᵢ (k ≠ 0)</option>
                  <option value="doi-cho">hᵢ ↔ hⱼ</option>
                </select>
              </label>
              <label>
                <span>Hàng được thay (i)</span>
                <select aria-label="Hàng được thay (i)" value={String(hi)} onChange={(e) => setHi(Number((e.target as HTMLSelectElement).value))}>
                  {hangOpts.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>
              {loai !== 'nhan' && (
                <label>
                  <span>Hàng nguồn (j)</span>
                  <select aria-label="Hàng nguồn (j)" value={String(hj)} onChange={(e) => setHj(Number((e.target as HTMLSelectElement).value))}>
                    {hangOpts.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {loai !== 'doi-cho' && (
                <label>
                  <span>Hệ số k</span>
                  <input ref={oK} aria-label="Hệ số k" value={hk} size={6} onInput={(e) => setHk((e.target as HTMLInputElement).value)} />
                </label>
              )}
              {loai !== 'doi-cho' && <BanPhimKyHieu ky_hieu={BO_KY_HIEU.phanSo} o_nhap={oK} />}
              <div class="tt-buttons">
                <button type="button" onClick={apDungTay}>
                  Áp dụng
                </button>
                <button type="button" onClick={() => setLichSu(lichSu.slice(0, -1))} disabled={lichSu.length === 0}>
                  Hoàn tác
                </button>
                <button type="button" onClick={() => setLichSu([])} disabled={lichSu.length === 0}>
                  Làm lại từ đầu
                </button>
              </div>
              {loi && <p class="tt-bad">{loi}</p>}
            </div>
          )}
        </>
      }
      readout={
        <>
          <p>
            {tuDong ? `Bước ${k}/${N}` : `Đã làm ${lichSu.length} phép biến đổi`}
            {phepVua ? (
              <>
                {': '}
                <Tex tex={moTaPhep(phepVua)} />
              </>
            ) : (
              ': ma trận ban đầu'
            )}
          </p>
          {xong && (
            <p>
              {laBacThangRutGon(hienTai)
                ? 'Ma trận đã ở dạng bậc thang rút gọn.'
                : laBacThang(hienTai)
                  ? 'Ma trận đã ở dạng bậc thang.'
                  : ''}{' '}
              {!laHe && laBacThang(hienTai) && `Số hàng khác 0 (hạng) = ${hienTai.filter((h) => h.some((x) => x.t !== 0n)).length}.`}
            </p>
          )}
          {xong && kl && <KetLuanNghiem k={kl} />}
          {xong && laNghichDao && tuDong && (
            <p>
              {r.cotTruc.length === m ? (
                <span class="tt-ok">Nửa trái đã thành I nên A khả nghịch; nửa phải chính là A⁻¹.</span>
              ) : (
                <span class="tt-bad">
                  Nửa trái chỉ có {r.cotTruc.length} trụ (&lt; {m}), xuất hiện hàng 0 ở nửa trái: A không khả nghịch.
                </span>
              )}
            </p>
          )}
        </>
      }
      note={
        laHe
          ? 'Ô viền đậm là phần tử trụ; hàng vừa thay đổi được tô nền. Ba phép biến đổi sơ cấp không làm thay đổi tập nghiệm của hệ.'
          : 'Ô viền đậm là phần tử trụ; hàng vừa thay đổi được tô nền.'
      }
    >
      <div class="dstt-gauss">
        <BangMaTran
          maTran={hienTai}
          vach={soCotHeSo}
          hangDoi={phepVua ? doiHang(phepVua) : []}
          danhDau={(i, j) => (truc.has(`${i},${j}`) ? 'truc' : undefined)}
          nhan="Ma trận ở bước hiện tại"
        />
        {hai && <DuongThangHe maTran={hienTai} nghiem={nghiem2} />}
      </div>
    </Demo>
  );
}
