// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/preact';
import { useState } from 'preact/hooks';
import { KetQuaCho, KhungCho, useHopLeGanNhat } from '../../src/components/tuong-tac/core';

afterEach(() => cleanup());

/** số nguyên hợp lệ thì nhân đôi, không thì null */
const doc = (s: string) => (/^-?\d+$/.test(s) ? Number(s) * 2 : null);

function Thu({ dau }: { dau: string }) {
  const [s, setS] = useState(dau);
  const { giaTri, dangCho } = useHopLeGanNhat(doc(s));
  return (
    <div>
      <input aria-label="Ô" value={s} onInput={(e) => setS((e.target as HTMLInputElement).value)} />
      <output data-testid="gt">{giaTri === null ? 'rỗng' : String(giaTri)}</output>
      <output data-testid="cho">{dangCho ? 'chờ' : 'xong'}</output>
    </div>
  );
}

describe('useHopLeGanNhat', () => {
  it('giữ giá trị hợp lệ gần nhất khi giá trị hiện tại không hợp lệ', () => {
    render(<Thu dau="3" />);
    const o = screen.getByLabelText('Ô');
    expect(screen.getByTestId('gt').textContent).toBe('6');
    expect(screen.getByTestId('cho').textContent).toBe('xong');
    fireEvent.input(o, { target: { value: '3+' } });
    expect(screen.getByTestId('gt').textContent).toBe('6');
    expect(screen.getByTestId('cho').textContent).toBe('chờ');
    fireEvent.input(o, { target: { value: '5' } });
    expect(screen.getByTestId('gt').textContent).toBe('10');
    expect(screen.getByTestId('cho').textContent).toBe('xong');
  });
  it('chưa từng hợp lệ: giá trị null, đang chờ', () => {
    render(<Thu dau="" />);
    expect(screen.getByTestId('gt').textContent).toBe('rỗng');
    expect(screen.getByTestId('cho').textContent).toBe('chờ');
  });
  it('giá trị 0 hoặc false vẫn là hợp lệ (chỉ null/undefined là không hợp lệ)', () => {
    render(<Thu dau="0" />);
    expect(screen.getByTestId('gt').textContent).toBe('0');
    expect(screen.getByTestId('cho').textContent).toBe('xong');
  });
});

describe('KhungCho', () => {
  it('đang chờ: nội dung cũ vẫn trong DOM, mang trạng thái chờ và dấu hiệu chờ', () => {
    const { container } = render(
      <KhungCho dang_cho>
        <svg data-testid="hinh" />
      </KhungCho>,
    );
    const khung = container.querySelector('.tt-khung-cho')!;
    expect(screen.getByTestId('hinh')).toBeTruthy();
    expect(khung.hasAttribute('data-dang-cho')).toBe(true);
    expect(khung.getAttribute('aria-busy')).toBe('true');
    expect(khung.textContent).toMatch(/Đang chờ biểu thức hợp lệ/);
  });
  it('hết chờ: không có lớp phủ', () => {
    const { container } = render(
      <KhungCho dang_cho={false}>
        <svg data-testid="hinh" />
      </KhungCho>,
    );
    const khung = container.querySelector('.tt-khung-cho')!;
    expect(khung.hasAttribute('data-dang-cho')).toBe(false);
    expect(khung.getAttribute('aria-busy')).toBe('false');
    expect(khung.textContent).not.toMatch(/Đang chờ/);
  });
});

describe('KhungCho có lý do', () => {
  it('loi: nhãn chờ kèm lý do, đọc được bằng trình đọc màn hình (role=status)', () => {
    const { container } = render(
      <KhungCho dang_cho loi="Không đọc được số hữu tỉ.">
        <ol data-testid="day" />
      </KhungCho>,
    );
    const nhan = container.querySelector('.tt-khung-cho-nhan')!;
    expect(nhan.getAttribute('role')).toBe('status');
    expect(nhan.getAttribute('aria-hidden')).toBeNull();
    expect(nhan.querySelector('.tt-loi-diu')!.textContent).toMatch(/Không đọc được số hữu tỉ/);
    expect(screen.getByTestId('day')).toBeTruthy();
  });
});

describe('KetQuaCho', () => {
  it('đang chờ: thông báo dịu kèm lý do; kết quả cũ giữ chỗ nhưng ẩn với trình đọc màn hình', () => {
    const { container } = render(
      <KetQuaCho dang_cho loi="Thiếu dấu )." co_hinh_cu>
        <p data-testid="kq">Gồm 2 vùng.</p>
      </KetQuaCho>,
    );
    const lop = screen.getByTestId('kq').parentElement!;
    expect(lop.getAttribute('aria-hidden')).toBe('true');
    expect(lop.hasAttribute('data-an')).toBe(true);
    const tb = container.querySelector('.tt-loi-diu')!;
    expect(tb.textContent).toMatch(/Đang chờ biểu thức hợp lệ/);
    expect(tb.textContent).toMatch(/Thiếu dấu \)/);
    expect(tb.textContent).toMatch(/hợp lệ gần nhất/);
    expect(container.querySelector('[role="alert"]')).toBeNull();
  });
  it('hợp lệ: chỉ có kết quả', () => {
    const { container } = render(
      <KetQuaCho dang_cho={false} loi={null}>
        <p data-testid="kq">Gồm 2 vùng.</p>
      </KetQuaCho>,
    );
    expect(screen.getByTestId('kq').parentElement!.getAttribute('aria-hidden')).toBeNull();
    expect(container.querySelector('.tt-loi-diu')).toBeNull();
  });
  it('chưa từng hợp lệ: không nhắc hình cũ', () => {
    const { container } = render(<KetQuaCho dang_cho loi="Biểu thức trống." />);
    expect(container.querySelector('.tt-loi-diu')!.textContent).not.toMatch(/gần nhất/);
  });
});
