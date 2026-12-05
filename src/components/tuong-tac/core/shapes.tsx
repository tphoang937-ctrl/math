/** Các hình vẽ cơ bản theo toạ độ toán, dùng bên trong <Plot>. */
import { useMemo } from 'preact/hooks';
import { usePlot } from './Plot';
import { samplePath } from '../../../lib/math/sampling';

type Tone = 'chinh' | 'phu' | 'tot' | 'xau' | 'nhat' | 'nhan';
const cls = (tone: Tone | undefined, base: string) => `${base} tt-${tone ?? 'chinh'}`;

export function FunctionGraph({
  f,
  domain,
  samples,
  tone,
  width = 2.5,
  dashed,
}: {
  f: (x: number) => number;
  domain?: [number, number];
  samples?: number;
  tone?: Tone;
  width?: number;
  dashed?: boolean;
}) {
  const s = usePlot();
  const [a, b] = domain ?? s.x;
  const paths = useMemo(
    () => samplePath(f, Math.max(a, s.x[0]), Math.min(b, s.x[1]), { samples: samples ?? 600, yRange: s.y }),
    [f, a, b, samples, s],
  );
  return (
    <g class={cls(tone, 'tt-curve')}>
      {paths.map((p, i) => (
        <polyline
          key={i}
          fill="none"
          stroke-width={width}
          stroke-dasharray={dashed ? '6 5' : undefined}
          points={p.map(([x, y]) => `${s.px(x).toFixed(2)},${s.py(y).toFixed(2)}`).join(' ')}
        />
      ))}
    </g>
  );
}

export function Point({
  x,
  y,
  r = 5,
  hollow,
  tone,
  label,
}: {
  x: number;
  y: number;
  r?: number;
  hollow?: boolean;
  tone?: Tone;
  label?: string;
}) {
  const s = usePlot();
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  return (
    <g class={cls(tone, 'tt-point')}>
      <circle cx={s.px(x)} cy={s.py(y)} r={r} class={hollow ? 'tt-hollow' : undefined} />
      {label && (
        <text x={s.px(x) + 8} y={s.py(y) - 8} class="tt-label">
          {label}
        </text>
      )}
    </g>
  );
}

export function Segment({
  from,
  to,
  tone,
  dashed,
  width = 1.5,
}: {
  from: [number, number];
  to: [number, number];
  tone?: Tone;
  dashed?: boolean;
  width?: number;
}) {
  const s = usePlot();
  if (![...from, ...to].every(Number.isFinite)) return null;
  return (
    <line
      class={cls(tone, 'tt-seg')}
      x1={s.px(from[0])}
      y1={s.py(from[1])}
      x2={s.px(to[0])}
      y2={s.py(to[1])}
      stroke-width={width}
      stroke-dasharray={dashed ? '5 4' : undefined}
    />
  );
}

/** Đường thẳng qua (x0, y0) với hệ số góc m, kéo dài hết khung. */
export function Line({ x0, y0, m, tone, dashed }: { x0: number; y0: number; m: number; tone?: Tone; dashed?: boolean }) {
  const s = usePlot();
  if (![x0, y0, m].every(Number.isFinite)) return null;
  const [a, b] = s.x;
  return <Segment from={[a, y0 + m * (a - x0)]} to={[b, y0 + m * (b - x0)]} tone={tone} dashed={dashed} width={2} />;
}

/** Dải ngang y ∈ [y0, y1] (ví dụ dải ε quanh L). */
export function HBand({ y0, y1, tone }: { y0: number; y1: number; tone?: Tone }) {
  const s = usePlot();
  const top = s.py(Math.max(y0, y1));
  return <rect class={cls(tone, 'tt-band')} x={0} width={s.width} y={top} height={Math.abs(s.py(y0) - s.py(y1))} />;
}

/** Dải dọc x ∈ [x0, x1] (ví dụ dải δ quanh a). */
export function VBand({ x0, x1, tone }: { x0: number; x1: number; tone?: Tone }) {
  const s = usePlot();
  return (
    <rect
      class={cls(tone, 'tt-band')}
      y={0}
      height={s.height}
      x={s.px(Math.min(x0, x1))}
      width={Math.abs(s.px(x1) - s.px(x0))}
    />
  );
}

export function Polygon({ points, tone, opacity }: { points: [number, number][]; tone?: Tone; opacity?: number }) {
  const s = usePlot();
  return (
    <polygon
      class={cls(tone, 'tt-poly')}
      style={opacity !== undefined ? { fillOpacity: opacity } : undefined}
      points={points.map(([x, y]) => `${s.px(x)},${s.py(y)}`).join(' ')}
    />
  );
}

export function Label({ x, y, text, tone, anchor = 'start' }: { x: number; y: number; text: string; tone?: Tone; anchor?: 'start' | 'middle' | 'end' }) {
  const s = usePlot();
  return (
    <text class={cls(tone, 'tt-label')} x={s.px(x)} y={s.py(y)} text-anchor={anchor}>
      {text}
    </text>
  );
}

/** Mũi tên từ gốc `from` tới `to` (vectơ). */
export function Arrow({ from = [0, 0], to, tone, width = 3 }: { from?: [number, number]; to: [number, number]; tone?: Tone; width?: number }) {
  const s = usePlot();
  const x1 = s.px(from[0]);
  const y1 = s.py(from[1]);
  const x2 = s.px(to[0]);
  const y2 = s.py(to[1]);
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const len = Math.hypot(x2 - x1, y2 - y1);
  const h = Math.min(12, len * 0.4);
  const p1 = [x2 - h * Math.cos(ang - 0.4), y2 - h * Math.sin(ang - 0.4)];
  const p2 = [x2 - h * Math.cos(ang + 0.4), y2 - h * Math.sin(ang + 0.4)];
  return (
    <g class={cls(tone, 'tt-arrow')}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke-width={width} />
      <polygon points={`${x2},${y2} ${p1[0]},${p1[1]} ${p2[0]},${p2[1]}`} />
    </g>
  );
}
