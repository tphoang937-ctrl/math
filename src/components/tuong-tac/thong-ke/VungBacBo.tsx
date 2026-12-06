import { useState } from 'preact/hooks';
import { Demo, Plot, FunctionGraph, Polygon, Segment, Label, Slider, Select, Toggle } from '../core';
import { fmt } from '../../../lib/math/format';
import { normalPdf, tPdf } from '../xac-suat/lib/phan-phoi';
import { simpson } from '../xac-suat/lib/lien-tuc';
import { pValue, giaTriToiHan, type Phia } from './lib/kiem-dinh';
import './thong-ke.css';

const vung = (f: (x: number) => number, a: number, b: number, n = 80): [number, number][] => {
  if (b <= a) return [];
  return [[a, 0], ...Array.from({ length: n + 1 }, (_, i): [number, number] => [a + ((b - a) * i) / n, f(a + ((b - a) * i) / n)]), [b, 0]];
};

/**
 * Miền bác bỏ và p-value trên phân phối của thống kê kiểm định khi H₀ đúng; tuỳ chọn hiện
 * phân phối khi H₁ đúng (dịch đi một hiệu chuẩn hoá d) để thấy β và lực kiểm định.
 */
export default function VungBacBo({
  phan_phoi = 'z',
  df: df0 = 20,
  phia: phia0 = 'hai',
  alpha: a0 = 0.05,
  gia_tri = 1.5,
  hien_h1 = false,
  hieu: d0 = 2,
}: {
  phan_phoi?: 'z' | 't';
  df?: number;
  phia?: Phia;
  alpha?: number;
  gia_tri?: number;
  hien_h1?: boolean;
  hieu?: number;
}) {
  const [pp, setPp] = useState(phan_phoi);
  const [df, setDf] = useState(df0);
  const [phia, setPhia] = useState<Phia>(phia0);
  const [alpha, setAlpha] = useState(a0);
  const [x, setX] = useState(gia_tri);
  const [h1, setH1] = useState(hien_h1);
  const [d, setD] = useState(d0);
  const f = (v: number) => (pp === 'z' ? normalPdf(v) : tPdf(v, df));
  const g = (v: number) => f(v - d);
  const c = giaTriToiHan(alpha, phia, pp, df);
  const p = pValue(x, phia, pp, df);
  const bacBo = p < alpha;
  const L = 5;
  const ky = pp === 'z' ? 'z' : 't';
  // miền chấp nhận [lo, hi]
  const lo = phia === 'hai' ? -c : phia === 'phai' ? -Infinity : c;
  const hi = phia === 'hai' ? c : phia === 'phai' ? c : Infinity;
  const beta = simpson(g, Math.max(lo, d - 12), Math.min(hi, d + 12), 4000);
  const mienTxt =
    phia === 'hai' ? `|${ky}| > ${fmt(c, 3)}` : phia === 'phai' ? `${ky} > ${fmt(c, 3)}` : `${ky} < ${fmt(c, 3)}`;
  const pTxt =
    phia === 'hai' ? `P(|T| ≥ ${fmt(Math.abs(x), 3)})` : phia === 'phai' ? `P(T ≥ ${fmt(x, 3)})` : `P(T ≤ ${fmt(x, 3)})`;
  const xv = Math.max(-L, Math.min(L, x));
  const ax = Math.abs(xv);
  const yMax = 0.45;
  return (
    <Demo
      title="Miền bác bỏ, p-value và lực kiểm định"
      controls={
        <>
          <Select label="Đối thuyết H₁" value={phia} options={[{ value: 'hai', label: 'Hai phía (≠)' }, { value: 'trai', label: 'Phía trái (<)' }, { value: 'phai', label: 'Phía phải (>)' }]} onChange={setPhia} />
          <Select label="Phân phối khi H₀ đúng" value={pp} options={[{ value: 'z', label: 'Chuẩn tắc N(0; 1)' }, { value: 't', label: 'Student t(df)' }]} onChange={setPp} />
          {pp === 't' && <Slider label="Bậc tự do df" value={df} min={1} max={150} step={1} onChange={(v) => setDf(Math.round(v))} />}
          <Slider label="Mức ý nghĩa α" value={alpha} min={0.001} max={0.2} step={0.001} onChange={setAlpha} format={(v) => fmt(v, 3)} />
          <Slider label={`Giá trị quan sát ${ky}`} value={x} min={-4.5} max={4.5} step={0.001} onChange={setX} format={(v) => fmt(v, 3)} />
          <Toggle label="Hiện phân phối khi H₁ đúng (β và lực)" checked={h1} onChange={setH1} />
          {h1 && <Slider label="Hiệu thật chuẩn hoá d = (μ − μ₀)/SE" value={d} min={-4} max={4} step={0.001} onChange={setD} format={(v) => fmt(v, 3)} />}
        </>
      }
      readout={
        <>
          <p class="tk-so">
            Miền bác bỏ mức α = {fmt(alpha, 3)}: {mienTxt}. p-value = {fmt(p, 4)} (bằng {pTxt}).
          </p>
          <p>
            <strong class={bacBo ? 'tk-xau' : 'tk-tot'}>{bacBo ? `Bác bỏ H₀ (p-value < α)` : `Chưa đủ cơ sở bác bỏ H₀ (p-value ≥ α)`}</strong>
          </p>
          {h1 && (
            <p class="tk-so">
              Khi H₁ đúng với d = {fmt(d, 3)}: β = {fmt(beta, 3)} (xác suất không bác bỏ H₀); lực 1 − β = {fmt(1 - beta, 3)}.
            </p>
          )}
        </>
      }
      note="Vùng đỏ: miền bác bỏ, diện tích đúng bằng α (xác suất sai lầm loại I). Vùng xanh dương: p-value, diện tích phần đuôi tính từ giá trị quan sát theo chiều của H₁. Giá trị quan sát rơi vào miền đỏ ⇔ p-value < α. Khi bật H₁: vùng cam dưới đường cong thứ hai là β (sai lầm loại II)."
    >
      <Plot x={[-L, L]} y={[0, yMax]} width={560} height={240} label="Phân phối của thống kê kiểm định" xLabel={ky} yLabel="">
        {phia !== 'phai' && <Polygon points={vung(f, -L, phia === 'hai' ? -c : c)} tone="xau" opacity={0.4} />}
        {phia !== 'trai' && <Polygon points={vung(f, c, L)} tone="xau" opacity={0.4} />}
        {phia === 'phai' && <Polygon points={vung(f, xv, L)} tone="chinh" opacity={0.35} />}
        {phia === 'trai' && <Polygon points={vung(f, -L, xv)} tone="chinh" opacity={0.35} />}
        {phia === 'hai' && <Polygon points={vung(f, ax, L)} tone="chinh" opacity={0.35} />}
        {phia === 'hai' && <Polygon points={vung(f, -L, -ax)} tone="chinh" opacity={0.35} />}
        {h1 && <Polygon points={vung(g, Math.max(lo, -L), Math.min(hi, L))} tone="nhan" opacity={0.3} />}
        {h1 && <FunctionGraph f={g} tone="nhan" dashed />}
        <FunctionGraph f={f} />
        <Segment from={[xv, 0]} to={[xv, yMax * 0.9]} tone="chinh" width={2.5} />
        <Label x={xv} y={yMax * 0.94} text={`${ky} quan sát`} anchor="middle" />
        <Label x={0} y={0.42} text="H₀" anchor="middle" />
        {h1 && <Label x={Math.max(-4.6, Math.min(4.6, d))} y={0.42} text="H₁" anchor="middle" tone="nhan" />}
      </Plot>
    </Demo>
  );
}
