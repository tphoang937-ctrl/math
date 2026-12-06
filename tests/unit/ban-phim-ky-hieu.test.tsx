// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/preact';
import { useRef, useState } from 'preact/hooks';
import { BanPhimKyHieu, BO_KY_HIEU, chenTaiConTro, type KyHieu } from '../../src/components/tuong-tac/core';

afterEach(() => cleanup());

function Mot({ dau = '', ky_hieu = BO_KY_HIEU.logic, onDoi }: { dau?: string; ky_hieu?: KyHieu[]; onDoi?: (v: string) => void }) {
  const [v, setV] = useState(dau);
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div>
      <input
        ref={ref}
        aria-label="Ô thử"
        value={v}
        onInput={(e) => {
          const s = (e.target as HTMLInputElement).value;
          setV(s);
          onDoi?.(s);
        }}
      />
      <output data-testid="gia-tri">{v}</output>
      <BanPhimKyHieu ky_hieu={ky_hieu} o_nhap={ref} />
    </div>
  );
}

describe('chenTaiConTro', () => {
  it('chèn tại con trỏ và đặt con trỏ sau ký hiệu', () => {
    const el = document.createElement('input');
    el.value = 'pq';
    document.body.append(el);
    el.setSelectionRange(1, 1);
    chenTaiConTro(el, ' ∧ ');
    expect(el.value).toBe('p ∧ q');
    expect(el.selectionStart).toBe(4);
    expect(el.selectionEnd).toBe(4);
    el.remove();
  });
  it('thay vùng đang chọn', () => {
    const el = document.createElement('textarea');
    el.value = 'p & q';
    document.body.append(el);
    el.setSelectionRange(2, 3);
    chenTaiConTro(el, '∧');
    expect(el.value).toBe('p ∧ q');
    expect(el.selectionStart).toBe(3);
    el.remove();
  });
  it('con trỏ đặt giữa chuỗi chèn khi có con_tro (ví dụ trong ngoặc)', () => {
    const el = document.createElement('input');
    el.value = '1/';
    document.body.append(el);
    el.setSelectionRange(2, 2);
    chenTaiConTro(el, 'sqrt()', 5);
    expect(el.value).toBe('1/sqrt()');
    expect(el.selectionStart).toBe(7);
    el.remove();
  });
  it('phát sự kiện input để ô có điều khiển cập nhật state', () => {
    const el = document.createElement('input');
    let nhan = '';
    el.addEventListener('input', () => (nhan = el.value));
    document.body.append(el);
    chenTaiConTro(el, '¬');
    expect(nhan).toBe('¬');
    el.remove();
  });
});

describe('BanPhimKyHieu', () => {
  it('mỗi nút có aria-label tiếng Việt và nhóm có nhãn', () => {
    render(<Mot />);
    const nhom = screen.getByRole('group', { name: /chèn ký hiệu/i });
    const nut = [...nhom.querySelectorAll('button')];
    expect(nut.length).toBe(BO_KY_HIEU.logic.length);
    for (const b of nut) {
      expect(b.getAttribute('type')).toBe('button');
      expect(b.getAttribute('aria-label')).toMatch(/^Chèn /);
    }
    expect(screen.getByRole('button', { name: 'Chèn ký hiệu phủ định' })).toBeTruthy();
  });
  it('title nhắc cách gõ tắt', () => {
    render(<Mot />);
    expect(screen.getByRole('button', { name: 'Chèn ký hiệu kéo theo' }).getAttribute('title')).toContain('->');
  });
  it('bấm nút: chèn đúng chỗ, cập nhật state, giữ focus ở ô nhập, con trỏ sau ký hiệu', () => {
    let gt = '';
    render(<Mot dau="pq" onDoi={(v) => (gt = v)} />);
    const o = screen.getByLabelText('Ô thử') as HTMLInputElement;
    o.focus();
    o.setSelectionRange(1, 1);
    fireEvent.click(screen.getByRole('button', { name: 'Chèn ký hiệu hội' }));
    expect(gt).toBe('p∧q');
    expect(screen.getByTestId('gia-tri').textContent).toBe('p∧q');
    expect(o.value).toBe('p∧q');
    expect(document.activeElement).toBe(o);
    expect(o.selectionStart).toBe(2);
  });
  it('nút không cướp focus khi nhấn chuột/chạm (mousedown bị chặn)', () => {
    render(<Mot />);
    const b = screen.getByRole('button', { name: 'Chèn ký hiệu phủ định' });
    expect(fireEvent.mouseDown(b)).toBe(false);
  });
  it('dùng được bằng bàn phím: focus ở nút rồi kích hoạt vẫn chèn vào ô và trả focus về ô', () => {
    render(<Mot dau="p" />);
    const o = screen.getByLabelText('Ô thử') as HTMLInputElement;
    o.focus();
    o.setSelectionRange(1, 1);
    const b = screen.getByRole('button', { name: 'Chèn ký hiệu tuyển' });
    b.focus();
    fireEvent.click(b, { detail: 0 });
    expect(o.value).toBe('p∨');
    expect(document.activeElement).toBe(o);
  });
  it('nhiều ô: chèn vào ô được focus gần nhất', () => {
    function Hai() {
      const [a, setA] = useState('');
      const [b, setB] = useState('');
      const ra = useRef<HTMLInputElement>(null);
      const rb = useRef<HTMLTextAreaElement>(null);
      return (
        <>
          <input ref={ra} aria-label="A" value={a} onInput={(e) => setA((e.target as HTMLInputElement).value)} />
          <textarea ref={rb} aria-label="B" value={b} onInput={(e) => setB((e.target as HTMLTextAreaElement).value)} />
          <BanPhimKyHieu ky_hieu={BO_KY_HIEU.logic} o_nhap={[ra, rb]} />
        </>
      );
    }
    render(<Hai />);
    const nut = screen.getByRole('button', { name: 'Chèn ký hiệu phủ định' });
    fireEvent.click(nut);
    expect((screen.getByLabelText('A') as HTMLInputElement).value).toBe('¬');
    const b = screen.getByLabelText('B') as HTMLTextAreaElement;
    b.focus();
    fireEvent.click(nut);
    expect(b.value).toBe('¬');
    expect((screen.getByLabelText('A') as HTMLInputElement).value).toBe('¬');
  });
  it('nút mang data-chen là chuỗi sẽ chèn (để test parser từng ô)', () => {
    render(<Mot ky_hieu={BO_KY_HIEU.dapSo} />);
    const can = screen.getByRole('button', { name: /căn bậc hai/i });
    expect(can.getAttribute('data-chen')).toBe('sqrt()');
    expect(can.textContent).toBe('√');
  });
  it('các bộ có sẵn: nhãn, chuỗi chèn và aria-label đầy đủ, không trùng trong một bộ', () => {
    for (const [ten, bo] of Object.entries(BO_KY_HIEU)) {
      expect(bo.length, ten).toBeGreaterThan(0);
      const chen = bo.map((k) => k.chen);
      expect(new Set(chen).size, ten).toBe(chen.length);
      for (const k of bo) {
        expect(k.nhan.length, ten).toBeGreaterThan(0);
        expect(k.ten, ten).toMatch(/^Chèn /);
        if (k.con_tro !== undefined) expect(k.con_tro).toBeLessThanOrEqual(k.chen.length);
      }
    }
  });
});
