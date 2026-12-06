/** Hình vẽ 2D nhỏ dùng chung trong các minh hoạ của môn (bên trong <Plot>). */
import { usePlot } from '../core';
import type { Diem2 } from './lib/mat-cong';
import { fmt } from '../../../lib/math/format';

/** Đường gấp khúc theo toạ độ toán. */
export function DuongGapKhuc({ diem, tone = 'nhan', net = 3, dut }: { diem: Diem2[]; tone?: string; net?: number; dut?: boolean }) {
  const s = usePlot();
  return (
    <polyline
      class={`tt-${tone}`}
      style={{ stroke: 'var(--c)' }}
      fill="none"
      stroke-width={net}
      stroke-dasharray={dut ? '6 5' : undefined}
      points={diem.filter((p) => p.every(Number.isFinite)).map(([a, b]) => `${s.px(a).toFixed(1)},${s.py(b).toFixed(1)}`).join(' ')}
    />
  );
}

/** Định dạng số, coi số rất nhỏ là 0 (tránh hiện 1e-11 do sai số làm tròn). */
export const gon = (v: number, digits = 3) => fmt(Math.abs(v) < 1e-9 ? 0 : v, digits);
