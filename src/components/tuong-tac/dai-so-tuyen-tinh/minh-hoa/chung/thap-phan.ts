import { docPhanSo, ps, type PhanSo } from '../../lib/phan-so';

/** Số thập phân (đã làm tròn 2 chữ số) thành phân số chính xác, để giải hệ không sai số. */
export const tuThapPhan = (x: number): PhanSo => docPhanSo(String(Math.round(x * 100) / 100 + 0)) ?? ps(0);
