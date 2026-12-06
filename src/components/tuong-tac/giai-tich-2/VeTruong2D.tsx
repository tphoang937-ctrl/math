/** Lớp vẽ trường vectơ phẳng bên trong <Plot>: lưới mũi tên và (tuỳ chọn) ô màu theo một đại lượng vô hướng. */
import { useMemo } from 'preact/hooks';
import { Arrow, usePlot } from '../core';
import type { Diem2, Ham2 } from './lib/mat-cong';
import { luoiGiaTri, luoiMuiTen, type Truong2 } from './lib/truong-vecto';

/** Ô màu: giá trị dương tô màu chính, âm tô màu phụ; độ đậm theo |giá trị| so với giá trị lớn nhất. */
export function LopMau({ g, x, y, n = 30, chiTrong }: { g: Ham2; x: Diem2; y: Diem2; n?: number; chiTrong?: (x: number, y: number) => boolean }) {
  const s = usePlot();
  const L = useMemo(() => luoiGiaTri(g, x, y, n), [g, x[0], x[1], y[0], y[1], n]);
  const m = L.maxAbs > 1e-9 ? L.maxAbs : 1;
  return (
    <g aria-hidden="true">
      {L.o
        .filter((o) => !chiTrong || chiTrong((o.x[0] + o.x[1]) / 2, (o.y[0] + o.y[1]) / 2))
        .map((o, i) =>
          Math.abs(o.v) < 1e-9 * m ? null : (
            <rect
              key={i}
              class={`tv-o ${o.v > 0 ? 'tt-chinh' : 'tt-phu'}`}
              style={{ fill: 'var(--c)', fillOpacity: (0.08 + 0.42 * Math.min(1, Math.abs(o.v) / m)).toFixed(3) }}
              x={s.px(o.x[0])}
              y={s.py(o.y[1])}
              width={Math.abs(s.px(o.x[1]) - s.px(o.x[0])) + 0.5}
              height={Math.abs(s.py(o.y[0]) - s.py(o.y[1])) + 0.5}
            />
          ),
        )}
    </g>
  );
}

/** Lưới mũi tên của trường (độ dài tỉ lệ độ lớn, mũi tên dài nhất bằng 0,8 cỡ ô). */
export function LuoiMuiTen({ F, x, y, n = 15 }: { F: Truong2; x: Diem2; y: Diem2; n?: number }) {
  const ds = useMemo(() => luoiMuiTen(F, x, y, n), [F, x[0], x[1], y[0], y[1], n]);
  return (
    <g aria-hidden="true">
      {ds.map((m, i) => (
        <Arrow key={i} from={m.p} to={m.q} tone="nhat" width={1.4} />
      ))}
    </g>
  );
}
