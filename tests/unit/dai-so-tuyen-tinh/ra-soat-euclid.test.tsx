// @vitest-environment jsdom
/**
 * Rà soát chương Không gian Euclid: các trường hợp biên tìm thấy lỗi trong minh hoạ và thư viện.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/preact';
import TichVoHuong from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/minh-hoa/TichVoHuong';
import GramSchmidt3D from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/minh-hoa/GramSchmidt3D';
import DuongMucDangToanPhuong from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/minh-hoa/DuongMucDangToanPhuong';
import * as euclid from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/lib/euclid';
import * as vectoSo from '../../../src/components/tuong-tac/dai-so-tuyen-tinh/lib/vecto-so';

afterEach(() => cleanup());

const thuocTinh = (c: Element, ten: string) => c.querySelector(`[${ten}]`)?.getAttribute(ten);

describe('TichVoHuong: nút "Đặt v vuông góc với u"', () => {
  // u có toạ độ lẻ nửa đơn vị: −u₂/2, u₁/2 rơi khỏi lưới 0,5 và bị làm tròn, mất tính vuông góc
  for (const u of [
    [1.5, 0.5],
    [0.5, 0.5],
    [2.5, -1.5],
    [4, 1],
  ] as [number, number][]) {
    it(`u = (${u.join('; ')}) thì u·v = 0 và v ≠ 0`, () => {
      const { container } = render(<TichVoHuong u={u} v={[1, 1]} />);
      fireEvent.click(screen.getByRole('button', { name: /Đặt v vuông góc/ }));
      expect(thuocTinh(container, 'data-tvh')).toBe('0');
      expect(container.textContent).toMatch(/vuông góc \(θ = 90°\)/);
    });
  }
});

describe('TichVoHuong: dấu bằng Cauchy–Schwarz chỉ khi cùng phương thật', () => {
  it('u = (5; 0), v = (5; 0,5): tỉ số ≈ 0,995 nhưng không cùng phương', () => {
    const { container } = render(<TichVoHuong u={[5, 0]} v={[5, 0.5]} />);
    expect(container.textContent).not.toMatch(/dấu bằng/);
  });
  it('u = (1; 2), v = (−2; −4): cùng phương (ngược hướng) vẫn là dấu bằng', () => {
    const { container } = render(<TichVoHuong u={[1, 2]} v={[-2, -4]} />);
    expect(container.textContent).toMatch(/dấu bằng: u, v cùng phương/);
  });
});

describe('GramSchmidt3D: vectơ đầu bằng 0', () => {
  const he: [number, number, number][] = [
    [0, 0, 0],
    [1, 0, 0],
    [0, 1, 0],
  ];
  it('bước 1 báo v₁ = 0 bị bỏ, không nói "giữ nguyên"', () => {
    const { container } = render(<GramSchmidt3D he={he} />);
    expect(container.textContent).not.toMatch(/giữ nguyên/);
    expect(container.textContent).toMatch(/v₁ = 0/);
  });
  it('bước 2: v₂ không phải "vectơ đầu tiên", câu tiêu đề không có span rỗng', () => {
    const { container } = render(<GramSchmidt3D he={he} />);
    fireEvent.click(screen.getByRole('button', { name: /Bước sau/ }));
    expect(container.textContent).not.toMatch(/Vectơ đầu tiên/);
    expect(container.textContent).not.toMatch(/span của\s+rồi/);
    expect(thuocTinh(container, 'data-u')).toBe('1,0,0');
  });
});

describe('DuongMucDangToanPhuong: đường mức Q = −1 vẽ nét đứt như lời mô tả', () => {
  it('hypebol: có nhánh của Q = −1 và chúng là nét đứt', () => {
    const { container } = render(<DuongMucDangToanPhuong a={1} b={2} c={1} />);
    const am = container.querySelectorAll('[data-muc-am]');
    expect(am.length).toBe(2);
    am.forEach((g) => expect(g.getAttribute('stroke-dasharray')).toBeTruthy());
    expect(container.textContent).toMatch(/nét đứt là đường mức Q = −1/);
  });
});

describe('euclid.ts và vecto-so.ts cho kết quả nhất quán', () => {
  const cacHe: number[][][] = [
    [
      [1, 1, 0],
      [1, 0, 1],
      [0, 1, 1],
    ],
    [
      [2, 1, 0],
      [1, 2, 1],
      [0, 1, 2],
    ],
    [
      [1, 2, 3],
      [2, 4, 6],
      [0, 0, 1],
    ],
    [
      [0, 0, 0],
      [3, 4, 0],
    ],
    // gần phụ thuộc: phần còn lại cỡ 5·10⁻¹⁰ (giữa hai ngưỡng cũ 10⁻¹⁰ và 10⁻⁹)
    [
      [1, 0, 0],
      [0, 1, 0],
      [1, 1, 5e-10],
    ],
  ];
  it('tích vô hướng và chuẩn trùng nhau', () => {
    expect(vectoSo.tichVoHuong([1, -2, 3], [4, 0, -1])).toBe(euclid.tichVoHuong([1, -2, 3], [4, 0, -1]));
    expect(vectoSo.chuan([2, -1, 2, 4])).toBe(euclid.chuan([2, -1, 2, 4]));
  });
  for (const he of cacHe) {
    it(`Gram–Schmidt cùng số vectơ, cùng cơ sở trực chuẩn: ${JSON.stringify(he)}`, () => {
      const a = euclid.gramSchmidt(he).trucChuan;
      const b = vectoSo.gramSchmidt(he);
      expect(b.length).toBe(a.length);
      a.forEach((e, i) => e.forEach((x, j) => expect(b[i]![j]!).toBeCloseTo(x, 9)));
    });
  }
  it('Gram–Schmidt giữ trực giao với hệ gần phụ thuộc (ổn định số)', () => {
    const d = 1e-7;
    const he = [
      [1, 1, 1],
      [1, 1, 1 + d],
      [1, 1 + d, 1],
    ];
    const q = euclid.gramSchmidt(he).trucChuan;
    expect(q).toHaveLength(3);
    for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) expect(Math.abs(euclid.tichVoHuong(q[i]!, q[j]!))).toBeLessThan(1e-8);
  });
  it('chiếu lên không gian con trùng nhau', () => {
    const he = [
      [1, 1, 1],
      [0, 1, 2],
    ];
    const a = euclid.chieuLenKhongGian(he, [6, 0, 0]).hinhChieu;
    const b = vectoSo.chieuLenKhongGianCon([6, 0, 0], he);
    a.forEach((x, i) => expect(b[i]!).toBeCloseTo(x, 9));
    a.forEach((x, i) => expect(x).toBeCloseTo([5, 2, -1][i]!, 9));
  });
});
