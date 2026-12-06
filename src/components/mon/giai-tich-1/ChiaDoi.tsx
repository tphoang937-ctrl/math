import { useMemo, useState } from 'preact/hooks';
import { Plot, FunctionGraph, Point, Segment, VBand, Slider, Select, Demo } from '../../tuong-tac/core';
import { compileFn } from '../../../lib/expr';
import { fmt } from '../../../lib/math/format';
import { CHIA_DOI_MAU, chiaDoi } from './lib/gioi-han';

/** Phương pháp chia đôi: hệ quả trực tiếp của định lý giá trị trung gian. */
export default function ChiaDoi({ preset = 'can-2', presets }: { preset?: string; presets?: string[] }) {
  const list = CHIA_DOI_MAU.filter((p) => !presets || presets.includes(p.id));
  const [id, setId] = useState(preset);
  const C = list.find((p) => p.id === id) ?? list[0]!;
  const f = useMemo(() => compileFn(C.f), [C.f]);
  const [k, setK] = useState(0);
  const doan = useMemo(() => chiaDoi(f, C.a, C.b, 25), [f, C.a, C.b]);
  const kk = Math.min(k, doan.length - 1);
  const D = doan[kk]!;
  const pad = (C.b - C.a) * 0.15;
  const ys = Array.from({ length: 41 }, (_, i) => f(C.a + ((C.b - C.a) * i) / 40));
  const lo = Math.min(...ys);
  const hi = Math.max(...ys);
  const py = (hi - lo) * 0.15 || 1;

  return (
    <Demo
      title="Định lý giá trị trung gian và phương pháp chia đôi"
      controls={
        <>
          <Select label="Phương trình f(x) = 0" value={C.id} options={list.map((p) => ({ value: p.id, label: p.label }))} onChange={(v) => { setId(v); setK(0); }} />
          <Slider label="Số bước" value={kk} min={0} max={25} step={1} onChange={(v) => setK(Math.round(v))} format={(v) => String(Math.round(v))} />
        </>
      }
      readout={
        <>
          <p>
            Sau {kk} bước: nghiệm nằm trong [{fmt(D.a, 6)}; {fmt(D.b, 6)}]
          </p>
          <p>
            Độ dài đoạn = {fmt(D.b - D.a, 6)} = ({fmt(C.b - C.a)})/2^{kk}; trung điểm ≈ {fmt((D.a + D.b) / 2, 8)}; nghiệm đúng ≈ {fmt(C.nghiem, 8)}
          </p>
          <p>
            f({fmt(D.a, 6)}) = {fmt(f(D.a), 4)} và f({fmt(D.b, 6)}) = {fmt(f(D.b), 4)}: trái dấu (hoặc bằng 0).
          </p>
        </>
      }
      note={C.note}
    >
      <Plot x={[C.a - pad, C.b + pad]} y={[lo - py, hi + py]} label={`Đồ thị ${C.label} và đoạn chứa nghiệm`}>
        <VBand x0={D.a} x1={D.b} tone="tot" />
        <FunctionGraph f={f} />
        <Segment from={[C.a - pad, 0]} to={[C.b + pad, 0]} tone="nhat" />
        <Point x={D.a} y={f(D.a)} tone={f(D.a) < 0 ? 'xau' : 'tot'} />
        <Point x={D.b} y={f(D.b)} tone={f(D.b) < 0 ? 'xau' : 'tot'} />
        <Point x={(D.a + D.b) / 2} y={0} tone="nhan" />
      </Plot>
    </Demo>
  );
}
