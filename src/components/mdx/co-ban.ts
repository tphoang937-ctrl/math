/**
 * Thành phần dùng được trong mọi file MDX mà KHÔNG cần import.
 * (Truyền qua <Content components={...} /> ở trang bài học và trang đề thi.)
 * Thêm thành phần mới: tạo file .astro rồi đăng ký ở đây và ghi vào docs/thanh-phan-tuong-tac.md.
 */
import BaiTap from '../bai-hoc/BaiTap.astro';
import LoiGiai from '../bai-hoc/LoiGiai.astro';
import DapSo from '../bai-hoc/DapSo.astro';
import TracNghiem from '../bai-hoc/TracNghiem.astro';
import DinhNghia from '../bai-hoc/DinhNghia.astro';
import DinhLy from '../bai-hoc/DinhLy.astro';
import TinhChat from '../bai-hoc/TinhChat.astro';
import HeQua from '../bai-hoc/HeQua.astro';
import ViDu from '../bai-hoc/ViDu.astro';
import LuuY from '../bai-hoc/LuuY.astro';
import SaiLam from '../bai-hoc/SaiLam.astro';
import CongThuc from '../bai-hoc/CongThuc.astro';
import CacBuoc from '../bai-hoc/CacBuoc.astro';
import Buoc from '../bai-hoc/Buoc.astro';
import LienKetBai from '../bai-hoc/LienKetBai.astro';
import GioiHanHamSo from './GioiHanHamSo.astro';
import EpsilonDelta from './EpsilonDelta.astro';
import GioiHanDaySo from './GioiHanDaySo.astro';
import CatTuyenTiepTuyen from './CatTuyenTiepTuyen.astro';
import TongRiemann from './TongRiemann.astro';
import BienDoiTuyenTinh from './BienDoiTuyenTinh.astro';
import PhanPhoiNhiThuc from './PhanPhoiNhiThuc.astro';
import DoThiHam from './DoThiHam.astro';

export const coBan = {
  BaiTap,
  LoiGiai,
  DapSo,
  TracNghiem,
  DinhNghia,
  DinhLy,
  TinhChat,
  HeQua,
  ViDu,
  LuuY,
  SaiLam,
  CongThuc,
  CacBuoc,
  Buoc,
  LienKetBai,
  GioiHanHamSo,
  EpsilonDelta,
  GioiHanDaySo,
  CatTuyenTiepTuyen,
  TongRiemann,
  BienDoiTuyenTinh,
  PhanPhoiNhiThuc,
  DoThiHam,
};
