import { useMemo, useState } from 'preact/hooks';
import { Plot, FunctionGraph, Segment, HBand, Slider, Select, Demo } from '../../tuong-tac/core';
import { compileFn } from '../../../lib/expr';
import { fmt } from '../../../lib/math/format';
import { CAP_VCB } from './lib/gioi-han';

/**
 * Vô cùng bé tương đương: đồ thị α(x), β(x) gần 0 và đồ thị tỉ số α/β.
 * Thu nhỏ cửa sổ |x| ≤ w để thấy tỉ số tiến về giới hạn.
 */
export default function VoCungBeTuongDuong({ preset = 'sin', presets }: { preset?: string; presets?: string[] }) {
  const list = CAP_VCB.filter((p) => !presets || presets.includes(p.id));
  const [id, setId] = useState(preset);
  const C = list.find((p) => p.id === id) ?? list[0]!;
  const a = useMemo(() => compileFn(C.alpha), [C.alpha]);
  const b = useMemo(() => compileFn(C.beta), [C.beta]);
  const r = useMemo(() => (x: number) => a(x) / b(x), [a, b]);
  const [w, setW] = useState(1);
  const ys = [a(w), a(-w), b(w), b(-w)].filter(Number.isFinite);
  const yMax = Math.max(1e-12, ...ys.map(Math.abs)) * 1.3;
  const L = C.gioiHanTiSo;
  const xs = [w, w / 10, w / 100];

  return (
    <Demo
      title="Vô cùng bé tương đương: tỉ số α/β khi x → 0"
      controls={
        <>
          <Select label="Cặp vô cùng bé" value={C.id} options={list.map((p) => ({ value: p.id, label: p.label }))} onChange={setId} />
          <Slider label="Cửa sổ |x| ≤ w, w" value={w} min={1e-3} max={1.4} log onChange={setW} format={(v) => fmt(v, 4)} />
        </>
      }
      readout={
        <>
          <table class="tt-table">
            <thead>
              <tr>
                <th>x</th>
                <th>α(x)</th>
                <th>β(x)</th>
                <th>α/β</th>
              </tr>
            </thead>
            <tbody>
              {xs.map((x) => (
                <tr key={x}>
                  <td>{fmt(x, 5)}</td>
                  <td>{fmt(a(x), 6)}</td>
                  <td>{fmt(b(x), 6)}</td>
                  <td>{fmt(r(x), 6)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p class={C.tuongDuong ? 'tt-ok' : 'tt-bad'}>
            {C.tuongDuong
              ? 'α và β tương đương: α/β → 1 khi x → 0, viết α ~ β.'
              : `α/β → ${fmt(L, 4)} ≠ 1: cùng bậc nhưng không tương đương.`}
          </p>
        </>
      }
      note={C.note}
    >
      <Plot x={[-w, w]} y={[-yMax, yMax]} label={`Đồ thị α(x) và β(x) với ${C.label}`}>
        <FunctionGraph f={b} tone="phu" dashed />
        <FunctionGraph f={a} />
      </Plot>
      <Plot x={[-w, w]} y={[Math.min(0, L - 1), L + 1]} height={200} label={`Đồ thị tỉ số α/β với ${C.label}`} yLabel="α/β">
        <HBand y0={L - 0.05} y1={L + 0.05} tone="tot" />
        <Segment from={[-w, L]} to={[w, L]} tone="tot" dashed />
        <FunctionGraph f={r} />
      </Plot>
    </Demo>
  );
}
