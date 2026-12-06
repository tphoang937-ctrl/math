/** Đường gấp khúc qua các điểm (toạ độ toán), dùng trong <Plot> của khung. */
import { usePlot } from '../tuong-tac/core';

export default function Duong({ pts, tone = 'chinh', width = 2, opacity }: { pts: [number, number][]; tone?: string; width?: number; opacity?: number }) {
  const s = usePlot();
  if (pts.length < 2) return null;
  return (
    <g class={`tt-curve tt-${tone}`} style={opacity !== undefined ? { opacity } : undefined}>
      <polyline fill="none" stroke-width={width} points={pts.map(([x, y]) => `${s.px(x).toFixed(1)},${s.py(y).toFixed(1)}`).join(' ')} />
    </g>
  );
}

/** Rút gọn số điểm để vẽ nhanh: giữ tối đa ~max điểm cách đều theo chỉ số. */
export function thin<T>(xs: T[], max = 600): T[] {
  if (xs.length <= max) return xs;
  const step = xs.length / max;
  const out: T[] = [];
  for (let i = 0; i < max; i++) out.push(xs[Math.floor(i * step)]!);
  out.push(xs[xs.length - 1]!);
  return out;
}
