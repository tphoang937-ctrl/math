import { useMemo, useState } from 'preact/hooks';
import { Plot, Point, Segment, Slider, Select, Toggle, Demo } from '../../tuong-tac/core';
import { compileFn } from '../../../lib/expr';
import { fmt } from '../../../lib/math/format';
import { DAY_MAU, soHang, xetDonDieu } from './lib/day-so';
import { chiSoDuoi, TEN_DON_DIEU } from './lib/hien-thi';

/**
 * Dãy đơn điệu và bị chặn: điểm (n, aₙ) tô màu theo dấu của aₙ − aₙ₋₁,
 * bảng hiệu và thương của các số hạng đầu, đường sup/inf.
 */
export default function DonDieuBiChan({ preset = 'mu-2', presets }: { preset?: string; presets?: string[] }) {
  const list = DAY_MAU.filter((p) => !presets || presets.includes(p.id));
  const [id, setId] = useState(preset);
  const D = list.find((p) => p.id === id) ?? list[0]!;
  const a = useMemo(() => compileFn(D.expr, 'n'), [D.expr]);
  const nMax = Math.min(60, D.nKiem ?? 60);
  const [N, setN] = useState(20);
  const n = Math.min(N, nMax);
  const v = useMemo(() => soHang(a, n), [a, n]);
  const [showBound, setShowBound] = useState(true);
  const k = xetDonDieu(v);
  const span = D.sup - D.inf || 1;
  const lo = D.inf - span * 0.15;
  const hi = D.sup + span * 0.15;

  let ketLuan: string;
  if (k.kieu === 'khong-don-dieu') {
    const i = k.viPham!;
    const d1 = v[i - 1]! - v[i - 2 >= 0 ? i - 2 : 0]!;
    ketLuan = `Trong ${n} số hạng đầu dãy không đơn điệu: hiệu a${chiSoDuoi(i + 1)} − a${chiSoDuoi(i)} = ${fmt(v[i]! - v[i - 1]!, 4)} trái dấu với hiệu trước đó (${fmt(d1, 4)}).`;
  } else {
    ketLuan = `Trong ${n} số hạng đầu dãy ${TEN_DON_DIEU[k.kieu]}.`;
  }

  return (
    <Demo
      title="Dãy đơn điệu, dãy bị chặn"
      controls={
        <>
          <Select label="Dãy" value={D.id} options={list.map((p) => ({ value: p.id, label: p.label }))} onChange={setId} />
          <Slider label="Số số hạng" value={n} min={5} max={nMax} step={1} onChange={(x) => setN(Math.round(x))} format={(x) => String(Math.round(x))} />
          <Toggle label="Hiện cận trên đúng và cận dưới đúng" checked={showBound} onChange={setShowBound} />
        </>
      }
      readout={
        <>
          <p class={k.kieu === 'khong-don-dieu' ? 'tt-bad' : 'tt-ok'}>{ketLuan}</p>
          <table class="tt-table">
            <thead>
              <tr>
                <th>n</th>
                <th>aₙ</th>
                <th>aₙ₊₁ − aₙ</th>
                <th>aₙ₊₁ / aₙ</th>
              </tr>
            </thead>
            <tbody>
              {v.slice(0, 6).map((y, i) => (
                <tr key={i}>
                  <td>{i + 1}</td>
                  <td>{fmt(y, 5)}</td>
                  <td>{i + 1 < v.length ? fmt(v[i + 1]! - y, 5) : ''}</td>
                  <td>{i + 1 < v.length && y !== 0 ? fmt(v[i + 1]! / y, 5) : ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      }
      note="Màu xanh: số hạng lớn hơn số hạng liền trước; đỏ: nhỏ hơn. Nhìn vài chục số hạng chỉ gợi ý kết luận; muốn khẳng định phải chứng minh cho mọi n."
    >
      <Plot x={[0, n + 1]} y={[lo, hi]} label={`Các số hạng của dãy ${D.label}`} xLabel="n" yLabel="aₙ">
        {showBound && (
          <>
            <Segment from={[0, D.sup]} to={[n + 1, D.sup]} tone="tot" dashed />
            <Segment from={[0, D.inf]} to={[n + 1, D.inf]} tone="tot" dashed />
          </>
        )}
        {v.map((y, i) => (
          <Point key={i} x={i + 1} y={y} r={4} tone={i === 0 ? 'chinh' : y > v[i - 1]! ? 'tot' : y < v[i - 1]! ? 'xau' : 'nhat'} />
        ))}
      </Plot>
    </Demo>
  );
}
