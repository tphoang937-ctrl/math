import { useState } from 'preact/hooks';
import { Demo, Plot, Polygon, Segment, Label, Slider } from '../core';
import { fmt } from '../../../lib/math/format';
import { xetNghiem } from './lib/bayes';
import './xac-suat.css';

const pct = (x: number) => `${fmt(100 * x, 2)}%`;

/**
 * Bài toán xét nghiệm dưới hai góc nhìn:
 *  - sơ đồ cây: nhánh bệnh/không bệnh rồi dương/âm, xác suất mỗi đường = tích các nhánh;
 *  - lưới diện tích: hình vuông đơn vị chia theo tỉ lệ bệnh (bề ngang) và kết quả xét nghiệm (bề cao);
 *    P(bệnh | dương) = diện tích đỏ đậm / tổng diện tích dương tính.
 */
export default function CayBayes({ ti_le = 0.01, do_nhay = 0.99, dac_hieu = 0.95 }: { ti_le?: number; do_nhay?: number; dac_hieu?: number }) {
  const [p, setP] = useState(ti_le);
  const [se, setSe] = useState(do_nhay);
  const [sp, setSp] = useState(dac_hieu);
  const r = xetNghiem(p, se, sp);
  // lưới: bề ngang phóng to phần bệnh nếu quá nhỏ để còn nhìn thấy (ghi chú cho người học)
  const w = Math.max(p, 0.04);
  const scaled = w !== p;

  return (
    <Demo
      title="Xét nghiệm dương tính thì khả năng mắc bệnh là bao nhiêu?"
      controls={
        <>
          <Slider label="Tỉ lệ mắc bệnh P(B)" value={p} min={0.001} max={0.5} step={0.001} onChange={setP} format={pct} />
          <Slider label="Độ nhạy P(+ | B)" value={se} min={0.5} max={1} step={0.001} onChange={setSe} format={pct} />
          <Slider label="Độ đặc hiệu P(− | không B)" value={sp} min={0.5} max={1} step={0.001} onChange={setSp} format={pct} />
        </>
      }
      readout={
        <>
          <p>
            P(+) = P(B)·P(+|B) + P(B̄)·P(+|B̄) = {fmt(r.o.benhDuong, 4)} + {fmt(r.o.khoeDuong, 4)} = {fmt(r.pDuong, 4)}
          </p>
          <p>
            <strong>P(bệnh | dương tính) ≈ {fmt(r.ppv, 4)}</strong>; P(không bệnh | âm tính) ≈ {fmt(r.npv, 4)}
          </p>
          <p>
            Trong 10 000 người: khoảng {Math.round(10000 * r.o.benhDuong)} người bệnh có kết quả dương và {Math.round(10000 * r.o.khoeDuong)} người khoẻ bị dương tính nhầm.
          </p>
        </>
      }
      note={
        scaled
          ? 'Bề ngang phần "bệnh" trên lưới được phóng to tới 4% để còn nhìn thấy; các con số bên dưới vẫn tính đúng theo tỉ lệ thật.'
          : 'Màu đỏ: dương tính. Đậm: thật sự mắc bệnh; nhạt: dương tính giả. Khi bệnh hiếm, phần dương tính giả có thể lớn hơn hẳn phần dương tính thật.'
      }
    >
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '8px' }}>
        <Plot x={[0, 1]} y={[0, 1]} width={360} height={300} grid={false} axes={false} label="Sơ đồ cây của bài toán xét nghiệm">
          <Segment from={[0.05, 0.5]} to={[0.45, 0.78]} tone="xau" width={2} />
          <Segment from={[0.05, 0.5]} to={[0.45, 0.22]} tone="tot" width={2} />
          <Segment from={[0.5, 0.78]} to={[0.9, 0.92]} tone="xau" width={2} />
          <Segment from={[0.5, 0.78]} to={[0.9, 0.64]} tone="nhat" width={2} />
          <Segment from={[0.5, 0.22]} to={[0.9, 0.36]} tone="xau" width={2} />
          <Segment from={[0.5, 0.22]} to={[0.9, 0.08]} tone="nhat" width={2} />
          <Label x={0.12} y={0.72} text={`B: ${fmt(p, 3)}`} tone="xau" />
          <Label x={0.12} y={0.24} text={`B̄: ${fmt(1 - p, 3)}`} tone="tot" />
          <Label x={0.55} y={0.9} text={`+ ${fmt(se, 3)}`} tone="xau" />
          <Label x={0.55} y={0.64} text={`− ${fmt(1 - se, 3)}`} tone="nhat" />
          <Label x={0.55} y={0.36} text={`+ ${fmt(1 - sp, 3)}`} tone="xau" />
          <Label x={0.55} y={0.1} text={`− ${fmt(sp, 3)}`} tone="nhat" />
          <Label x={0.98} y={0.9} text={fmt(r.o.benhDuong, 4)} anchor="end" tone="xau" />
          <Label x={0.98} y={0.62} text={fmt(r.o.benhAm, 4)} anchor="end" />
          <Label x={0.98} y={0.34} text={fmt(r.o.khoeDuong, 4)} anchor="end" tone="xau" />
          <Label x={0.98} y={0.06} text={fmt(r.o.khoeAm, 4)} anchor="end" />
        </Plot>
        <Plot x={[0, 1]} y={[0, 1.1]} width={300} height={330} grid={false} axes={false} label="Lưới diện tích: bề ngang là tỉ lệ bệnh, bề cao là kết quả xét nghiệm">
          <Polygon tone="xau" opacity={0.85} points={[[0, 0], [w, 0], [w, se], [0, se]]} />
          <Polygon tone="nhat" opacity={0.3} points={[[0, se], [w, se], [w, 1], [0, 1]]} />
          <Polygon tone="xau" opacity={0.3} points={[[w, 0], [1, 0], [1, 1 - sp], [w, 1 - sp]]} />
          <Polygon tone="tot" opacity={0.25} points={[[w, 1 - sp], [1, 1 - sp], [1, 1], [w, 1]]} />
          {/* dải trên cùng (y từ 1 đến 1,1) dành cho nhãn cột: "bệnh" ở mép trái (cột hẹp khi tỉ lệ bệnh nhỏ), "không bệnh" ở mép phải */}
          <Label x={0.01} y={1.03} text="bệnh" tone="xau" />
          <Label x={0.99} y={1.03} text="không bệnh" anchor="end" />
          <Label x={(1 + w) / 2} y={Math.max(0.02, (1 - sp) / 2 - 0.02)} text="dương tính giả" anchor="middle" />
        </Plot>
      </div>
    </Demo>
  );
}
