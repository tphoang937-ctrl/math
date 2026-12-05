import { Plot, Segment, Line, Point, Label } from '../../../../tuong-tac/core';
import { toNumber, type PhanSo } from '../../lib/phan-so';

const TONES = ['chinh', 'phu', 'tot', 'nhan', 'xau'] as const;

/**
 * Hệ 2 ẩn: mỗi hàng (a, b | c) là đường thẳng ax + by = c.
 * Hàng 0x + 0y = c không vẽ được (ghi chú bên dưới).
 */
export function DuongThangHe({ maTran, nghiem }: { maTran: PhanSo[][]; nghiem?: [number, number] | null }) {
  const cx = nghiem && Math.abs(nghiem[0]) < 50 ? nghiem[0] : 0;
  const cy = nghiem && Math.abs(nghiem[1]) < 50 ? nghiem[1] : 0;
  const R = Math.max(5, Math.abs(cx) + 2, Math.abs(cy) + 2);
  const x: [number, number] = [cx - R, cx + R];
  const y: [number, number] = [cy - R * 0.7, cy + R * 0.7];
  return (
    <Plot x={x} y={y} width={560} height={392} label="Mỗi phương trình của hệ là một đường thẳng trong mặt phẳng">
      {maTran.map((h, i) => {
        const [a, b, c] = h.map(toNumber) as [number, number, number];
        const tone = TONES[i % TONES.length];
        if (Math.abs(b) > 1e-12) {
          const x0 = x[0] + 0.3;
          return (
            <g key={i}>
              <Line x0={0} y0={c / b} m={-a / b} tone={tone} />
              <Label x={x0} y={(c - a * x0) / b + 0.3} text={`(${i + 1})`} tone={tone} />
            </g>
          );
        }
        if (Math.abs(a) > 1e-12) {
          return (
            <g key={i}>
              <Segment from={[c / a, y[0]]} to={[c / a, y[1]]} tone={tone} width={2} />
              <Label x={c / a + 0.2} y={y[1] - 0.6} text={`(${i + 1})`} tone={tone} />
            </g>
          );
        }
        return null;
      })}
      {nghiem && <Point x={nghiem[0]} y={nghiem[1]} r={6} tone="xau" label="nghiệm" />}
    </Plot>
  );
}
