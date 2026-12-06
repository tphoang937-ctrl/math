import { useState } from 'preact/hooks';
import { Demo, Plot, FunctionGraph, Polygon, Segment, Slider, Select, Toggle, NumberInput, Tex } from '../core';
import { fmt } from '../../../lib/math/format';
import { normalPdf, tPdf, chi2Pdf, fPdf } from '../xac-suat/lib/phan-phoi';
import { phanVi, duoiPhai, type PhanPhoi } from './lib/bang-tra';
import './thong-ke.css';

const TEN: Record<PhanPhoi, string> = {
  z: 'Chuẩn tắc N(0; 1)',
  t: 'Student t(df)',
  chi2: 'Khi bình phương χ²(df)',
  f: 'Fisher F(df₁; df₂)',
};

const KY: Record<PhanPhoi, string> = { z: 'Z', t: 'T', chi2: 'χ²', f: 'F' };

function matDo(pp: PhanPhoi, d1: number, d2: number) {
  if (pp === 'z') return (x: number) => normalPdf(x);
  if (pp === 't') return (x: number) => tPdf(x, d1);
  if (pp === 'chi2') return (x: number) => chi2Pdf(x, d1);
  return (x: number) => fPdf(x, d1, d2);
}

function texPhanVi(pp: PhanPhoi, a: string, d1: number, d2: number): string {
  if (pp === 'z') return `z_{${a}}`;
  if (pp === 't') return `t_{${a};\\,${d1}}`;
  if (pp === 'chi2') return `\\chi^2_{${a};\\,${d1}}`;
  return `F_{${a};\\,${d1},\\,${d2}}`;
}

/**
 * Bảng tra sống: chọn phân phối, bậc tự do, mức α; đọc phân vị c với P(T > c) = α
 * và xác suất đuôi của một giá trị bất kỳ. Thay cho bảng tra in sẵn.
 */
export default function BangTra({
  phan_phoi = 't',
  df: df0 = 10,
  df2: df20 = 20,
  alpha: a0 = 0.025,
  x: x0,
}: {
  phan_phoi?: PhanPhoi;
  df?: number;
  df2?: number;
  alpha?: number;
  x?: number;
}) {
  const [pp, setPp] = useState<PhanPhoi>(phan_phoi);
  const [d1, setD1] = useState(df0);
  const [d2, setD2] = useState(df20);
  const [alpha, setAlpha] = useState(a0);
  const [x, setX] = useState<number>(x0 ?? 2);
  const [soZ, setSoZ] = useState(pp === 't');
  const c = phanVi(pp, 1 - alpha, d1, d2);
  const f = matDo(pp, d1, d2);
  const doiXung = pp === 'z' || pp === 't';
  const lo = doiXung ? -4.5 : 0;
  const hi = doiXung ? 4.5 : Math.max(phanVi(pp, 0.995, d1, d2) * 1.1, 4);
  const cVe = Math.min(c, hi);
  const vung = Array.from({ length: 81 }, (_, i): [number, number] => {
    const t = cVe + ((hi - cVe) * i) / 80;
    return [t, f(t)];
  });
  const yMax = Math.min(
    Math.max(...Array.from({ length: 200 }, (_, i) => f(lo + ((hi - lo) * (i + 0.5)) / 200)).filter(Number.isFinite), 0.42),
    1.2,
  ) * 1.1;
  const coX = Number.isFinite(x);
  const aTex = fmt(alpha, 4).replace(',', '{,}');

  return (
    <Demo
      title="Bảng tra phân vị và xác suất đuôi"
      controls={
        <>
          <Select label="Phân phối" value={pp} options={(Object.keys(TEN) as PhanPhoi[]).map((k) => ({ value: k, label: TEN[k] }))} onChange={setPp} />
          {pp !== 'z' && <Slider label={pp === 'f' ? 'Bậc tự do df₁ (tử số)' : 'Bậc tự do df'} value={d1} min={1} max={150} step={1} onChange={(v) => setD1(Math.round(v))} />}
          {pp === 'f' && <Slider label="df₂ (mẫu số)" value={d2} min={1} max={150} step={1} onChange={(v) => setD2(Math.round(v))} />}
          <Slider label="α (diện tích đuôi phải)" value={alpha} min={0.001} max={0.2} step={0.001} onChange={setAlpha} format={(v) => fmt(v, 3)} />
          <NumberInput label="Giá trị x để tính P(T > x)" value={x} onChange={setX} />
          {pp === 't' && <Toggle label="Vẽ chồng N(0; 1) để so sánh" checked={soZ} onChange={setSoZ} />}
        </>
      }
      readout={
        <>
          <p>
            <strong>
              Phân vị: <Tex tex={`${texPhanVi(pp, aTex, d1, d2)} = ${fmt(c, 3).replace(',', '{,}')}`} />
            </strong>{' '}
            (P({KY[pp]} &gt; {fmt(c, 3)}) = {fmt(alpha, 4)})
            {doiXung && <> ; hai phía: P(|{KY[pp]}| &gt; {fmt(phanVi(pp, 1 - alpha / 2, d1, d2), 3)}) = {fmt(alpha, 4)}</>}
          </p>
          {coX && (
            <p class="tk-so">
              P({KY[pp]} &gt; {fmt(x, 3)}) = {fmt(duoiPhai(pp, x, d1, d2), 4)}
              {doiXung && <> ; P(|{KY[pp]}| &gt; {fmt(Math.abs(x), 3)}) = {fmt(2 * duoiPhai(pp, Math.abs(x), d1, d2), 4)}</>}
            </p>
          )}
        </>
      }
      note="Vùng tô là đuôi phải có diện tích α. Với t: df càng lớn, đường cong càng sát N(0; 1) và phân vị càng gần 1,96 (α = 0,025). Với χ² và F: phân phối lệch phải, chỉ nhận giá trị dương."
    >
      <Plot x={[lo, hi]} y={[0, yMax]} width={640} height={240} label={`Mật độ ${TEN[pp]} và đuôi phải diện tích α`} xLabel={pp === 'z' ? 'z' : pp === 'chi2' ? 'χ²' : pp} yLabel="">
        {c < hi && <Polygon points={[[cVe, 0], ...vung, [hi, 0]]} tone="xau" opacity={0.45} />}
        {pp === 't' && soZ && <FunctionGraph f={(t) => normalPdf(t)} tone="nhat" />}
        <FunctionGraph f={f} />
        {c < hi && <Segment from={[c, 0]} to={[c, f(c)]} tone="xau" />}
        {coX && x > lo && x < hi && <Segment from={[x, 0]} to={[x, yMax]} tone="phu" dashed />}
      </Plot>
    </Demo>
  );
}
