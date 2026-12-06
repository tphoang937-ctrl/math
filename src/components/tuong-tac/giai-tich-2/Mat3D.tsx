/**
 * Khung vẽ mặt z = f(x, y) trong không gian (SVG, phép chiếu trực giao).
 * Kéo bằng chuột/ngón tay để xoay; phím mũi tên khi đang chọn khung cũng xoay được.
 * Các lớp phủ (đường cong, điểm, mặt phẳng ngang) vẽ sau mặt nên luôn nổi lên trên.
 */
import { useMemo, useRef } from 'preact/hooks';
import { phepChieu, manhMat, type Luoi, type Diem2, type Diem3 } from './lib/mat-cong';

export type Tone = 'chinh' | 'phu' | 'tot' | 'xau' | 'nhan' | 'nhat';

export interface LopPhu3D {
  duong?: { diem: Diem3[]; tone?: Tone; net?: number; dut?: boolean }[];
  diem?: { p: Diem3; tone?: Tone; nhan?: string }[];
  /** mặt phẳng ngang z = c (tô trong suốt) */
  matPhangZ?: number;
  /** tứ giác bất kỳ (ví dụ mặt phẳng tiếp xúc) */
  da_giac?: { diem: Diem3[]; tone?: Tone }[];
}

export interface Mat3DProps {
  luoi: Luoi;
  x: Diem2;
  y: Diem2;
  /** khoảng cao độ hiển thị (mặt bị cắt ngoài khoảng này) */
  z: Diem2;
  quay: number;
  nghieng: number;
  onXoay: (quay: number, nghieng: number) => void;
  lopPhu?: LopPhu3D;
  nhan: string;
  kichThuoc?: number;
}

const mau = (t: number) => `hsl(${(215 - 185 * Math.min(1, Math.max(0, t))).toFixed(0)} 70% 56%)`;

export default function Mat3D({ luoi, x, y, z, quay, nghieng, onXoay, lopPhu, nhan, kichThuoc = 360 }: Mat3DProps) {
  const ref = useRef<{ x: number; y: number; q: number; n: number } | null>(null);
  // đưa hộp [x]×[y]×[z] về khối chuẩn [-1, 1]² × [-0,75; 0,75]
  const cx = (x[0] + x[1]) / 2;
  const cy = (y[0] + y[1]) / 2;
  const cz = (z[0] + z[1]) / 2;
  const hx = (x[1] - x[0]) / 2 || 1;
  const hy = (y[1] - y[0]) / 2 || 1;
  const hz = (z[1] - z[0]) / 2 || 1;
  const P0 = useMemo(() => phepChieu(quay, nghieng), [quay, nghieng]);
  const P = (a: number, b: number, c: number) => P0((a - cx) / hx, (b - cy) / hy, ((c - cz) / hz) * 0.75);
  const kz = (v: number) => Math.min(z[1], Math.max(z[0], v));
  const W = kichThuoc;
  const k = W / 3.4;
  const sx = (u: number) => W / 2 + u * k;
  const sy = (v: number) => W / 2 - v * k;
  const pts = (ds: Diem2[]) => ds.map(([u, v]) => `${sx(u).toFixed(1)},${sy(v).toFixed(1)}`).join(' ');
  const proj = (p: Diem3) => {
    const r = P(p[0], p[1], kz(p[2]));
    return [r[0], r[1]] as Diem2;
  };

  const manh = useMemo(() => {
    const L: Luoi = {
      ...luoi,
      xs: luoi.xs,
      ys: luoi.ys,
      z: luoi.z,
    };
    return manhMat(L, (a, b, c) => P(a, b, c), z);
  }, [luoi, quay, nghieng, z[0], z[1], x[0], x[1], y[0], y[1]]);

  const truc: { tu: Diem3; den: Diem3; ten: string }[] = [
    { tu: [x[0], y[0], z[0]], den: [x[1], y[0], z[0]], ten: 'x' },
    { tu: [x[0], y[0], z[0]], den: [x[0], y[1], z[0]], ten: 'y' },
    { tu: [x[0], y[0], z[0]], den: [x[0], y[0], z[1]], ten: 'z' },
  ];
  const day: Diem3[] = [
    [x[0], y[0], z[0]],
    [x[1], y[0], z[0]],
    [x[1], y[1], z[0]],
    [x[0], y[1], z[0]],
  ];

  const xoayPhim = (e: KeyboardEvent) => {
    const d = e.shiftKey ? 0.2 : 0.05;
    if (e.key === 'ArrowLeft') onXoay(quay - d, nghieng);
    else if (e.key === 'ArrowRight') onXoay(quay + d, nghieng);
    else if (e.key === 'ArrowUp') onXoay(quay, Math.min(Math.PI / 2, nghieng + d));
    else if (e.key === 'ArrowDown') onXoay(quay, Math.max(0, nghieng - d));
    else return;
    e.preventDefault();
  };

  return (
    <svg
      class="tt-plot mc-3d"
      viewBox={`0 0 ${W} ${W}`}
      role="img"
      aria-label={nhan}
      tabIndex={0}
      style={{ touchAction: 'pan-y', cursor: 'grab' }}
      onKeyDown={xoayPhim}
      onPointerDown={(e) => {
        (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
        ref.current = { x: e.clientX, y: e.clientY, q: quay, n: nghieng };
      }}
      onPointerMove={(e) => {
        const s = ref.current;
        if (!s) return;
        const n = Math.min(Math.PI / 2, Math.max(0, s.n + (e.clientY - s.y) * 0.01));
        onXoay(s.q - (e.clientX - s.x) * 0.01, n);
      }}
      onPointerUp={() => (ref.current = null)}
      onPointerCancel={() => (ref.current = null)}
    >
      <rect class="tt-bg" x="0" y="0" width={W} height={W} />
      <polygon points={pts(day.map(proj))} style={{ fill: 'var(--chu-nhat)', fillOpacity: 0.06, stroke: 'var(--vien)' }} />
      <g>
        {manh.map((m, i) => (
          <polygon
            key={i}
            class="mc-manh"
            points={pts(m.diem)}
            fill={mau((m.z - z[0]) / (z[1] - z[0] || 1))}
            stroke="rgba(0,0,0,0.18)"
            stroke-width="0.5"
          />
        ))}
      </g>
      {lopPhu?.matPhangZ !== undefined && (
        <polygon
          points={pts(day.map(([a, b]) => proj([a, b, lopPhu.matPhangZ!])))}
          style={{ fill: 'var(--nhan)', fillOpacity: 0.22, stroke: 'var(--nhan)', strokeOpacity: 0.6 }}
        />
      )}
      {lopPhu?.da_giac?.map((d, i) => (
        <polygon key={`dg${i}`} class={`tt-poly tt-${d.tone ?? 'phu'}`} style={{ fillOpacity: 0.35 }} points={pts(d.diem.map(proj))} />
      ))}
      {lopPhu?.duong?.map((d, i) => (
        <polyline
          key={`d${i}`}
          fill="none"
          class={`tt-${d.tone ?? 'nhan'}`}
          style={{ stroke: 'var(--c)' }}
          stroke-width={d.net ?? 2.5}
          stroke-dasharray={d.dut ? '5 4' : undefined}
          points={pts(d.diem.filter((p) => p.every(Number.isFinite)).map(proj))}
        />
      ))}
      {lopPhu?.diem?.map((d, i) => {
        const [u, v] = proj(d.p);
        return (
          <g key={`p${i}`} class={`tt-point tt-${d.tone ?? 'nhan'}`}>
            <circle cx={sx(u)} cy={sy(v)} r={5} />
            {d.nhan && (
              <text class="tt-label" x={sx(u) + 7} y={sy(v) - 7}>
                {d.nhan}
              </text>
            )}
          </g>
        );
      })}
      <g class="tt-axes">
        {truc.map((t) => {
          const a = proj(t.tu);
          const b = proj(t.den);
          return (
            <g key={t.ten}>
              <line x1={sx(a[0])} y1={sy(a[1])} x2={sx(b[0])} y2={sy(b[1])} />
              <text class="tt-axis-label" x={sx(b[0]) + 4} y={sy(b[1]) - 4}>
                {t.ten}
              </text>
            </g>
          );
        })}
      </g>
    </svg>
  );
}
