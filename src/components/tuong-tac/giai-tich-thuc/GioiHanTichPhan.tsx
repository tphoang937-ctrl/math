import { useState } from 'preact/hooks';
import { Plot, FunctionGraph, Slider, Select, Demo } from '../core';
import { fmt } from '../../../lib/math/format';
import { DAY_HAM_MAU } from './lib/tich-phan';

/** Dãy hàm fₙ → f từng điểm: có khi lim ∫fₙ = ∫f, có khi không. Kéo n và so hai con số. */
export default function GioiHanTichPhan({ day = 'buou-nhon' }: { day?: string }) {
  const [id, setId] = useState(day);
  const [n, setN] = useState(4);
  const D = DAY_HAM_MAU.find((d) => d.id === id) ?? DAY_HAM_MAU[0]!;
  const nMax = D.id === 'buou-truot' ? 10 : 20;
  const nn = Math.min(n, nMax);

  return (
    <Demo
      title="Lấy giới hạn trước hay tích phân trước?"
      controls={
        <>
          <Select label="Dãy hàm" value={D.id} options={DAY_HAM_MAU.map((d) => ({ value: d.id, label: d.label }))} onChange={setId} />
          <Slider label="n" value={nn} min={1} max={nMax} step={1} onChange={(v) => setN(Math.round(v))} format={(v) => String(Math.round(v))} />
        </>
      }
      readout={
        <>
          <p>
            ∫fₙ = {fmt(D.tichPhan(nn), 4)}; khi n → ∞: lim ∫fₙ = {fmt(D.id === 'buou-nhon' || D.id === 'buou-truot' ? 1 : D.tichPhanGioiHan, 4)}. Giới hạn từng điểm f = lim fₙ có ∫f ={' '}
            {fmt(D.tichPhanGioiHan, 4)}.
          </p>
          <p>
            <strong>{D.doiChoDuoc ? 'Kết luận: đổi chỗ được.' : 'Kết luận: không đổi chỗ được.'}</strong> {D.giaiThich}
          </p>
        </>
      }
      note="Khối diện tích có thể “trốn” đi, lên cao (bướu nhọn) hoặc ra xa (bướu trượt), mà giới hạn từng điểm không thấy. Các định lý hội tụ đơn điệu và bị chặn là hai cách chặn đường trốn đó."
    >
      <Plot x={[D.mien[0] - 0.02 * (D.mien[1] - D.mien[0]), D.mien[1]]} y={[-0.1 * D.yMax, D.yMax]} label={`Đồ thị f${nn} của dãy ${D.label}`}>
        <FunctionGraph f={D.gioiHan} domain={D.mien} tone="tot" dashed />
        <FunctionGraph f={(x) => D.f(nn, x)} domain={D.mien} samples={1500} tone="chinh" />
      </Plot>
    </Demo>
  );
}
