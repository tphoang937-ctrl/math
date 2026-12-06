import { useMemo, useState } from 'preact/hooks';
import { Plot, FunctionGraph, Point, Segment, Toggle, Demo } from '../core';
import { compileFn } from '../../../lib/expr';
import { fmt } from '../../../lib/math/format';
import { daoHamSo, diemDacBiet } from './lib/dao-ham';
import { lamTron } from './lib/hien-thi';

/** Khảo sát hàm số: đồ thị f cùng f′, f″, các điểm cực trị và điểm uốn. */
export default function BangBienThien({
  f: fSrc = 'x^3 - 3*x',
  a = -3,
  b = 3,
  y,
}: {
  f?: string;
  a?: number;
  b?: number;
  y?: [number, number];
}) {
  const f = useMemo(() => compileFn(fSrc), [fSrc]);
  const [hienF1, setHienF1] = useState(true);
  const [hienF2, setHienF2] = useState(false);
  const d = useMemo(() => diemDacBiet(f, a, b, 1200), [f, a, b]);
  const f1 = useMemo(() => (x: number) => daoHamSo(f, x), [f]);
  const f2 = useMemo(() => (x: number) => daoHamSo(f, x, 2), [f]);
  const yv =
    y ??
    (() => {
      const ys = Array.from({ length: 61 }, (_, i) => f(a + ((b - a) * i) / 60)).filter(Number.isFinite);
      const m = Math.min(...ys);
      const M = Math.max(...ys);
      const p = (M - m) * 0.15 || 1;
      return [m - p, M + p] as [number, number];
    })();
  const s = (x: number) => fmt(lamTron(x));
  return (
    <Demo
      title="Khảo sát hàm số: cực trị, lồi lõm, điểm uốn"
      controls={
        <>
          <Toggle label="Hiện f′" checked={hienF1} onChange={setHienF1} />
          <Toggle label="Hiện f″" checked={hienF2} onChange={setHienF2} />
        </>
      }
      readout={
        <>
          {d.cucTri.length === 0 && <p>Không có cực trị trên khoảng đang xét.</p>}
          {d.cucTri.map((p) => (
            <p key={p.x}>
              {p.loai === 'cuc-dai' ? 'Cực đại' : 'Cực tiểu'} tại x ≈ {s(p.x)}, f ≈ {s(p.y)} (f′ đổi dấu {p.loai === 'cuc-dai' ? 'từ + sang −' : 'từ − sang +'})
            </p>
          ))}
          {d.diemUon.length === 0 && <p>Không có điểm uốn (f″ không đổi dấu).</p>}
          {d.diemUon.map((x) => (
            <p key={x}>Điểm uốn tại x ≈ {s(x)} (f″ đổi dấu)</p>
          ))}
        </>
      }
      note="Đồ thị f nét đậm; f′ (cam) cắt trục hoành tại các điểm tới hạn, f′ dương thì f tăng. Đường xanh là f″: f″ dương thì đồ thị lõm (cong lên, tiếp tuyến nằm dưới đồ thị), âm thì lồi (cong xuống), theo quy ước của giáo trình."
    >
      <Plot x={[a, b]} y={yv} label={`Đồ thị ${fSrc} cùng đạo hàm cấp một và cấp hai`}>
        <Segment from={[a, 0]} to={[b, 0]} tone="nhat" />
        {hienF2 && <FunctionGraph f={f2} tone="tot" dashed />}
        {hienF1 && <FunctionGraph f={f1} tone="phu" dashed />}
        <FunctionGraph f={f} />
        {d.cucTri.map((p) => (
          <Point key={p.x} x={p.x} y={p.y} tone={p.loai === 'cuc-dai' ? 'nhan' : 'tot'} />
        ))}
        {d.diemUon.map((x) => (
          <Point key={`u${x}`} x={x} y={f(x)} hollow />
        ))}
      </Plot>
    </Demo>
  );
}
