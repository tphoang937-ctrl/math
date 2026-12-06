import { useMemo, useState } from 'preact/hooks';
import { Plot, FunctionGraph, Segment, Slider, Select, Demo } from '../core';
import { compileFn } from '../../../lib/expr';
import { fmt } from '../../../lib/math/format';
import { LOPITAL_MAU, daoHamSo } from './lib/dao-ham';

/** Quy tắc L'Hôpital: so sánh đồ thị f/g và f′/g′ gần a. */
export default function LopitalTiSo({ preset = 'arctan-x3', presets }: { preset?: string; presets?: string[] }) {
  const list = LOPITAL_MAU.filter((p) => !presets || presets.includes(p.id));
  const [id, setId] = useState(preset);
  const M = list.find((p) => p.id === id) ?? list[0]!;
  const f = useMemo(() => compileFn(M.f), [M.f]);
  const g = useMemo(() => compileFn(M.g), [M.g]);
  const tiSo = useMemo(() => (x: number) => f(x) / g(x), [f, g]);
  const tiSoDaoHam = useMemo(() => (x: number) => daoHamSo(f, x) / daoHamSo(g, x), [f, g]);
  const [w, setW] = useState(1);
  const L = M.gioiHan;
  const xs = [w, w / 10, w / 100].map((h) => M.a + h);
  const x0 = M.a - (M.phia === 'phai' ? 0 : w);
  return (
    <Demo
      title="Quy tắc L’Hôpital: f/g và f′/g′"
      controls={
        <>
          <Select label="Giới hạn" value={M.id} options={list.map((p) => ({ value: p.id, label: p.label }))} onChange={setId} />
          <Slider label="Cửa sổ quanh a, w" value={w} min={0.01} max={1.5} log onChange={setW} format={(v) => fmt(v, 3)} />
        </>
      }
      readout={
        <>
          <table class="tt-table">
            <thead>
              <tr>
                <th>x</th>
                <th>f/g</th>
                <th>f′/g′</th>
              </tr>
            </thead>
            <tbody>
              {xs.map((x) => (
                <tr key={x}>
                  <td>{fmt(x, 4)}</td>
                  <td>{fmt(tiSo(x), 5)}</td>
                  <td>{fmt(tiSoDaoHam(x), 5)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>lim f/g = {fmt(L, 4)}</p>
          <p class={M.tiSoDaoHamCoGioiHan ? 'tt-ok' : 'tt-bad'}>
            {M.tiSoDaoHamCoGioiHan ? `f′/g′ cũng tiến về ${fmt(L, 4)}: quy tắc áp dụng được.` : 'f′/g′ không có giới hạn: quy tắc không kết luận được gì, dù f/g vẫn có giới hạn.'}
          </p>
        </>
      }
      note={M.note}
    >
      <Plot x={[x0, M.a + w]} y={[L - 1.5, L + 1.5]} label={`Đồ thị f/g và f′/g′ với ${M.label}`}>
        <Segment from={[x0, L]} to={[M.a + w, L]} tone="nhat" dashed />
        <FunctionGraph f={tiSoDaoHam} tone="phu" dashed samples={600} />
        <FunctionGraph f={tiSo} samples={600} />
      </Plot>
    </Demo>
  );
}
