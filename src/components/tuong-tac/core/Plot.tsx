import { createContext, type ComponentChildren } from 'preact';
import { useContext, useMemo } from 'preact/hooks';
import { makeScale, ticks, type Scale } from './scale';
import { useIdTT } from './useIdTT';
import { fmt } from '../../../lib/math/format';

const PlotCtx = createContext<Scale | null>(null);

/** Lấy thang toạ độ của <Plot> gần nhất (dùng trong các thành phần con). */
export function usePlot(): Scale {
  const s = useContext(PlotCtx);
  if (!s) throw new Error('Thành phần đồ thị phải nằm trong <Plot>');
  return s;
}

export interface PlotProps {
  x: [number, number];
  y: [number, number];
  width?: number;
  height?: number;
  grid?: boolean;
  axes?: boolean;
  /** nhãn trục */
  xLabel?: string;
  yLabel?: string;
  /** mô tả cho trình đọc màn hình */
  label: string;
  children?: ComponentChildren;
}

/**
 * Khung toạ độ SVG co giãn theo bề ngang. Mọi thành phần con dùng toạ độ toán
 * thông qua usePlot(). Ví dụ:
 *   <Plot x={[-3,3]} y={[-2,2]} label="Đồ thị sin">
 *     <FunctionGraph f={Math.sin} />
 *   </Plot>
 */
export function Plot({
  x,
  y,
  width = 640,
  height = 400,
  grid = true,
  axes = true,
  xLabel = 'x',
  yLabel = 'y',
  label,
  children,
}: PlotProps) {
  const clip = useIdTT('clip');
  const s = useMemo(() => makeScale(x, y, width, height), [x[0], x[1], y[0], y[1], width, height]);
  const xt = ticks(x[0], x[1], width / 70);
  const yt = ticks(y[0], y[1], height / 50);
  const ox = Math.min(Math.max(s.px(0), 0), width);
  const oy = Math.min(Math.max(s.py(0), 0), height);
  return (
    <PlotCtx.Provider value={s}>
      <svg
        class="tt-plot"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={label}
        style={{ touchAction: 'none' }}
      >
        <defs>
          <clipPath id={clip}>
            <rect x="0" y="0" width={width} height={height} />
          </clipPath>
        </defs>
        <rect class="tt-bg" x="0" y="0" width={width} height={height} />
        {grid && (
          <g class="tt-grid">
            {xt.map((v) => (
              <line key={`gx${v}`} x1={s.px(v)} x2={s.px(v)} y1={0} y2={height} />
            ))}
            {yt.map((v) => (
              <line key={`gy${v}`} y1={s.py(v)} y2={s.py(v)} x1={0} x2={width} />
            ))}
          </g>
        )}
        {axes && (
          <g class="tt-axes">
            <line x1={0} x2={width} y1={oy} y2={oy} />
            <line y1={0} y2={height} x1={ox} x2={ox} />
            {xt.map((v) =>
              Math.abs(v) < 1e-12 ? null : (
                <text key={`tx${v}`} x={s.px(v)} y={Math.min(oy + 16, height - 4)} text-anchor="middle">
                  {fmt(v)}
                </text>
              ),
            )}
            {yt.map((v) =>
              Math.abs(v) < 1e-12 ? null : (
                <text key={`ty${v}`} x={Math.max(ox - 6, 24)} y={s.py(v) + 4} text-anchor="end">
                  {fmt(v)}
                </text>
              ),
            )}
            <text class="tt-axis-label" x={width - 6} y={oy - 8} text-anchor="end">
              {xLabel}
            </text>
            <text class="tt-axis-label" x={ox + 8} y={14}>
              {yLabel}
            </text>
          </g>
        )}
        <g clip-path={`url(#${clip})`}>{children}</g>
      </svg>
    </PlotCtx.Provider>
  );
}
