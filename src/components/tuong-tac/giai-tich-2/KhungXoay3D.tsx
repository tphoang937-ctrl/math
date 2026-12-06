/**
 * Khung SVG 3D xoay được (phép chiếu trực giao) cho các minh hoạ tích phân bội.
 * Hộp [x] × [y] × [z] được đưa về khối chuẩn; nội dung vẽ qua hàm `ve(chieu)`, với `chieu(p)` trả toạ độ
 * điểm ảnh [px, py] và độ sâu (càng lớn càng xa) để tự xếp thứ tự vẽ.
 * Kéo chuột/ngón tay để xoay; khi khung đang được chọn, phím mũi tên cũng xoay (Shift: nhanh hơn).
 */
import type { ComponentChildren } from 'preact';
import { useRef } from 'preact/hooks';
import { phepChieu, type Diem2, type Diem3 } from './lib/mat-cong';

export type Chieu3D = (p: Diem3) => [number, number, number];

export function chuoiDiem(chieu: Chieu3D, ds: Diem3[]): string {
  return ds
    .map((p) => {
      const [a, b] = chieu(p);
      return `${a.toFixed(1)},${b.toFixed(1)}`;
    })
    .join(' ');
}

export default function KhungXoay3D({
  x,
  y,
  z,
  quay,
  nghieng,
  onXoay,
  nhan,
  kichThuoc = 360,
  tiLeZ = 0.75,
  ve,
}: {
  x: Diem2;
  y: Diem2;
  z: Diem2;
  quay: number;
  nghieng: number;
  onXoay: (quay: number, nghieng: number) => void;
  nhan: string;
  kichThuoc?: number;
  /** chiều cao khối chuẩn so với nửa cạnh đáy */
  tiLeZ?: number;
  ve: (chieu: Chieu3D) => ComponentChildren;
}) {
  const keo = useRef<{ x: number; y: number; q: number; n: number } | null>(null);
  const cx = (x[0] + x[1]) / 2;
  const cy = (y[0] + y[1]) / 2;
  const cz = (z[0] + z[1]) / 2;
  const h = Math.max(x[1] - x[0], y[1] - y[0]) / 2 || 1;
  const hz = (z[1] - z[0]) / 2 || 1;
  const P = phepChieu(quay, nghieng);
  const W = kichThuoc;
  const k = W / 3.4;
  const chieu: Chieu3D = (p) => {
    const [u, v, s] = P((p[0] - cx) / h, (p[1] - cy) / h, ((p[2] - cz) / hz) * tiLeZ);
    return [W / 2 + u * k, W / 2 - v * k, s];
  };
  const goc: Diem3 = [x[0], y[0], z[0]];
  const truc: { den: Diem3; ten: string }[] = [
    { den: [x[1], y[0], z[0]], ten: 'x' },
    { den: [x[0], y[1], z[0]], ten: 'y' },
    { den: [x[0], y[0], z[1]], ten: 'z' },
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
  const [ox, oy] = chieu(goc);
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
        keo.current = { x: e.clientX, y: e.clientY, q: quay, n: nghieng };
      }}
      onPointerMove={(e) => {
        const s = keo.current;
        if (!s) return;
        onXoay(s.q - (e.clientX - s.x) * 0.01, Math.min(Math.PI / 2, Math.max(0, s.n + (e.clientY - s.y) * 0.01)));
      }}
      onPointerUp={() => (keo.current = null)}
      onPointerCancel={() => (keo.current = null)}
    >
      <rect class="tt-bg" x="0" y="0" width={W} height={W} />
      <polygon points={chuoiDiem(chieu, day)} style={{ fill: 'var(--chu-nhat)', fillOpacity: 0.06, stroke: 'var(--vien)' }} />
      {ve(chieu)}
      <g class="tt-axes">
        {truc.map((t) => {
          const [bx, by] = chieu(t.den);
          return (
            <g key={t.ten}>
              <line x1={ox} y1={oy} x2={bx} y2={by} />
              <text class="tt-axis-label" x={bx + 4} y={by - 4}>
                {t.ten}
              </text>
            </g>
          );
        })}
      </g>
    </svg>
  );
}
