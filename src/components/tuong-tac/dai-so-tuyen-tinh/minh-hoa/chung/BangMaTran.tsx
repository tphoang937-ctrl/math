import { toText, type PhanSo } from '../../lib/phan-so';

export interface BangMaTranProps {
  maTran: PhanSo[][];
  /** vẽ vạch dọc trước cột này (ma trận bổ sung) */
  vach?: number;
  /** lớp đánh dấu cho từng ô: trả về tên (ví dụ "hang", "cot", "truc") hoặc undefined */
  danhDau?: (i: number, j: number) => string | undefined;
  /** hàng vừa thay đổi */
  hangDoi?: number[];
  nhan?: string;
}

/** Ma trận dạng bảng HTML, phân số hiện dạng a/b; mỗi ô có data-o để test và CSS. */
export function BangMaTran({ maTran, vach, danhDau, hangDoi = [], nhan }: BangMaTranProps) {
  return (
    <table class="dstt-mt" aria-label={nhan ?? 'Ma trận'}>
      <tbody>
        {maTran.map((h, i) => (
          <tr key={i} class={hangDoi.includes(i) ? 'dstt-hang-doi' : undefined}>
            {h.map((x, j) => (
              <td key={j} data-o={`${i},${j}`} data-to={danhDau?.(i, j)} class={vach === j ? 'dstt-vach' : undefined}>
                {toText(x)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
