// @vitest-environment jsdom
/**
 * Gõ dở biểu thức: hình/bảng của biểu thức hợp lệ gần nhất vẫn trong DOM, mang trạng thái chờ
 * (KhungCho[data-dang-cho]), vùng kết quả báo dịu kèm lý do; hợp lệ lại thì cập nhật và bỏ trạng thái chờ.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/preact';

import BangChanTriCtrr from '../../src/components/tuong-tac/cau-truc-roi-rac/BangChanTri';
import KiemTraSuyLuan from '../../src/components/tuong-tac/cau-truc-roi-rac/KiemTraSuyLuan';
import VennTuongTac from '../../src/components/tuong-tac/cau-truc-roi-rac/VennTuongTac';
import BangChanTriCst from '../../src/components/tuong-tac/co-so-toan/BangChanTri';
import MienDung from '../../src/components/tuong-tac/co-so-toan/MienDung';
import PhanHoach from '../../src/components/tuong-tac/co-so-toan/PhanHoach';
import MaTranQuanHe from '../../src/components/tuong-tac/co-so-toan/MaTranQuanHe';
import BieuDoHasse from '../../src/components/tuong-tac/co-so-toan/BieuDoHasse';
import TrucSoKhoang from '../../src/components/tuong-tac/co-so-toan/TrucSoKhoang';
import SoThucHuuTi from '../../src/components/tuong-tac/co-so-toan/SoThucHuuTi';
import HasseThuTu from '../../src/components/tuong-tac/cau-truc-roi-rac/HasseThuTu';
import ChuSoChac from '../../src/components/tuong-tac/giai-tich-so/ChuSoChac';

afterEach(() => cleanup());

const go = (nhan: string | RegExp, gt: string) => fireEvent.input(screen.getAllByLabelText(nhan)[0]!, { target: { value: gt } });
const khungCho = (c: Element) => [...c.querySelectorAll('.tt-khung-cho[data-dang-cho]')];
const loiDiu = (c: Element) => c.querySelector('.tt-loi-diu')?.textContent ?? '';

/** chung cho mọi ô: phần tử hình trước khi gõ dở vẫn là phần tử đó sau khi gõ dở, nằm trong khung chờ */
function kiemGiuHinh(c: Element, chon: string, goDo: () => void, lyDo: RegExp) {
  const truoc = c.querySelector(chon);
  expect(truoc, `thiếu hình ${chon}`).not.toBeNull();
  expect(khungCho(c)).toHaveLength(0);
  goDo();
  const sau = c.querySelector(chon);
  expect(sau, 'hình biến mất khi gõ dở').not.toBeNull();
  expect(sau!.closest('.tt-khung-cho')!.hasAttribute('data-dang-cho')).toBe(true);
  expect(loiDiu(c)).toMatch(/Đang chờ biểu thức hợp lệ/);
  expect(loiDiu(c)).toMatch(lyDo);
  expect(c.querySelector('[role="alert"]')).toBeNull();
}

describe('VennTuongTac', () => {
  it("(A ∪ B)' gõ thêm n: hình giữ nguyên các vùng tô, có trạng thái chờ; hợp lệ lại thì cập nhật", () => {
    const { container } = render(<VennTuongTac bieu_thuc="(A ∪ B)'" so_tap={2} />);
    const to = () => [...container.querySelectorAll('[data-mien].to')].map((g) => g.getAttribute('data-mien'));
    expect(to()).toEqual(['0']);
    kiemGiuHinh(container, 'svg.ctrr-venn', () => go('Biểu thức', "(A ∪ B)'n"), /kết thúc giữa chừng/);
    expect(to()).toEqual(['0']);
    expect(loiDiu(container)).toMatch(/gần nhất/);
    go('Biểu thức', "(A ∪ B)'n A");
    expect(khungCho(container)).toHaveLength(0);
    expect(to()).toEqual([]);
    expect(screen.getByTestId('ket-luan-venn').textContent).toMatch(/rỗng/);
  });
  it('ô trống từ đầu: vẫn có biểu đồ rỗng cùng kích thước', () => {
    const { container } = render(<VennTuongTac bieu_thuc="" />);
    expect(container.querySelector('svg.ctrr-venn')).not.toBeNull();
    expect(khungCho(container)).toHaveLength(1);
  });
  it('chế độ so sánh: chỉ bên gõ dở mang trạng thái chờ', () => {
    const { container } = render(<VennTuongTac bieu_thuc="A" so_sanh="B" />);
    go('Biểu thức thứ hai', 'B ∪');
    expect(container.querySelectorAll('svg.ctrr-venn')).toHaveLength(2);
    expect(khungCho(container)).toHaveLength(1);
  });
});

describe('Bảng chân trị và suy luận', () => {
  it('CTRR BangChanTri: bảng cũ giữ lại khi gõ dở', () => {
    const { container } = render(<BangChanTriCtrr bieu_thuc="p → q" />);
    kiemGiuHinh(container, 'table.ctrr-bang', () => go('Biểu thức', '(p ∧ q'), /ngoặc/);
    expect(container.querySelectorAll('tbody tr')).toHaveLength(4);
    go('Biểu thức', '(p ∧ q) ∨ r');
    expect(khungCho(container)).toHaveLength(0);
    expect(container.querySelectorAll('tbody tr')).toHaveLength(8);
  });
  it('CTRR BangChanTri so sánh: gõ dở ô thứ hai vẫn giữ bảng', () => {
    const { container } = render(<BangChanTriCtrr bieu_thuc="p → q" so_sanh="¬p ∨ q" />);
    kiemGiuHinh(container, 'table.ctrr-bang', () => go('Biểu thức thứ hai', '¬p ∨'), /thiếu toán hạng/);
  });
  it('KiemTraSuyLuan: bảng cũ giữ lại khi gõ dở kết luận', () => {
    const { container } = render(<KiemTraSuyLuan />);
    kiemGiuHinh(container, 'table.ctrr-bang', () => go('Kết luận', 'q →'), /thiếu toán hạng/);
  });
  it('CST BangChanTri: bảng cũ giữ lại; chưa từng hợp lệ thì có khung giữ chỗ', () => {
    const { container } = render(<BangChanTriCst cong_thuc="p → q" />);
    kiemGiuHinh(container, 'table.cst-bang', () => go('Công thức', 'p ∧'), /thiếu một mệnh đề/);
    cleanup();
    const r = render(<BangChanTriCst cong_thuc="" />);
    expect(r.container.querySelector('.tt-khung-cho[data-dang-cho] .tt-giu-cho')).not.toBeNull();
  });
  it('CST BangChanTri so sánh: giữ bảng', () => {
    const { container } = render(<BangChanTriCst cong_thuc="p → q" so_sanh="¬p ∨ q" />);
    kiemGiuHinh(container, 'table.cst-bang', () => go('Công thức B', '¬p ∨'), /thiếu một mệnh đề/);
  });
});

describe('Cơ sở toán: điều kiện tự nhập', () => {
  it('MienDung: miền đúng cũ giữ lại khi gõ dở P(x)', () => {
    const { container } = render(<MienDung menh_de="tu-nhap" bieu_thuc="x > 0" tu={-3} den={3} />);
    kiemGiuHinh(container, '.cst-diem', () => go('P(x) =', 'x >'), /Không đọc được/);
    expect(container.querySelectorAll('.cst-diem.cst-dung')).toHaveLength(3);
  });
  it('PhanHoach: các lớp cũ giữ lại khi gõ dở quy tắc', () => {
    const { container } = render(<PhanHoach quy_tac="tu-nhap" tu={0} den={5} bieu_thuc="mod(a - b, 2) == 0" />);
    kiemGiuHinh(container, '.cst-phan-hoach', () => go('a R b khi', 'mod(a - b, 2) =='), /Không đọc được/);
    expect(container.querySelectorAll('.cst-lop')).toHaveLength(2);
  });
  it('MaTranQuanHe: ma trận cũ giữ lại khi gõ dở; đổi n lúc đang chờ không vỡ', () => {
    const { container } = render(<MaTranQuanHe quy_tac="tu-nhap" bieu_thuc="a <= b" n={3} />);
    kiemGiuHinh(container, 'table.cst-ma-tran-qh', () => go('a R b khi', 'a <='), /Không đọc được/);
    fireEvent.input(screen.getByLabelText('Số phần tử n'), { target: { value: '4' } });
    expect(container.querySelectorAll('table.cst-ma-tran-qh tbody tr')).toHaveLength(4);
  });
  it('HasseThuTu: biểu đồ cũ giữ lại khi gõ dở tập A', () => {
    const { container } = render(<HasseThuTu thu_tu="chia-het" phan_tu="4, 6, 8, 12" />);
    kiemGiuHinh(container, 'svg.ctrr-hasse', () => go(/Tập A/, '4, 6, 8, 12, x'), /số nguyên dương/);
    expect(container.querySelectorAll('[data-nut]')).toHaveLength(4);
  });
  it('BieuDoHasse: biểu đồ cũ giữ lại khi gõ dở danh sách', () => {
    const { container } = render(<BieuDoHasse tap="tu-nhap" ds={[2, 3, 6]} />);
    kiemGiuHinh(container, 'svg.cst-hasse', () => go('X =', '2, 3, 6, x'), /số nguyên dương/);
  });
});

describe('Số và khoảng', () => {
  it('TrucSoKhoang: trục số cũ giữ lại khi gõ dở tập A', () => {
    const { container } = render(<TrucSoKhoang a="[0; 2]" b="[1; 3]" />);
    kiemGiuHinh(container, 'svg.cst-truc-so', () => go('Tập A', '[0; '), /Tập A/);
    expect(container.querySelector('[data-hang="A"]')!.getAttribute('data-tap')).toBe('[0, 2]');
    go('Tập A', '[0; 5]');
    expect(khungCho(container)).toHaveLength(0);
  });
  it('SoThucHuuTi: dãy cũ giữ lại khi gõ dở r', () => {
    const { container } = render(<SoThucHuuTi r="3/2" />);
    kiemGiuHinh(container, 'ol.cst-day-buoc', () => go('Số hữu tỉ dương r', '3/'), /Không đọc được/);
  });
  it('ChuSoChac: hình và các chữ số cũ giữ lại khi gõ dở a', () => {
    const { container } = render(<ChuSoChac a="3.1416" delta={0.0005} />);
    kiemGiuHinh(container, 'svg', () => go('Số gần đúng a', '3,14x'), /số thập phân/);
    expect(container.querySelectorAll('[data-chu-so]')).toHaveLength(5);
  });
});
