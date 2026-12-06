/** Hình tĩnh của một đồ thị (cho ví dụ, bài tập, câu Thực chiến): không tương tác, render sẵn phía máy chủ. */
import { useMemo } from 'preact/hooks';
import KhungDoThi from './KhungDoThi';
import { taoDoThi, type CanhNhap } from './lib/do-thi';
import { viTriVong, type Diem } from './lib/ve-do-thi';

export interface HinhDoThiProps {
  dinh: string[];
  canh: CanhNhap[];
  /** toạ độ đỉnh trong khung W×H (mặc định 360×260); bỏ trống thì xếp trên đường tròn */
  vi_tri?: Diem[];
  co_huong?: boolean;
  /** ghi trọng số trên cạnh */
  trong_so?: boolean;
  /** ghi nhãn e1, e2… trên cạnh */
  nhan_canh?: boolean;
  W?: number;
  H?: number;
  /** mô tả bằng lời cho trình đọc màn hình */
  mo_ta?: string;
}

export default function HinhDoThi({ dinh, canh, vi_tri, co_huong = false, trong_so, nhan_canh, W = 360, H = 260, mo_ta }: HinhDoThiProps) {
  const g = useMemo(() => taoDoThi(dinh, canh, co_huong), [dinh, canh, co_huong]);
  const pos = vi_tri ?? viTriVong(dinh.length, W, H, Math.min(W, H) / 2 - 30);
  const moTa =
    mo_ta ?? `Đồ thị ${co_huong ? 'có hướng' : 'vô hướng'} với các đỉnh ${dinh.join(', ')} và ${co_huong ? 'các cung' : 'các cạnh'} ${g.canh.map((c) => `${dinh[c.u]}${co_huong ? '→' : '–'}${dinh[c.v]}${trong_so ? ` (${c.w})` : ''}`).join(', ')}`;
  return (
    <figure class="ctrr-hinh-do-thi">
      <KhungDoThi g={g} pos={pos} W={W} H={H} hienTrongSo={trong_so} nhanCanh={nhan_canh} moTa={moTa} tinh />
    </figure>
  );
}
