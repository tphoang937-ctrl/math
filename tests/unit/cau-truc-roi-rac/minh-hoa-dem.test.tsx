// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/preact';
import CayLuaChon from '../../../src/components/tuong-tac/cau-truc-roi-rac/CayLuaChon';
import LuoiDuongDi from '../../../src/components/tuong-tac/cau-truc-roi-rac/LuoiDuongDi';
import SaoVach from '../../../src/components/tuong-tac/cau-truc-roi-rac/SaoVach';
import ChuongBoCau from '../../../src/components/tuong-tac/cau-truc-roi-rac/ChuongBoCau';
import BuTruBaTap from '../../../src/components/tuong-tac/cau-truc-roi-rac/BuTruBaTap';

afterEach(() => cleanup());
const txt = (id: string) => screen.getByTestId(id).textContent ?? '';

describe('CayLuaChon', () => {
  it('số lá bằng tích số nhánh; đổi số nhánh thì cây đổi', () => {
    const { container } = render(<CayLuaChon cac_buoc={[3, 2]} />);
    expect(txt('so-la')).toMatch(/3 × 2 = 6/);
    expect(container.querySelectorAll('[data-la]').length).toBe(6);
    fireEvent.input(screen.getByRole('slider', { name: /số cách ở bước 2/i }), { target: { value: '4' } });
    expect(txt('so-la')).toMatch(/3 × 4 = 12/);
    expect(container.querySelectorAll('[data-la]').length).toBe(12);
  });

  it('bấm một lá thì hiện bộ lựa chọn tương ứng', () => {
    render(<CayLuaChon cac_buoc={[2, 3]} />);
    fireEvent.click(screen.getAllByRole('button', { name: /^Lá/ })[4]!);
    expect(txt('bo-chon')).toMatch(/\(2, 2\)/);
  });

  it('chế độ không lặp: n(n−1)…, gộp theo tập thì chia k!', () => {
    render(<CayLuaChon khong_lap={4} so_buoc={2} />);
    expect(txt('so-la')).toMatch(/4 × 3 = 12/);
    fireEvent.click(screen.getByLabelText(/gộp các bộ cùng tập/i));
    expect(txt('gop')).toMatch(/12 : 2! = 6/);
  });
});

describe('LuoiDuongDi', () => {
  it('số ở mỗi nút là số đường đi (Pascal), tổng là C(m+n, n)', () => {
    const { container } = render(<LuoiDuongDi rong={3} cao={2} />);
    expect(container.querySelector('[data-o="3,2"]')!.textContent).toMatch(/10/);
    expect(txt('so-duong')).toMatch(/10/);
  });

  it('bắt buộc đi qua một điểm: quy tắc nhân', () => {
    const { container } = render(<LuoiDuongDi rong={3} cao={2} />);
    fireEvent.click(container.querySelector('[data-o="1,1"]')!);
    expect(txt('so-duong')).toMatch(/2 × 3 = 6/);
  });

  it('cấm một điểm: số đường giảm đúng bằng số đường qua điểm đó', () => {
    const { container } = render(<LuoiDuongDi rong={3} cao={2} />);
    fireEvent.click(screen.getByLabelText(/cấm điểm/i));
    fireEvent.click(container.querySelector('[data-o="1,1"]')!);
    expect(txt('so-duong')).toMatch(/\b4\b/);
  });

  it('một đường đi ứng với một xâu gồm m bước sang phải và n bước lên', () => {
    render(<LuoiDuongDi rong={3} cao={2} />);
    fireEvent.click(screen.getByRole('button', { name: /đường ngẫu nhiên/i }));
    const x = txt('xau');
    expect((x.match(/→/g) ?? []).length).toBe(3);
    expect((x.match(/↑/g) ?? []).length).toBe(2);
  });
});

describe('SaoVach', () => {
  it('đếm C(n+k−1, k−1) và đọc nghiệm từ dãy sao vạch', () => {
    render(<SaoVach n={5} k={3} />);
    expect(txt('tong-so')).toMatch(/21/);
    expect(txt('nghiem')).toMatch(/\(5, 0, 0\)/);
  });

  it('bấm vào một sao thì vạch gần nhất chuyển tới đó', () => {
    render(<SaoVach n={5} k={3} />);
    fireEvent.click(screen.getAllByRole('button', { name: /^Vị trí/ })[2]!);
    expect(txt('nghiem')).toMatch(/\(2, 3, 0\)/);
  });

  it('cận dưới chung: phát trước rồi đếm phần còn lại', () => {
    render(<SaoVach n={5} k={3} />);
    fireEvent.click(screen.getByLabelText(/mỗi biến ≥ 1/i));
    expect(txt('tong-so')).toMatch(/\b6\b/);
    const m = txt('nghiem').match(/\((\d+), (\d+), (\d+)\)/)!;
    expect(m.slice(1).map(Number).every((v) => v >= 1)).toBe(true);
  });
});

describe('ChuongBoCau', () => {
  it('nêu số đảm bảo ⌈N/k⌉ và cách xếp đều nhất đạt đúng số đó', () => {
    render(<ChuongBoCau N={7} k={3} />);
    expect(txt('dam-bao')).toMatch(/⌈7\/3⌉ = 3/);
    fireEvent.click(screen.getByRole('button', { name: /xếp đều nhất/i }));
    expect(txt('nhieu-nhat')).toMatch(/\b3\b/);
  });

  it('tự thả từng con; thả đủ thì luôn có hộp đạt ⌈N/k⌉', () => {
    render(<ChuongBoCau N={4} k={3} />);
    for (let i = 0; i < 4; i++) fireEvent.click(screen.getByRole('button', { name: /^Thả vào hộp 1/ }));
    expect(txt('nhieu-nhat')).toMatch(/\b4\b/);
    expect(screen.getByRole('button', { name: /^Thả vào hộp 2/ }).hasAttribute('disabled')).toBe(true);
  });
});

describe('BuTruBaTap', () => {
  // Pascal / Fortran / C: chỉ A, chỉ B, chỉ C, chỉ AB, chỉ AC, chỉ BC, ABC
  const mien = [899, 80, 12, 687, 101, 43, 189];
  it('sau đủ ba bước mọi miền được đếm đúng một lần, tổng là lực lượng của hợp', () => {
    const { container } = render(<BuTruBaTap mien={mien} />);
    fireEvent.input(screen.getByRole('slider', { name: /bước/i }), { target: { value: '3' } });
    expect(txt('tong-tam')).toMatch(/2011/);
    expect(container.querySelector('[data-mien="abc"] .boi')!.textContent).toBe('1');
  });
  it('bước 1 đếm miền ba tập ba lần, bước 2 thành 0 lần', () => {
    const { container } = render(<BuTruBaTap mien={mien} />);
    fireEvent.input(screen.getByRole('slider', { name: /bước/i }), { target: { value: '1' } });
    expect(txt('tong-tam')).toMatch(/3220/);
    expect(container.querySelector('[data-mien="abc"] .boi')!.textContent).toBe('3');
    fireEvent.input(screen.getByRole('slider', { name: /bước/i }), { target: { value: '2' } });
    expect(container.querySelector('[data-mien="abc"] .boi')!.textContent).toBe('0');
    expect(container.querySelector('[data-mien="ab"] .boi')!.textContent).toBe('1');
  });
});
