import { useRef, useState } from 'preact/hooks';
import { usePlot } from './Plot';

export interface DraggablePointProps {
  x: number;
  y: number;
  /** nhận vị trí mới (toạ độ toán) đã qua `constrain` */
  onChange: (x: number, y: number) => void;
  /**
   * Ràng buộc vị trí: ví dụ chỉ trượt trên trục Ox
   *   constrain={(x) => [clamp(x, -3, 3), 0]}
   * hoặc bám theo đồ thị: constrain={(x) => [x, f(x)]}
   */
  constrain?: (x: number, y: number) => [number, number];
  /** bước di chuyển khi dùng phím mũi tên */
  step?: number;
  label: string;
  tone?: 'chinh' | 'phu' | 'tot' | 'xau' | 'nhan';
  r?: number;
}

/**
 * Điểm kéo thả được bằng chuột, cảm ứng (pointer events) và bàn phím
 * (Tab để chọn, mũi tên để di chuyển, Shift + mũi tên để di chuyển nhanh).
 */
export function DraggablePoint({
  x,
  y,
  onChange,
  constrain = (a, b) => [a, b],
  step,
  label,
  tone = 'nhan',
  r = 8,
}: DraggablePointProps) {
  const s = usePlot();
  const ref = useRef<SVGGElement>(null);
  const [drag, setDrag] = useState(false);
  const st = step ?? (s.x[1] - s.x[0]) / 100;

  const move = (clientX: number, clientY: number) => {
    const svg = ref.current?.ownerSVGElement;
    if (!svg) return;
    const ctm = svg.getScreenCTM();
    if (!ctm) return;
    const pt = new DOMPoint(clientX, clientY).matrixTransform(ctm.inverse());
    const [nx, ny] = constrain(s.ix(pt.x), s.iy(pt.y));
    onChange(nx, ny);
  };

  const onKey = (e: KeyboardEvent) => {
    const k = e.shiftKey ? 10 : 1;
    let dx = 0;
    let dy = 0;
    if (e.key === 'ArrowLeft') dx = -st * k;
    else if (e.key === 'ArrowRight') dx = st * k;
    else if (e.key === 'ArrowUp') dy = st * k;
    else if (e.key === 'ArrowDown') dy = -st * k;
    else return;
    e.preventDefault();
    const [nx, ny] = constrain(x + dx, y + dy);
    onChange(nx, ny);
  };

  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  return (
    <g
      ref={ref}
      class={`tt-drag tt-${tone}${drag ? ' tt-dragging' : ''}`}
      tabIndex={0}
      role="slider"
      aria-label={label}
      aria-valuenow={Number(x.toFixed(4))}
      aria-valuetext={`x = ${x.toFixed(3)}, y = ${y.toFixed(3)}`}
      onPointerDown={(e) => {
        (e.currentTarget as Element).setPointerCapture(e.pointerId);
        setDrag(true);
        e.preventDefault();
      }}
      onPointerMove={(e) => drag && move(e.clientX, e.clientY)}
      onPointerUp={() => setDrag(false)}
      onPointerCancel={() => setDrag(false)}
      onKeyDown={onKey}
    >
      <circle cx={s.px(x)} cy={s.py(y)} r={r * 2.2} class="tt-drag-halo" />
      <circle cx={s.px(x)} cy={s.py(y)} r={r} />
    </g>
  );
}

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
