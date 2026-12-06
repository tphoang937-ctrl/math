/**
 * Khung SVG vẽ một đồ thị (dùng chung cho các minh hoạ chương Lý thuyết đồ thị).
 * Không giữ trạng thái đồ thị: nhận đồ thị, vị trí đỉnh và các hàm đặt lớp CSS; báo lại thao tác bấm / kéo.
 */
import { useId, useRef } from 'preact/hooks';
import type { DoThi } from './lib/do-thi';
import { hinhCanh, type Diem } from './lib/ve-do-thi';

export interface KhungDoThiProps {
  g: DoThi;
  pos: Diem[];
  W?: number;
  H?: number;
  /** bán kính đỉnh */
  r?: number;
  lopDinh?: (i: number) => string;
  lopCanh?: (i: number) => string;
  /** chữ nhỏ cạnh đỉnh (bậc, khoảng cách…) */
  phuDe?: (i: number) => string | undefined;
  hienTrongSo?: boolean;
  /** đỉnh đang được chọn (aria-pressed) */
  dangChon?: number | null;
  onBamDinh?: (i: number) => void;
  onBamCanh?: (i: number) => void;
  onBamNen?: (p: Diem) => void;
  onKeoDinh?: (i: number, p: Diem) => void;
  moTa?: string;
  /** hình tĩnh: không có nút bấm, svg có vai trò img */
  tinh?: boolean;
  /** ghi nhãn e1, e2… cạnh mỗi cạnh (thay cho trọng số) */
  nhanCanh?: boolean;
}

export const tenCanh = (g: DoThi, i: number) => {
  const c = g.canh[i]!;
  return `${g.nhan[c.u]}${g.coHuong ? '→' : '–'}${g.nhan[c.v]}`;
};

export default function KhungDoThi({
  g,
  pos,
  W = 360,
  H = 260,
  r = 14,
  lopDinh,
  lopCanh,
  phuDe,
  hienTrongSo,
  dangChon,
  onBamDinh,
  onBamCanh,
  onBamNen,
  onKeoDinh,
  moTa,
  tinh,
  nhanCanh,
}: KhungDoThiProps) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const svg = useRef<SVGSVGElement>(null);
  const keo = useRef<{ i: number; x: number; y: number; daDi: boolean } | null>(null);
  const vuaKeo = useRef(false);
  const hinh = hinhCanh(g, pos, r);

  const toaDo = (e: { clientX: number; clientY: number }): Diem => {
    const el = svg.current;
    const b = el?.getBoundingClientRect();
    if (!b || !b.width) return [e.clientX, e.clientY];
    return [((e.clientX - b.left) / b.width) * W, ((e.clientY - b.top) / b.height) * H];
  };
  const kep = ([x, y]: Diem): Diem => [Math.min(W - r - 2, Math.max(r + 2, x)), Math.min(H - r - 2, Math.max(r + 2, y))];

  // đếm số cạnh song song để đặt tên phân biệt (Cạnh A–B, Cạnh A–B (2)…)
  const daGap = new Map<string, number>();
  const tenAria = g.canh.map((_, i) => {
    const t = tenCanh(g, i);
    const k = (daGap.get(t) ?? 0) + 1;
    daGap.set(t, k);
    return k === 1 ? t : `${t} (${k})`;
  });

  return (
    <svg
      ref={svg}
      class="ctrr-svg ctrr-do-thi"
      viewBox={`0 0 ${W} ${H}`}
      role={tinh ? 'img' : 'group'}
      aria-label={moTa ?? 'Hình vẽ đồ thị'}
      style={{ maxWidth: `${Math.round(W * 1.35)}px`, margin: '0 auto' }}
      onPointerMove={(e) => {
        const k = keo.current;
        if (!k || !onKeoDinh) return;
        const p = toaDo(e);
        if (!k.daDi && Math.hypot(p[0] - k.x, p[1] - k.y) < 4) return;
        k.daDi = true;
        onKeoDinh(k.i, kep(p));
      }}
      onPointerUp={() => {
        vuaKeo.current = !!keo.current?.daDi;
        keo.current = null;
      }}
      onPointerLeave={() => (keo.current = null)}
    >
      <defs>
        <marker id={`mui-${id}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" class="mui" />
        </marker>
      </defs>
      <rect
        data-nen
        x="0"
        y="0"
        width={W}
        height={H}
        class={`nen ${onBamNen ? 'bam-duoc' : ''}`}
        onClick={(e) => onBamNen?.(kep(toaDo(e)))}
      />
      {hinh.map((h, i) => {
        const lop = lopCanh?.(i) ?? '';
        const nhan = hienTrongSo ? (
          <text x={h.nhan[0]} y={h.nhan[1] + 4} text-anchor="middle" class="trong-so">
            {g.canh[i]!.w}
          </text>
        ) : nhanCanh ? (
          <text x={h.nhan[0]} y={h.nhan[1] + 4} text-anchor="middle" class="nhan-canh">
            e{i + 1}
          </text>
        ) : null;
        const duong = <path d={h.d} class="duong" marker-end={g.coHuong ? `url(#mui-${id})` : undefined} />;
        if (!onBamCanh)
          return (
            <g key={i} class={`canh ${lop}`} data-canh={i}>
              {duong}
              {nhan}
            </g>
          );
        return (
          <g
            key={i}
            class={`canh bam-duoc ${lop}`}
            data-canh={i}
            role="button"
            tabIndex={0}
            aria-label={`Cạnh ${tenAria[i]}`}
            onClick={() => onBamCanh(i)}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onBamCanh(i))}
          >
            <path d={h.d} class="vung-bam" />
            {duong}
            {nhan}
          </g>
        );
      })}
      {pos.map(([x, y], i) => {
        const pd = phuDe?.(i);
        if (tinh)
          return (
            <g key={i} class={`dinh ${lopDinh?.(i) ?? ''}`} data-dinh={i}>
              <circle cx={x} cy={y} r={r} />
              <text x={x} y={y + 5} text-anchor="middle">
                {g.nhan[i]}
              </text>
            </g>
          );
        return (
          <g
            key={i}
            class={`dinh ${onBamDinh ? 'bam-duoc' : ''} ${dangChon === i ? 'chon' : ''} ${lopDinh?.(i) ?? ''}`}
            data-dinh={i}
            role="button"
            tabIndex={0}
            aria-label={`Đỉnh ${g.nhan[i]}`}
            aria-pressed={dangChon === undefined ? undefined : dangChon === i}
            onPointerDown={(e) => {
              if (!onKeoDinh) return;
              const p = toaDo(e);
              keo.current = { i, x: p[0], y: p[1], daDi: false };
              (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
            }}
            onClick={() => {
              if (vuaKeo.current) {
                vuaKeo.current = false;
                return;
              }
              onBamDinh?.(i);
            }}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onBamDinh?.(i))}
          >
            <circle cx={x} cy={y} r={r} />
            <text x={x} y={y + 5} text-anchor="middle">
              {g.nhan[i]}
            </text>
            {pd !== undefined && (
              <text x={x + r + 3} y={y - r + 2} class="phu-de">
                {pd}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
