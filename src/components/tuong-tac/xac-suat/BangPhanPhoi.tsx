import { useState } from 'preact/hooks';
import { Demo, Plot, Point, Segment, Select, Slider } from '../core';
import { fmt } from '../../../lib/math/format';
import { hamPhanPhoi, mot, soLanThanhCong, type BangPhanPhoi as Bang } from './lib/roi-rac';
import Cot from './Cot';
import './xac-suat.css';

type Mau = 'ba-xa-thu' | 'tong-xuc-xac' | 'ba-dong-xu';

const MAU: { value: Mau; label: string }[] = [
  { value: 'ba-xa-thu', label: 'Số xạ thủ bắn trúng (ba người bắn độc lập)' },
  { value: 'tong-xuc-xac', label: 'Tổng số chấm khi tung hai con xúc xắc' },
  { value: 'ba-dong-xu', label: 'Số mặt ngửa khi tung ba đồng xu' },
];

function tongXucXac(): Bang {
  const x = Array.from({ length: 11 }, (_, i) => i + 2);
  return { x, p: x.map((s) => (6 - Math.abs(s - 7)) / 36) };
}

/**
 * Bảng phân phối ↔ hàm phân phối bậc thang.
 * Trái: các cột P(X = xᵢ); phải: F(t) = P(X ≤ t) nhảy lên đúng bằng chiều cao cột tại mỗi xᵢ.
 */
export default function BangPhanPhoi({ mau = 'ba-xa-thu', p1 = 0.9, p2 = 0.8, p3 = 0.7 }: { mau?: Mau; p1?: number; p2?: number; p3?: number }) {
  const [m, setM] = useState<Mau>(mau);
  const [ps, setPs] = useState([p1, p2, p3]);
  const b: Bang = m === 'ba-xa-thu' ? soLanThanhCong(ps) : m === 'ba-dong-xu' ? soLanThanhCong([0.5, 0.5, 0.5]) : tongXucXac();
  const lo = b.x[0] - 1;
  const hi = b.x[b.x.length - 1] + 1;
  const [t, setT] = useState((lo + hi) / 2);
  const tt = Math.min(hi, Math.max(lo, t));
  const Ft = hamPhanPhoi(b, tt);
  const yMax = Math.max(...b.p) * 1.2;
  const doi = (i: number) => (v: number) => setPs(ps.map((q, j) => (j === i ? v : q)));

  return (
    <Demo
      title="Bảng phân phối và hàm phân phối"
      controls={
        <>
          <Select label="Ví dụ" value={m} options={MAU} onChange={(v) => setM(v)} />
          {m === 'ba-xa-thu' &&
            ps.map((q, i) => <Slider key={i} label={`Xác suất trúng của xạ thủ ${i + 1}`} value={q} min={0} max={1} step={0.01} onChange={doi(i)} />)}
          <Slider label="t" value={tt} min={lo} max={hi} step={0.1} onChange={setT} format={(v) => fmt(v, 1)} />
        </>
      }
      readout={
        <>
          <table class="tt-table xs-bang">
            <tbody>
              <tr>
                <th>X</th>
                {b.x.map((v) => (
                  <td key={v}>{fmt(v)}</td>
                ))}
              </tr>
              <tr>
                <th>P</th>
                {b.p.map((q, i) => (
                  <td key={i} class={b.x[i] <= tt ? 'xs-chon' : undefined}>
                    {fmt(q, 4)}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
          <p>
            <strong>
              F({fmt(tt, 1)}) = {fmt(Ft, 4)}
            </strong>{' '}
            = tổng các ô được tô (mọi giá trị không vượt quá t). Mốt: {mot(b).map((v) => fmt(v)).join(' và ')}.
          </p>
        </>
      }
      note="Kéo t: F(t) giữ nguyên giữa hai giá trị liên tiếp và nhảy lên đúng bằng P(X = xᵢ) khi t chạm xᵢ. Chấm đặc ở đầu trái mỗi bậc cho biết F liên tục phải."
    >
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '8px' }}>
        <Plot x={[lo, hi]} y={[-yMax * 0.06, yMax]} width={360} height={260} label="Biểu đồ cột của bảng phân phối" xLabel="x" yLabel="P(X = x)">
          <Cot x={b.x} p={b.p} to={(i) => (b.x[i] <= tt ? 'tot' : 'phu')} />
          <Segment from={[tt, 0]} to={[tt, yMax]} tone="xau" dashed />
        </Plot>
        <Plot x={[lo, hi]} y={[-0.06, 1.1]} width={360} height={260} label="Đồ thị bậc thang của hàm phân phối" xLabel="t" yLabel="F(t)">
          {[lo, ...b.x].map((v, i) => {
            const next = i < b.x.length ? b.x[i] : hi;
            const y = hamPhanPhoi(b, v);
            return (
              <g key={i}>
                <Segment from={[v, y]} to={[next, y]} tone="chinh" width={3} />
                {i > 0 && <Point x={v} y={y} r={4} />}
                {i < b.x.length && <Point x={next} y={y} r={4} hollow />}
              </g>
            );
          })}
          <Point x={tt} y={Ft} r={6} tone="xau" />
        </Plot>
      </div>
    </Demo>
  );
}
