// @vitest-environment jsdom
/** Minh hoạ chương 2 môn Toán thống kê. */
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, screen, cleanup } from '@testing-library/preact';
import KhoangTinCay from '../../../src/components/tuong-tac/thong-ke/KhoangTinCay';
import ChechKhongChech from '../../../src/components/tuong-tac/thong-ke/ChechKhongChech';
import HamHopLy from '../../../src/components/tuong-tac/thong-ke/HamHopLy';
import { moPhongKhoang, moPhongPhuongSai } from '../../../src/components/tuong-tac/thong-ke/lib/uoc-luong';
import { fmt } from '../../../src/lib/math/format';

afterEach(() => cleanup());
const readout = (c: Element) => c.querySelector('.tt-readout')!.textContent ?? '';

describe('KhoangTinCay', () => {
  it('chế độ công thức: thay số như bảng Descriptives, đổi độ tin cậy thì khoảng rộng ra', () => {
    const { container } = render(<KhoangTinCay xbar={44.2} s={22.749} n={100} do_tin_cay={0.95} />);
    expect(readout(container)).toContain('(39,686; 48,714)');
    fireEvent.input(screen.getByRole('slider', { name: /^Độ tin cậy/ }), { target: { value: '0.99' } });
    expect(readout(container)).toContain('(38,225; 50,175)');
  });
  it('chế độ mô phỏng: đếm số khoảng chứa μ', () => {
    const { container } = render(<KhoangTinCay che_do="mo-phong" mu={50} sigma={10} n={20} do_tin_cay={0.95} hat_giong={3} />);
    const k = moPhongKhoang({ mu: 50, sigma: 10, n: 20, soKhoang: 100, doTinCay: 0.95, seed: 3 }).filter((x) => x.trung).length;
    expect(readout(container)).toContain(`${k}/100 khoảng chứa μ`);
    fireEvent.click(screen.getByText('Mô phỏng 100 mẫu khác'));
    const k2 = moPhongKhoang({ mu: 50, sigma: 10, n: 20, soKhoang: 100, doTinCay: 0.95, seed: 4 }).filter((x) => x.trung).length;
    expect(readout(container)).toContain(`${k2}/100 khoảng chứa μ`);
  });
});

describe('ChechKhongChech', () => {
  it('in trung bình của hai cách chia so với σ²', () => {
    const { container } = render(<ChechKhongChech n={4} sigma={2} hat_giong={5} />);
    const r = moPhongPhuongSai({ sigma: 2, n: 4, soLan: 3000, seed: 5 });
    expect(readout(container)).toContain(`chia n: ${fmt(r.chiaN, 3)}`);
    expect(readout(container)).toContain(`chia n − 1: ${fmt(r.chiaN1, 3)}`);
    expect(readout(container)).toContain('σ² = 4');
  });
});

describe('HamHopLy', () => {
  it('Bernoulli: ước lượng hợp lý cực đại là tỉ lệ mẫu', () => {
    const { container } = render(<HamHopLy mo_hinh="bernoulli" du_lieu={[1, 0, 1, 1, 0, 1, 1, 0, 1, 1]} theta={0.4} />);
    expect(readout(container)).toContain('ước lượng hợp lý cực đại = 0,7');
    expect(readout(container)).toContain('ln L(0,4) = ');
  });
});
