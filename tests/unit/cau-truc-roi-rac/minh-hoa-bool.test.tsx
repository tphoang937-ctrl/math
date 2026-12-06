// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/preact';
import HamBoolBang from '../../../src/components/tuong-tac/cau-truc-roi-rac/HamBoolBang';
import MachLogic from '../../../src/components/tuong-tac/cau-truc-roi-rac/MachLogic';
import BiaKarnaugh from '../../../src/components/tuong-tac/cau-truc-roi-rac/BiaKarnaugh';

afterEach(() => cleanup());
const txt = (id: string) => screen.getByTestId(id).textContent ?? '';
const vb = (id: string) => screen.getByTestId(id).getAttribute('data-van-ban') ?? '';

describe('HamBoolBang', () => {
  it('bấm cột f để định nghĩa hàm, đọc ra dạng tuyển và hội chính tắc', () => {
    render(<HamBoolBang />);
    expect(vb('dnf')).toMatch(/= 0$/);
    fireEvent.click(screen.getByRole('button', { name: 'f(0, 1, 1)' }));
    fireEvent.click(screen.getByRole('button', { name: 'f(1, 1, 0)' }));
    expect(vb('dnf')).toContain("x'yz + xyz'");
    expect(txt('minterm')).toContain('m(3, 6)');
    expect(vb('cnf')).toContain('(x + y + z)');
    expect(vb('cnf')).not.toContain("(x + y' + z')");
  });

  it('điền từ biểu thức', () => {
    render(<HamBoolBang />);
    fireEvent.input(screen.getByLabelText(/điền từ biểu thức/i), { target: { value: "x'" } });
    expect(vb('dnf')).toContain("x'y'z' + x'y'z + x'yz' + x'yz");
    fireEvent.input(screen.getByLabelText(/điền từ biểu thức/i), { target: { value: 'x +' } });
    expect(screen.getByRole('alert')).toBeTruthy();
  });
});

describe('MachLogic', () => {
  it('bật tắt đầu vào thì đầu ra đổi theo; đếm cổng', () => {
    render(<MachLogic bieu_thuc="x'y + xy" />);
    expect(txt('so-cong')).toMatch(/4 cổng/);
    expect(txt('dau-ra')).toMatch(/0$/);
    fireEvent.click(screen.getByLabelText(/^y$/));
    expect(txt('dau-ra')).toMatch(/1$/);
    fireEvent.click(screen.getByLabelText(/^x$/));
    expect(txt('dau-ra')).toMatch(/1$/);
  });

  it('bảng giá trị của mạch và đổi biểu thức', () => {
    render(<MachLogic bieu_thuc="x'y + xy" />);
    expect(txt('bang-mach').replace(/\s/g, '')).toContain('0101');
    fireEvent.input(screen.getByLabelText(/biểu thức/i), { target: { value: 'y' } });
    expect(txt('so-cong')).toMatch(/0 cổng/);
    fireEvent.input(screen.getByLabelText(/biểu thức/i), { target: { value: 'x ->' } });
    expect(screen.getByRole('alert')).toBeTruthy();
  });
});

describe('BiaKarnaugh', () => {
  const m = [5, 6, 7, 8, 9, 12, 13];
  it('nêu nguyên tố cốt, cốt yếu và mọi dạng tối tiểu', () => {
    render(<BiaKarnaugh n={4} minterms={m} />);
    expect(vb('phu')).toContain("xz'");
    expect(vb('phu')).toMatch(/hoặc/);
    expect(vb('nguyen-to')).toMatch(/xz'.*cốt yếu/);
  });

  it('bấm ô: 0 → 1 → không quan tâm → 0', () => {
    render(<BiaKarnaugh n={4} minterms={m} />);
    const o5 = screen.getByRole('button', { name: /^Ô m5\b/ });
    fireEvent.click(o5);
    expect(o5.textContent).toBe('–');
    expect(vb('phu')).not.toMatch(/hoặc/);
    fireEvent.click(o5);
    expect(o5.textContent).toBe('0');
  });

  it('chọn một nguyên tố cốt thì tô các ô nó phủ', () => {
    const { container } = render(<BiaKarnaugh n={4} minterms={m} />);
    fireEvent.click(screen.getByRole('button', { name: "Nhóm xz'" }));
    expect(container.querySelectorAll('.trong-nhom').length).toBe(4);
  });

  it('hàm vòng: không có nguyên tố cốt yếu', () => {
    render(<BiaKarnaugh n={3} minterms={[0, 1, 2, 5, 6, 7]} />);
    expect(vb('nguyen-to')).toMatch(/không có nguyên tố cốt yếu/i);
  });
});
