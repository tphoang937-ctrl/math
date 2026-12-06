/**
 * Khung vẽ ℝ³ cho các minh hoạ đại số tuyến tính (SVG, phép chiếu trực giao, trục z hướng lên).
 * Vẽ vectơ gốc tại O, đường thẳng và mặt phẳng qua gốc (đĩa tròn trong mặt phẳng), điểm.
 * Kéo chuột/ngón tay để xoay; khi khung đang được chọn, phím mũi tên cũng xoay (Shift: xoay nhanh).
 */
import { useRef } from 'preact/hooks';
import { chieu3D, gramSchmidt, chuan, nhanSo, congV, type VSo } from '../../lib/vecto-so';

export type Tone = 'chinh' | 'phu' | 'tot' | 'xau' | 'nhan' | 'nhat';

export interface Vecto3D {
  to: VSo;
  from?: VSo;
  tone?: Tone;
  nhan?: string;
  net?: number;
  dut?: boolean;
}

export interface Khung3DProps {
  quay: number;
  nghieng: number;
  onXoay: (quay: number, nghieng: number) => void;
  nhan: string;
  /** nửa cạnh của khối nhìn thấy (đơn vị toạ độ) */
  R?: number;
  kichThuoc?: number;
  vecto?: Vecto3D[];
  /** mặt phẳng qua gốc, cho bởi hai vectơ không cùng phương (không cần trực chuẩn) */
  matPhang?: { coSo: VSo[]; tone?: Tone; doDuc?: number }[];
  /** đường thẳng qua gốc theo phương cho trước */
  duongThang?: { huong: VSo; tone?: Tone; dut?: boolean; net?: number }[];
  diem?: { p: VSo; tone?: Tone; nhan?: string }[];
  /** tô nhạt cả khối (khi tập cần vẽ là cả ℝ³) */
  toCaKhoi?: Tone;
}

export default function Khung3D({
  quay,
  nghieng,
  onXoay,
  nhan,
  R = 4,
  kichThuoc = 420,
  vecto = [],
  matPhang = [],
  duongThang = [],
  diem = [],
  toCaKhoi,
}: Khung3DProps) {
  const keo = useRef<{ x: number; y: number; q: number; n: number } | null>(null);
  const P = chieu3D(quay, nghieng);
  const W = kichThuoc;
  const k = W / (2 * R * 1.85);
  const sx = (p: VSo) => {
    const [u, v] = P(p);
    return [W / 2 + u * k, W / 2 - v * k] as const;
  };
  const diemChuoi = (ds: VSo[]) =>
    ds
      .map((p) => {
        const [a, b] = sx(p);
        return `${a.toFixed(1)},${b.toFixed(1)}`;
      })
      .join(' ');

  const muiTen = (v: Vecto3D, i: number) => {
    const from = v.from ?? [0, 0, 0];
    const [x1, y1] = sx(from);
    const [x2, y2] = sx(v.to);
    const len = Math.hypot(x2 - x1, y2 - y1);
    const ang = Math.atan2(y2 - y1, x2 - x1);
    const h = Math.min(12, len * 0.4);
    const p1 = [x2 - h * Math.cos(ang - 0.4), y2 - h * Math.sin(ang - 0.4)];
    const p2 = [x2 - h * Math.cos(ang + 0.4), y2 - h * Math.sin(ang + 0.4)];
    // nhãn đặt lệch theo hướng mũi tên để không đè lên đầu mũi tên
    const lx = x2 + (len > 1 ? 10 * Math.cos(ang) : 6) - 4;
    const ly = y2 + (len > 1 ? 12 * Math.sin(ang) : -8) + 4;
    return (
      <g key={`v${i}`} class={`tt-arrow tt-${v.tone ?? 'chinh'}`} data-vecto>
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke-width={v.net ?? 3} stroke-dasharray={v.dut ? '6 4' : undefined} />
        {len > 0.5 && <polygon points={`${x2},${y2} ${p1[0]},${p1[1]} ${p2[0]},${p2[1]}`} />}
        {v.nhan && (
          <text class="tt-label" x={lx} y={ly} style={{ fill: 'var(--c)' }}>
            {v.nhan}
          </text>
        )}
      </g>
    );
  };

  const hop: [VSo, VSo][] = [];
  const dinh = (a: number, b: number, c: number) => [a * R, b * R, c * R];
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      hop.push([dinh(-1, s, t), dinh(1, s, t)]);
      hop.push([dinh(s, -1, t), dinh(s, 1, t)]);
      hop.push([dinh(s, t, -1), dinh(s, t, 1)]);
    }

  const xoayPhim = (e: KeyboardEvent) => {
    const d = e.shiftKey ? 0.25 : 0.06;
    if (e.key === 'ArrowLeft') onXoay(quay - d, nghieng);
    else if (e.key === 'ArrowRight') onXoay(quay + d, nghieng);
    else if (e.key === 'ArrowUp') onXoay(quay, Math.min(Math.PI / 2, nghieng + d));
    else if (e.key === 'ArrowDown') onXoay(quay, Math.max(-Math.PI / 2, nghieng - d));
    else return;
    e.preventDefault();
  };

  return (
    <svg
      class="tt-plot dstt-3d"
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
        const n = Math.min(Math.PI / 2, Math.max(-Math.PI / 2, s.n + (e.clientY - s.y) * 0.01));
        onXoay(s.q - (e.clientX - s.x) * 0.01, n);
      }}
      onPointerUp={() => (keo.current = null)}
      onPointerCancel={() => (keo.current = null)}
    >
      <rect class="tt-bg" x="0" y="0" width={W} height={W} />
      <g class="dstt-hop">
        {hop.map(([a, b], i) => {
          const [x1, y1] = sx(a);
          const [x2, y2] = sx(b);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />;
        })}
      </g>
      {toCaKhoi && (
        <g class={`tt-${toCaKhoi}`} data-ca-khoi>
          {[
            [dinh(-1, -1, -1), dinh(1, -1, -1), dinh(1, 1, -1), dinh(-1, 1, -1)],
            [dinh(-1, -1, 1), dinh(1, -1, 1), dinh(1, 1, 1), dinh(-1, 1, 1)],
            [dinh(-1, -1, -1), dinh(1, -1, -1), dinh(1, -1, 1), dinh(-1, -1, 1)],
            [dinh(-1, 1, -1), dinh(1, 1, -1), dinh(1, 1, 1), dinh(-1, 1, 1)],
          ].map((mat, i) => (
            <polygon key={i} points={diemChuoi(mat)} style={{ fill: 'var(--c)', fillOpacity: 0.07, stroke: 'none' }} />
          ))}
        </g>
      )}
      {matPhang.map((m, i) => {
        const e = gramSchmidt(m.coSo);
        if (e.length < 2) return null;
        const r = R * 1.15;
        const vong = Array.from({ length: 40 }, (_, t) => {
          const a = (2 * Math.PI * t) / 40;
          return congV(nhanSo(r * Math.cos(a), e[0]!), nhanSo(r * Math.sin(a), e[1]!));
        });
        // vài đường lưới song song trong mặt phẳng giúp cảm nhận độ nghiêng
        const luoi = [-0.5, 0, 0.5].flatMap((s) => {
          const c = Math.sqrt(1 - s * s) * r;
          return [
            [congV(nhanSo(s * r, e[0]!), nhanSo(-c, e[1]!)), congV(nhanSo(s * r, e[0]!), nhanSo(c, e[1]!))],
            [congV(nhanSo(s * r, e[1]!), nhanSo(-c, e[0]!)), congV(nhanSo(s * r, e[1]!), nhanSo(c, e[0]!))],
          ];
        });
        return (
          <g key={`m${i}`} class={`tt-${m.tone ?? 'phu'}`} data-mat-phang>
            <polygon
              points={diemChuoi(vong)}
              style={{ fill: 'var(--c)', fillOpacity: m.doDuc ?? 0.18, stroke: 'var(--c)', strokeOpacity: 0.55 }}
            />
            {luoi.map(([a, b], j) => {
              const [x1, y1] = sx(a!);
              const [x2, y2] = sx(b!);
              return <line key={j} x1={x1} y1={y1} x2={x2} y2={y2} style={{ stroke: 'var(--c)', strokeOpacity: 0.3 }} />;
            })}
          </g>
        );
      })}
      <g class="tt-axes">
        {(['x', 'y', 'z'] as const).map((ten, j) => {
          const e = [0, 0, 0];
          e[j] = R;
          const [x1, y1] = sx(nhanSo(-1, e));
          const [x2, y2] = sx(e);
          return (
            <g key={ten} data-truc={ten}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} />
              <text class="tt-axis-label" x={x2 + 4} y={y2 - 4}>
                {ten}
              </text>
            </g>
          );
        })}
      </g>
      {duongThang.map((d, i) => {
        const n = chuan(d.huong);
        if (n < 1e-12) return null;
        const u = nhanSo((R * 1.5) / n, d.huong);
        const [x1, y1] = sx(nhanSo(-1, u));
        const [x2, y2] = sx(u);
        return (
          <line
            key={`d${i}`}
            class={`tt-${d.tone ?? 'phu'}`}
            data-duong-thang
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            style={{ stroke: 'var(--c)' }}
            stroke-width={d.net ?? 3}
            stroke-dasharray={d.dut ? '7 5' : undefined}
          />
        );
      })}
      {vecto.map(muiTen)}
      {diem.map((d, i) => {
        const [a, b] = sx(d.p);
        return (
          <g key={`p${i}`} class={`tt-point tt-${d.tone ?? 'nhan'}`}>
            <circle cx={a} cy={b} r={4.5} />
            {d.nhan && (
              <text class="tt-label" x={a + 7} y={b - 7}>
                {d.nhan}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
