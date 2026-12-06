import { useState } from 'preact/hooks';
import { Demo, Plot, FunctionGraph, Segment, Point, Label, Slider } from '../core';
import { fmt } from '../../../lib/math/format';
import { normalPdf } from '../xac-suat/lib/phan-phoi';
import { tHaiMau } from './lib/so-sanh';
import { ghiP } from './lib/kiem-dinh';
import './thong-ke.css';

/**
 * Hai mẫu độc lập: hai đường phân phối của hai tổng thể và khoảng tin cậy của từng trung bình;
 * so t với phương sai gộp và t Welch khi đổi độ lệch chuẩn, cỡ mẫu.
 */
export default function HaiNhom({
  n1: a0 = 18,
  m1: b0 = 57.1111,
  s1: c0 = 4.84936,
  n2: a1 = 20,
  m2: b1 = 62.1,
  s2: c1 = 3.53777,
  nhan1 = 'Nhóm 1',
  nhan2 = 'Nhóm 2',
}: {
  n1?: number;
  m1?: number;
  s1?: number;
  n2?: number;
  m2?: number;
  s2?: number;
  nhan1?: string;
  nhan2?: string;
}) {
  const [n1, setN1] = useState(a0);
  const [m1, setM1] = useState(b0);
  const [s1, setS1] = useState(c0);
  const [n2, setN2] = useState(a1);
  const [m2, setM2] = useState(b1);
  const [s2, setS2] = useState(c1);
  const r = tHaiMau({ n1, m1, s1, n2, m2, s2 });
  const smax = Math.max(c0, c1) * 3;
  const lo = Math.min(b0, b1) - 3.5 * Math.max(c0, c1);
  const hi = Math.max(b0, b1) + 3.5 * Math.max(c0, c1);
  const yMax = normalPdf(0, 0, Math.min(s1, s2)) * 1.25;
  const h1 = r.gop.toiHan * r.se1;
  const h2 = r.gop.toiHan * r.se2;
  const span = hi - lo;
  return (
    <Demo
      title="So sánh hai trung bình độc lập: phương sai gộp hay Welch"
      controls={
        <>
          <Slider label={`Trung bình ${nhan1}`} value={m1} min={lo + span * 0.2} max={hi - span * 0.2} step={0.01} onChange={setM1} format={(v) => fmt(v, 2)} />
          <Slider label={`Độ lệch chuẩn ${nhan1}`} value={s1} min={smax / 30} max={smax} step={0.01} onChange={setS1} format={(v) => fmt(v, 2)} />
          <Slider label={`Cỡ mẫu ${nhan1}`} value={n1} min={3} max={200} step={1} onChange={(v) => setN1(Math.round(v))} />
          <Slider label={`Trung bình ${nhan2}`} value={m2} min={lo + span * 0.2} max={hi - span * 0.2} step={0.01} onChange={setM2} format={(v) => fmt(v, 2)} />
          <Slider label={`Độ lệch chuẩn ${nhan2}`} value={s2} min={smax / 30} max={smax} step={0.01} onChange={setS2} format={(v) => fmt(v, 2)} />
          <Slider label={`Cỡ mẫu ${nhan2}`} value={n2} min={3} max={200} step={1} onChange={(v) => setN2(Math.round(v))} />
        </>
      }
      readout={
        <>
          <p class="tk-so">Hiệu trung bình x̄₁ − x̄₂ = {fmt(r.md, 4)}.</p>
          <p class="tk-so">
            <strong>Phương sai gộp</strong> (Equal variances assumed): S_p² = {fmt(r.gop.sp2, 3)}; SE = {fmt(r.gop.se, 4)}; t = {fmt(r.gop.t, 3)}; df = {r.gop.df}; {ghiP(r.gop.p2)}.
          </p>
          <p class="tk-so">
            <strong>Welch</strong> (Equal variances not assumed): SE = {fmt(r.welch.se, 4)}; t = {fmt(r.welch.t, 3)}; df = {fmt(r.welch.df, 2)}; {ghiP(r.welch.p2)}.
          </p>
        </>
      }
      note="Đường cong: phân phối của từng tổng thể (theo trung bình, độ lệch chuẩn mẫu). Đoạn đậm dưới trục: khoảng tin cậy 95% của từng trung bình. Hai độ lệch chuẩn gần nhau thì hai hàng gần như trùng; cho một nhóm nhỏ có độ lệch chuẩn lớn để thấy t gộp và Welch tách nhau."
    >
      <Plot x={[lo, hi]} y={[-yMax * 0.18, yMax]} width={560} height={240} label="Hai tổng thể" xLabel="giá trị" yLabel="">
        <FunctionGraph f={(x) => normalPdf(x, m1, s1)} tone="chinh" />
        <FunctionGraph f={(x) => normalPdf(x, m2, s2)} tone="nhan" />
        <Segment from={[m1 - h1, -yMax * 0.06]} to={[m1 + h1, -yMax * 0.06]} tone="chinh" width={4} />
        <Segment from={[m2 - h2, -yMax * 0.12]} to={[m2 + h2, -yMax * 0.12]} tone="nhan" width={4} />
        <Point x={m1} y={-yMax * 0.06} tone="chinh" />
        <Point x={m2} y={-yMax * 0.12} tone="nhan" />
        <Label x={m1} y={normalPdf(m1, m1, s1) * 1.05} text={nhan1} anchor="middle" tone="chinh" />
        <Label x={m2} y={normalPdf(m2, m2, s2) * 1.05} text={nhan2} anchor="middle" tone="nhan" />
      </Plot>
    </Demo>
  );
}
