import { useMemo, useState } from 'preact/hooks';
import { Demo, Plot, FunctionGraph, Select, Slider, Toggle } from '../core';
import { fmt } from '../../../lib/math/format';
import { normalCdf, normalPdf } from './lib/phan-phoi';
import { PHAN_PHOI_TONG, phanPhoiTong, khoangCachKolmogorov, canBerryEsseen, type LoaiTong } from './lib/dac-trung';
import Cot from './Cot';
import Duong from './Duong';
import './xac-suat.css';

const Z = 4;

/**
 * Định lý giới hạn trung tâm, tính chính xác (không mô phỏng): phân phối của Z_n = (S_n − nμ)/(σ√n)
 * so với N(0; 1). Đọc khoảng cách Kolmogorov sup|F_n − Φ| và cận Berry–Esseen 0,4748 ρ/(σ³√n).
 */
export default function TongChuanHoa({ phan_phoi = 'mu', n: n0 = 1, tham_so }: { phan_phoi?: LoaiTong; n?: number; tham_so?: number }) {
  const [loai, setLoai] = useState<LoaiTong>(phan_phoi);
  const [nChon, setN] = useState(n0);
  const [ths, setThs] = useState<Partial<Record<LoaiTong, number>>>(tham_so !== undefined ? { [phan_phoi]: tham_so } : {});
  const [hamPP, setHamPP] = useState(false);
  const d = PHAN_PHOI_TONG[loai];
  const th = ths[loai] ?? d.thamSo?.macDinh ?? 1;
  const n = Math.min(nChon, d.nMax);
  const F = useMemo(() => phanPhoiTong(loai, th, n), [loai, th, n]);
  const kc = useMemo(() => khoangCachKolmogorov(loai, th, n), [loai, th, n]);
  const be = canBerryEsseen(d.rho(th), d.sigma(th), n);
  const sd = d.sigma(th) * Math.sqrt(n);

  // rời rạc: cột theo thang mật độ (xác suất × σ√n, vì các nguyên tử cách nhau 1/(σ√n))
  const trong = F.diem ? F.diem.z.map((z, i) => ({ z, p: F.diem!.p[i] })).filter((o) => Math.abs(o.z) <= Z + 0.5) : [];
  const yMaxMd = Math.max(0.45, ...(F.matDo ? Array.from({ length: 161 }, (_, i) => F.matDo!(-Z + i * 0.05)) : trong.map((o) => o.p * sd))) * 1.1;
  const bac: [number, number][] = [];
  if (F.diem) {
    let cum = 0;
    bac.push([-Z, 0]);
    F.diem.z.forEach((z, i) => {
      if (z < -Z) {
        cum += F.diem!.p[i];
        bac[0] = [-Z, cum];
        return;
      }
      if (z > Z) return;
      bac.push([z, cum]);
      cum += F.diem!.p[i];
      bac.push([z, cum]);
    });
    bac.push([Z, cum]);
  }

  return (
    <Demo
      title="Định lý giới hạn trung tâm: phân phối chính xác của tổng chuẩn hoá"
      controls={
        <>
          <Select<LoaiTong>
            label="Phân phối của mỗi số hạng"
            value={loai}
            options={(Object.keys(PHAN_PHOI_TONG) as LoaiTong[]).map((v) => ({ value: v, label: PHAN_PHOI_TONG[v].ten }))}
            onChange={setLoai}
          />
          {d.thamSo && (
            <Slider
              label={d.thamSo.nhan}
              value={th}
              min={d.thamSo.min}
              max={d.thamSo.max}
              step={d.thamSo.step}
              onChange={(v) => setThs({ ...ths, [loai]: v })}
              format={(v) => fmt(v, 2)}
            />
          )}
          <Slider label="n (số số hạng)" value={n} min={1} max={d.nMax} step={1} onChange={(v) => setN(Math.round(v))} format={(v) => String(Math.round(v))} />
          <Toggle label="Xem hàm phân phối thay cho mật độ" checked={hamPP} onChange={setHamPP} />
        </>
      }
      readout={
        <>
          <p>
            Zₙ = (Sₙ − nμ)/(σ√n) với μ = {fmt(d.mu(th), 4)}, σ = {fmt(d.sigma(th), 4)}. P(Zₙ ≤ 1) = {fmt(F.cdf(1), 4)}, so với Φ(1) = {fmt(normalCdf(1), 4)}.
          </p>
          <p>
            <strong>Khoảng cách sup |P(Zₙ ≤ z) − Φ(z)| = {fmt(kc, 4)}</strong>; cận Berry–Esseen 0,4748·ρ/(σ³√n) = {fmt(be, 4)}
            {be >= 1 ? ' (chưa có ý nghĩa khi n nhỏ)' : ''}.
          </p>
        </>
      }
      note={
        d.roiRac
          ? 'Mỗi cột là P(Sₙ = k) nhân với σ√n, đặt tại z = (k − nμ)/(σ√n), để diện tích cột bằng xác suất và so được với mật độ chuẩn (đường đứt nét). Tăng n: các cột dày lên và ôm lấy hình chuông; với p hoặc λ nhỏ (phân phối lệch) cần n lớn hơn hẳn. Hàm phân phối là bậc thang, nên khoảng cách tới Φ giảm chậm, cỡ 1/√n.'
          : 'Đường liền là mật độ chính xác của Zₙ (đều: phân phối Irwin–Hall; mũ: phân phối Gamma), đường đứt nét là mật độ chuẩn. Phân phối đều đối xứng nên khớp rất nhanh (n = 3 đã khó phân biệt); phân phối mũ lệch phải nên chậm hơn hẳn.'
      }
    >
      {hamPP ? (
        <Plot x={[-Z, Z]} y={[-0.03, 1.05]} height={300} label={`Hàm phân phối của Zₙ với n = ${n} so với Φ`} xLabel="z" yLabel="P(Zₙ ≤ z)">
          <FunctionGraph f={(z) => normalCdf(z)} tone="nhat" dashed />
          {F.diem ? <Duong pts={bac} tone="chinh" /> : <FunctionGraph f={F.cdf} tone="chinh" />}
        </Plot>
      ) : (
        <Plot x={[-Z, Z]} y={[0, yMaxMd]} height={300} label={`Mật độ của Zₙ với n = ${n} so với mật độ chuẩn`} xLabel="z" yLabel="mật độ">
          {F.diem ? (
            <Cot x={trong.map((o) => o.z)} p={trong.map((o) => o.p * sd)} rong={Math.min(0.9 / sd, 1.2)} />
          ) : (
            <FunctionGraph f={F.matDo!} tone="chinh" />
          )}
          <FunctionGraph f={(z) => normalPdf(z)} tone="nhat" dashed />
        </Plot>
      )}
    </Demo>
  );
}
