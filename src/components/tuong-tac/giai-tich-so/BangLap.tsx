import type { ComponentChildren } from 'preact';

/** Bảng lặp dùng chung cho các minh hoạ thuật toán (mỗi hàng một bước, có data-hang để test). */
export function BangLap({ cot, hang, chuThich }: { cot: string[]; hang: ComponentChildren[][]; chuThich?: string }) {
  return (
    <div style={{ overflowX: 'auto', maxHeight: '22rem', overflowY: 'auto' }}>
      <table class="tt-table" style={{ fontVariantNumeric: 'tabular-nums', fontSize: '0.92em' }}>
        {chuThich && <caption style={{ textAlign: 'left', paddingBottom: '4px' }}>{chuThich}</caption>}
        <thead>
          <tr>
            {cot.map((c) => (
              <th key={c} scope="col">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {hang.map((h, i) => (
            <tr key={i} data-hang={i}>
              {h.map((o, j) => (
                <td key={j}>{o}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Ba nút điều khiển chạy thuật toán từng bước. */
export function NutBuoc({ k, setK, max }: { k: number; setK: (v: number) => void; max: number }) {
  return (
    <div class="tt-buttons" role="group" aria-label="Chạy từng bước">
      <button type="button" onClick={() => setK(Math.max(0, k - 1))} disabled={k <= 0}>
        ◀ Bước trước
      </button>
      <button type="button" onClick={() => setK(Math.min(max, k + 1))} disabled={k >= max}>
        Bước tiếp ▶
      </button>
      <button type="button" onClick={() => setK(0)}>
        ↺ Làm lại
      </button>
    </div>
  );
}
