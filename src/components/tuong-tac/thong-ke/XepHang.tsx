import { Fragment } from 'preact';
import { useState } from 'preact/hooks';
import { Demo, Plot, Point, Label, Slider } from '../core';
import { fmt } from '../../../lib/math/format';
import { mannWhitney, xepHang } from './lib/phi-tham-so';
import { ghiP } from './lib/kiem-dinh';
import './thong-ke.css';

/**
 * Mann–Whitney: mọi quan sát của hai nhóm trên cùng một trục, mỗi điểm ghi hạng chung.
 * Dịch nhóm 2 để thấy tổng hạng, U và Z thay đổi; chỉ thứ tự quan trọng, không phải khoảng cách.
 */
export default function XepHang({ a = [12, 15, 9, 20, 15, 11, 18], b = [22, 15, 25, 19, 30, 21], nhan1 = 'Nhóm 1', nhan2 = 'Nhóm 2' }: { a?: number[]; b?: number[]; nhan1?: string; nhan2?: string }) {
  const [dich, setDich] = useState(0);
  const [xa, setXa] = useState(0);
  const bb = b.map((x) => x + dich);
  const aa = a.map((x, i) => (i === a.length - 1 ? x + xa : x));
  const m = mannWhitney(aa, bb);
  const h = xepHang([...aa, ...bb]);
  const tat = [...a, ...b];
  const lo0 = Math.min(...tat);
  const hi0 = Math.max(...tat);
  const span = hi0 - lo0 || 1;
  const lo = Math.min(lo0, ...bb, ...aa) - span * 0.08;
  const hi = Math.max(hi0, ...bb, ...aa) + span * 0.08;
  return (
    <Demo
      title="Kiểm định Mann–Whitney: thay giá trị bằng hạng"
      controls={
        <>
          <Slider label={`Dịch nhóm 2 (cộng vào mọi giá trị của ${nhan2})`} value={dich} min={-span} max={span} step={span / 100} onChange={setDich} format={(v) => fmt(v, 1)} />
          <Slider label={`Đẩy giá trị cuối của ${nhan1} ra xa (ngoại lai)`} value={xa} min={0} max={span * 4} step={span / 50} onChange={setXa} format={(v) => `+${fmt(v, 1)}`} />
        </>
      }
      readout={
        <>
          <p class="tk-so">
            Tổng hạng: R₁ = {fmt(m.R1, 1)} ({nhan1}, hạng TB {fmt(m.hangTB1, 2)}), R₂ = {fmt(m.R2, 1)} ({nhan2}, hạng TB {fmt(m.hangTB2, 2)}).
          </p>
          <p class="tk-so">
            U₁ = {fmt(m.U1, 1)}, U₂ = {fmt(m.U2, 1)} → U = {fmt(m.U, 1)}; Z = {fmt(m.z, 3)}; {ghiP(m.p2)} (hai phía).
          </p>
        </>
      }
      note="Chấm trên: nhóm 1, chấm dưới: nhóm 2; số trên mỗi chấm là hạng chung (trùng giá trị thì lấy hạng trung bình). U = số cặp (một quan sát nhóm 1, một quan sát nhóm 2) mà quan sát nhóm 1 lớn hơn, tính bằng hạng. Đẩy một điểm ra rất xa: trung bình đổi nhiều nhưng hạng chỉ đổi tối đa vài bậc, U gần như không đổi – kiểm định theo hạng bền với ngoại lai."
    >
      <Plot x={[lo, hi]} y={[0, 3]} width={560} height={170} label="Hai nhóm trên một trục" xLabel="giá trị" yLabel="">
        {aa.map((x, i) => (
          <Fragment key={`a${i}`}>
            <Point x={x} y={2} tone="chinh" r={5} />
            <Label x={x} y={2.35} text={fmt(h[i]!, 1)} anchor="middle" tone="chinh" />
          </Fragment>
        ))}
        {bb.map((x, i) => (
          <Fragment key={`b${i}`}>
            <Point x={x} y={1} tone="nhan" r={5} />
            <Label x={x} y={0.45} text={fmt(h[aa.length + i]!, 1)} anchor="middle" tone="nhan" />
          </Fragment>
        ))}
        <Label x={lo + (hi - lo) * 0.01} y={2.75} text={nhan1} tone="chinh" />
        <Label x={lo + (hi - lo) * 0.01} y={1.4} text={nhan2} tone="nhan" />
      </Plot>
    </Demo>
  );
}
