import { Fragment } from 'preact';
import { useMemo, useState } from 'preact/hooks';
import { Demo, Plot, Point, Segment, Label, Slider, ticks } from '../core';
import { fmt } from '../../../lib/math/format';
import { createRng, sampleNormal } from '../xac-suat/lib/ngau-nhien';
import { anovaTuDuLieu } from './lib/so-sanh';
import { trungBinh } from './lib/mo-ta';
import { ghiP } from './lib/kiem-dinh';
import './thong-ke.css';

const MAC_DINH = (() => {
  const rng = createRng(11);
  return [50, 52, 58].map((m) => Array.from({ length: 10 }, () => Math.round(sampleNormal(rng, m, 5) * 10) / 10));
})();

/**
 * ANOVA một nhân tố: các điểm của từng nhóm, trung bình nhóm (vạch ngang) và trung bình chung (nét đứt).
 * Dịch các nhóm làm SSB đổi; giãn dữ liệu trong nhóm làm SSW đổi; F = MSB/MSW.
 */
export default function PhanTachPhuongSai({ du_lieu = MAC_DINH, ten_nhom }: { du_lieu?: number[][]; ten_nhom?: string[] }) {
  const k = du_lieu.length;
  const [dich, setDich] = useState<number[]>(() => du_lieu.map(() => 0));
  const [gian, setGian] = useState(1);
  const tb0 = useMemo(() => du_lieu.map(trungBinh), [du_lieu]);
  const nhom = du_lieu.map((xs, i) => xs.map((x) => tb0[i]! + dich[i]! + gian * (x - tb0[i]!)));
  const a = anovaTuDuLieu(nhom);
  const tb = nhom.map(trungBinh);
  const tat = du_lieu.flat();
  const sd0 = Math.max(...du_lieu.map((xs, i) => Math.max(...xs.map((x) => Math.abs(x - tb0[i]!)))));
  const lo = Math.min(...tat) - sd0 * 2.2;
  const hi = Math.max(...tat) + sd0 * 2.2;
  const buoc = (hi - lo) / 200;
  const ten = (i: number) => ten_nhom?.[i] ?? `Nhóm ${i + 1}`;
  const bacBo = a.p < 0.05;
  return (
    <Demo
      title="Phân tách biến thiên: giữa các nhóm và trong nhóm"
      controls={
        <>
          {du_lieu.map((_, i) => (
            <Slider key={i} label={`Dịch ${ten(i)}`} value={dich[i]!} min={-(hi - lo) / 4} max={(hi - lo) / 4} step={buoc} onChange={(v) => setDich((d) => d.map((x, j) => (j === i ? v : x)))} format={(v) => fmt(v, 2)} />
          ))}
          <Slider label="Độ phân tán trong nhóm (hệ số giãn)" value={gian} min={0.1} max={2.5} step={0.01} onChange={setGian} format={(v) => `×${fmt(v, 2)}`} />
        </>
      }
      readout={
        <>
          <p class="tk-so">
            SSB = {fmt(a.ssb, 2)} (df = {a.dfb}), SSW = {fmt(a.ssw, 2)} (df = {a.dfw}); MSB = {fmt(a.msb, 3)}, MSW = {fmt(a.msw, 3)}.
          </p>
          <p class="tk-so">
            <strong>F = {fmt(a.F, 3)}</strong>, {ghiP(a.p)}: {bacBo ? 'bác bỏ H₀ ở mức 5%, có ít nhất hai nhóm có trung bình khác nhau.' : 'chưa đủ cơ sở bác bỏ H₀ ở mức 5% (các trung bình như nhau).'}
          </p>
        </>
      }
      note="Chấm: quan sát; vạch ngang đậm: trung bình nhóm; nét đứt: trung bình chung. SSB lớn khi các vạch ngang cách xa nét đứt; SSW lớn khi các chấm toả rộng quanh vạch của nhóm mình. Cùng khoảng cách giữa các trung bình, dữ liệu trong nhóm càng phân tán thì F càng nhỏ."
    >
      <Plot x={[0.1, k + 0.6]} y={[lo, hi]} width={480} height={280} axes={false} label="Dữ liệu theo nhóm" xLabel="" yLabel="">
        {ticks(lo, hi, 6).map((v) => (
          <Label key={v} x={0.15} y={v} text={fmt(v)} anchor="start" tone="nhat" />
        ))}
        <Segment from={[0.45, a.tb]} to={[k + 0.55, a.tb]} tone="nhat" dashed />
        {nhom.map((xs, i) => (
          <Fragment key={i}>
            {xs.map((x, j) => (
              <Point key={`${i}-${j}`} x={i + 1 + ((j % 7) - 3) * 0.05} y={x} r={3.5} tone="chinh" />
            ))}
            <Segment from={[i + 0.7, tb[i]!]} to={[i + 1.3, tb[i]!]} tone="xau" width={3} />
            <Label x={i + 1} y={hi - (hi - lo) * 0.04} text={ten(i)} anchor="middle" />
          </Fragment>
        ))}
      </Plot>
    </Demo>
  );
}
