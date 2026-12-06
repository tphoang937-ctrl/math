// @vitest-environment jsdom
/**
 * Khung kết quả "treo" (bố cục giữ nguyên: kết quả trên, ô nhập dưới):
 *  - useGiuChieuCao: min-height = chiều cao lớn nhất đã đo, không co lại;
 *  - KhungCho: chiều cao giữ chỗ đặt sẵn từ đầu (cao_giu_cho), cuộn bên trong khi vượt trần (cuon);
 *  - bảng chân trị đổi số dòng hoặc gõ dở: khung giữ chiều cao, kết quả cũ còn trong DOM.
 */
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/preact';
import type { VNode } from 'preact';
import { useState } from 'preact/hooks';
import { KetQuaCho, KhungCho, useGiuChieuCao } from '../../src/components/tuong-tac/core';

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
import ChuSoChac from '../../src/components/tuong-tac/giai-tich-so/ChuSoChac';

// jsdom không dàn trang: chiều cao giả = 30px mỗi dòng bảng (tr) hoặc data-cao của phần tử
const goc = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetHeight');
beforeAll(() => {
  Object.defineProperty(HTMLElement.prototype, 'offsetHeight', {
    configurable: true,
    get(this: HTMLElement) {
      const c = this.querySelector('[data-cao]') ?? (this.hasAttribute('data-cao') ? this : null);
      if (c) return Number(c.getAttribute('data-cao'));
      return this.querySelectorAll('tr').length * 30;
    },
  });
});
afterAll(() => {
  if (goc) Object.defineProperty(HTMLElement.prototype, 'offsetHeight', goc);
});
afterEach(() => cleanup());

const truoc = (a: Node, b: Node) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;

describe('useGiuChieuCao', () => {
  function Thu() {
    const [cao, setCao] = useState(100);
    const ref = useGiuChieuCao<HTMLDivElement>();
    return (
      <>
        <button type="button" onClick={() => setCao(50)}>
          thấp
        </button>
        <button type="button" onClick={() => setCao(150)}>
          cao
        </button>
        <div ref={ref} data-testid="vung" data-cao={cao} />
      </>
    );
  }
  it('min-height theo chiều cao lớn nhất đã hiện, không co lại khi nội dung nhỏ đi', () => {
    render(<Thu />);
    const v = screen.getByTestId('vung');
    expect(v.style.minHeight).toBe('100px');
    fireEvent.click(screen.getByText('thấp'));
    expect(v.style.minHeight).toBe('100px');
    fireEvent.click(screen.getByText('cao'));
    expect(v.style.minHeight).toBe('150px');
  });
  it('KhungCho và KetQuaCho tự giữ chiều cao', () => {
    const { container } = render(
      <>
        <KhungCho dang_cho={false}>
          <div data-cao="120" />
        </KhungCho>
        <KetQuaCho dang_cho={false}>
          <p data-cao="40">kq</p>
        </KetQuaCho>
      </>,
    );
    expect((container.querySelector('.tt-khung-cho-noi') as HTMLElement).style.minHeight).toBe('120px');
    expect((container.querySelector('.tt-ket-qua-cho') as HTMLElement).style.minHeight).toBe('40px');
  });
  it('KhungCho cuon: vùng hình cuộn bên trong khi vượt trần; cao_giu_cho đặt sẵn chiều cao từ đầu', () => {
    const { container } = render(
      <KhungCho dang_cho={false} cuon cao_giu_cho="17rem">
        <table />
      </KhungCho>,
    );
    expect(container.querySelector('.tt-khung-cho-noi')!.classList.contains('tt-cuon-doc')).toBe(true);
    expect((container.querySelector('.tt-khung-cho') as HTMLElement).style.minHeight).toBe('17rem');
  });
});

describe('Bảng chân trị: khung treo giữ chiều cao, bố cục không đổi', () => {
  it('CTRR: giữ chỗ sẵn cho bảng 3 biến; 8 dòng rồi 4 dòng thì khung vẫn cao như 8 dòng; gõ dở vẫn giữ', () => {
    const { container } = render(<BangChanTriCtrr bieu_thuc="p ∧ q" />);
    const o = screen.getByLabelText('Biểu thức');
    const noi = () => container.querySelector('.tt-khung-cho-noi') as HTMLElement;
    expect(truoc(container.querySelector('table')!, o)).toBe(true);
    expect((container.querySelector('.tt-khung-cho') as HTMLElement).style.minHeight).not.toBe('');
    fireEvent.input(o, { target: { value: '(p ∧ q) ∨ r' } });
    const cao8 = noi().style.minHeight;
    expect(parseInt(cao8)).toBe(9 * 30);
    fireEvent.input(o, { target: { value: 'p ∨ q' } });
    expect(container.querySelectorAll('tbody tr')).toHaveLength(4);
    expect(noi().style.minHeight).toBe(cao8);
    fireEvent.input(o, { target: { value: 'p ∨' } });
    expect(container.querySelectorAll('tbody tr')).toHaveLength(4);
    expect(container.querySelector('.tt-khung-cho[data-dang-cho]')).not.toBeNull();
    expect(noi().style.minHeight).toBe(cao8);
    expect(noi().classList.contains('tt-cuon-doc')).toBe(true);
  });
  it('CST: tương tự', () => {
    const { container } = render(<BangChanTriCst cong_thuc="p ∧ q" />);
    const o = screen.getByLabelText('Công thức');
    fireEvent.input(o, { target: { value: '(p ∧ q) ∨ r' } });
    const noi = container.querySelector('.tt-khung-cho-noi') as HTMLElement;
    const cao = noi.style.minHeight;
    fireEvent.input(o, { target: { value: 'p' } });
    expect(noi.style.minHeight).toBe(cao);
    expect(noi.classList.contains('tt-cuon-doc')).toBe(true);
    expect((container.querySelector('.tt-khung-cho') as HTMLElement).style.minHeight).not.toBe('');
  });
  it('KiemTraSuyLuan: khung bảng có giữ chỗ và cuộn trong', () => {
    const { container } = render(<KiemTraSuyLuan />);
    expect((container.querySelector('.tt-khung-cho') as HTMLElement).style.minHeight).not.toBe('');
    expect(container.querySelector('.tt-khung-cho-noi')!.classList.contains('tt-cuon-doc')).toBe(true);
  });
});

const CAC_O: [string, () => VNode][] = [
  ['CTRR BangChanTri', () => <BangChanTriCtrr />],
  ['CTRR BangChanTri so sánh', () => <BangChanTriCtrr bieu_thuc="p" so_sanh="q" />],
  ['KiemTraSuyLuan', () => <KiemTraSuyLuan />],
  ['VennTuongTac', () => <VennTuongTac />],
  ['CST BangChanTri', () => <BangChanTriCst />],
  ['MienDung', () => <MienDung menh_de="tu-nhap" />],
  ['PhanHoach', () => <PhanHoach quy_tac="tu-nhap" />],
  ['MaTranQuanHe', () => <MaTranQuanHe quy_tac="tu-nhap" />],
  ['BieuDoHasse', () => <BieuDoHasse tap="tu-nhap" />],
  ['TrucSoKhoang', () => <TrucSoKhoang />],
  ['SoThucHuuTi', () => <SoThucHuuTi />],
  ['ChuSoChac', () => <ChuSoChac />],
];

describe('Mọi minh hoạ có ô nhập văn bản: hình nằm trong khung treo, bố cục giữ nguyên', () => {
  for (const [ten, ui] of CAC_O) {
    it(ten, () => {
      const { container } = render(ui());
      const o = container.querySelector('input:not([type]), input[type="text"], textarea')!;
      expect(o, 'không thấy ô nhập').not.toBeNull();
      const canvas = container.querySelector('.tt-canvas')!;
      expect(truoc(canvas, o), 'giữ thứ tự cũ: hình trên, ô nhập dưới').toBe(true);
      expect(container.querySelector('.tt-khung-cho'), 'thiếu khung treo').not.toBeNull();
    });
  }
});
