// @vitest-environment jsdom
/**
 * Hàng nút ký hiệu gắn vào từng ô nhập biểu thức:
 *  - bấm nút cho ra đúng biểu thức và kết quả (ít nhất một ô mỗi loại);
 *  - MỌI nút của mỗi ô chèn chuỗi mà bộ phân tích của ô đó chấp nhận (đọc data-chen của nút thật).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/preact';
import type { VNode } from 'preact';

import BangChanTriCtrr from '../../src/components/tuong-tac/cau-truc-roi-rac/BangChanTri';
import KiemTraSuyLuan from '../../src/components/tuong-tac/cau-truc-roi-rac/KiemTraSuyLuan';
import VennTuongTac from '../../src/components/tuong-tac/cau-truc-roi-rac/VennTuongTac';
import BangChanTriCst from '../../src/components/tuong-tac/co-so-toan/BangChanTri';
import MienDung from '../../src/components/tuong-tac/co-so-toan/MienDung';
import PhanHoach from '../../src/components/tuong-tac/co-so-toan/PhanHoach';
import MaTranQuanHe from '../../src/components/tuong-tac/co-so-toan/MaTranQuanHe';
import TrucSoKhoang from '../../src/components/tuong-tac/co-so-toan/TrucSoKhoang';
import SoThucHuuTi from '../../src/components/tuong-tac/co-so-toan/SoThucHuuTi';
import BienLuanThamSo from '../../src/components/tuong-tac/dai-so-tuyen-tinh/minh-hoa/BienLuanThamSo';
import KhuGauss from '../../src/components/tuong-tac/dai-so-tuyen-tinh/minh-hoa/KhuGauss';
import AnswerCheck from '../../src/components/bai-hoc/AnswerCheck';
import HasseThuTu from '../../src/components/tuong-tac/cau-truc-roi-rac/HasseThuTu';
import { docPhanTu } from '../../src/components/tuong-tac/cau-truc-roi-rac/lib/thu-tu-cap';

import { parse as parseCtrr } from '../../src/components/tuong-tac/cau-truc-roi-rac/lib/logic';
import { parseTapHop } from '../../src/components/tuong-tac/cau-truc-roi-rac/lib/tap-hop';
import { parseFormula } from '../../src/components/tuong-tac/co-so-toan/lib/logic';
import { compilePredicate } from '../../src/components/tuong-tac/co-so-toan/lib/luong-tu';
import { compileQuanHe } from '../../src/components/tuong-tac/co-so-toan/lib/quan-he';
import { docTap } from '../../src/components/tuong-tac/co-so-toan/lib/khoang';
import { docHuuTi } from '../../src/components/tuong-tac/co-so-toan/lib/so-thuc';
import { docPhanSo } from '../../src/components/tuong-tac/dai-so-tuyen-tinh/lib/phan-so';
import { parseAnswer } from '../../src/lib/expr';

afterEach(() => cleanup());

const nhom = (c: Element) => [...c.querySelectorAll('[role="group"].tt-ban-phim')];
const chuoiChen = (c: Element) => [...new Set(nhom(c).flatMap((g) => [...g.querySelectorAll('button')].map((b) => b.dataset.chen!)))];
const nut = (ten: string) => screen.getAllByRole('button', { name: ten })[0]!;
const datConTro = (o: HTMLInputElement | HTMLTextAreaElement, gt: string, vt: number) => {
  fireEvent.input(o, { target: { value: gt } });
  o.focus();
  o.setSelectionRange(vt, vt);
};

/** Mỗi chuỗi chèn có một mẫu dùng nó; mẫu phải được bộ phân tích chấp nhận. */
function kiemParser(ui: VNode, mau: Record<string, string>, docDuoc: (s: string) => unknown) {
  const { container } = render(ui);
  const ds = chuoiChen(container);
  expect(ds.length).toBeGreaterThan(0);
  for (const s of ds) {
    expect(mau[s], `thiếu mẫu cho nút chèn "${s}"`).toBeDefined();
    expect(() => {
      const r = docDuoc(mau[s]!);
      if (r === null || (typeof r === 'number' && Number.isNaN(r))) throw new Error(`không đọc được "${mau[s]}"`);
    }, `nút "${s}" với mẫu "${mau[s]}"`).not.toThrow();
  }
  cleanup();
}

const MAU_LOGIC: Record<string, string> = {
  '¬': '¬p',
  '∧': 'p ∧ q',
  '∨': 'p ∨ q',
  '→': 'p → q',
  '↔': 'p ↔ q',
  '⊕': 'p ⊕ q',
  '(': '(p ∨ q)',
  ')': '(p ∨ q)',
  '0': 'p ∨ 0',
  '1': 'p ∧ 1',
  "'": "p' + q",
  '·': 'p · q',
  '+': 'p + q',
};
const MAU_TAP: Record<string, string> = {
  '∪': 'A ∪ B',
  '∩': 'A ∩ B',
  '∖': 'A ∖ B',
  Δ: 'A Δ B',
  "'": "A' ∩ B",
  '∅': 'A ∪ ∅',
  '(': '(A ∪ B) ∩ C',
  ')': '(A ∪ B) ∩ C',
};
const MAU_DIEU_KIEN: Record<string, string> = {
  '<=': 'x <= 1',
  '>=': 'x >= 1',
  '<': 'x < 1',
  '>': 'x > 1',
  '==': 'x == 1',
  '!=': 'x != 1',
  '&&': 'x > 0 && x < 3',
  '||': 'x < 0 || x > 3',
  '^': 'x^2 < 4',
  'mod()': 'mod(x, 2) == 0',
  '(': '(x + 1) > 0',
  ')': '(x + 1) > 0',
};
const MAU_KHOANG: Record<string, string> = {
  '≤': 'x ≤ 1',
  '≥': 'x ≥ 1',
  '≠': 'x ≠ 1',
  '(': '(1; 2)',
  ')': '(1; 2)',
  '[': '[1; 2]',
  ']': '[1; 2]',
  ';': '[1; 2]',
  '−∞': '(−∞; 1]',
  '+∞': '[1; +∞)',
  '√': '[√2; 3]',
  '∪': '[1; 2] ∪ (3; 4)',
  '∅': '∅',
  ℝ: 'ℝ',
  '||': '|x - 1| < 2',
  '²': 'x² < 4',
};
const MAU_DAP_SO: Record<string, string> = {
  '/': '1/2',
  '-': '-3',
  'sqrt()': 'sqrt(2)',
  π: 'π/3',
  '^': '2^3',
  '(': '(1 + 2)/3',
  ')': '(1 + 2)/3',
};

describe('Cấu trúc rời rạc – BangChanTri', () => {
  it('bấm ∧ giữa p và q cho ra p ∧ q và đúng bảng chân trị', () => {
    const { container } = render(<BangChanTriCtrr bieu_thuc="p" />);
    const o = screen.getByLabelText('Biểu thức') as HTMLInputElement;
    datConTro(o, 'p q', 1);
    fireEvent.click(nut('Chèn ký hiệu hội'));
    expect(o.value).toBe('p∧ q');
    expect(document.activeElement).toBe(o);
    const heads = [...container.querySelectorAll('thead th')].map((th) => th.textContent);
    expect(heads).toEqual(['p', 'q', 'p ∧ q']);
    expect([...container.querySelectorAll('tbody tr')].map((r) => r.lastElementChild!.textContent)).toEqual(['1', '0', '0', '0']);
  });
  it('bỏ dòng "Gõ: …", thay bằng dòng nhắc gõ tắt ngắn', () => {
    const { container } = render(<BangChanTriCtrr />);
    expect(container.textContent).not.toMatch(/Gõ: /);
    expect(container.textContent).toMatch(/Có thể gõ tắt/);
  });
  it('mọi nút (logic và Boole) được parser chấp nhận', () => {
    kiemParser(<BangChanTriCtrr />, MAU_LOGIC, parseCtrr);
    kiemParser(<BangChanTriCtrr kieu="boole" bieu_thuc="xy" />, MAU_LOGIC, parseCtrr);
    kiemParser(<BangChanTriCtrr bieu_thuc="p" so_sanh="q" />, MAU_LOGIC, parseCtrr);
  });
  it('kiểu Boole có nút bù x′ và nhân ·', () => {
    render(<BangChanTriCtrr kieu="boole" bieu_thuc="x" />);
    const o = screen.getByLabelText('Biểu thức') as HTMLInputElement;
    datConTro(o, 'x', 1);
    fireEvent.click(nut('Chèn dấu bù (viết sau biến, như x′)'));
    expect(o.value).toBe("x'");
  });
});

describe('Cấu trúc rời rạc – KiemTraSuyLuan', () => {
  it('chèn vào ô kết luận khi ô đó đang được chọn', () => {
    render(<KiemTraSuyLuan tien_de={['p → q', '¬q']} ket_luan="p" />);
    const kl = screen.getByLabelText('Kết luận') as HTMLInputElement;
    datConTro(kl, 'p', 0);
    fireEvent.click(nut('Chèn ký hiệu phủ định'));
    expect(kl.value).toBe('¬p');
    expect(screen.getByTestId('ket-qua-suy-luan').textContent).toMatch(/hợp lệ/);
  });
  it('mọi nút được parser chấp nhận; không còn dòng "Gõ: …"', () => {
    kiemParser(<KiemTraSuyLuan />, MAU_LOGIC, parseCtrr);
    const { container } = render(<KiemTraSuyLuan />);
    expect(container.textContent).not.toMatch(/Gõ: /);
  });
});

describe('Cấu trúc rời rạc – VennTuongTac', () => {
  it('bấm ∩ cho ra A ∩ B', () => {
    render(<VennTuongTac bieu_thuc="A" so_tap={2} />);
    const o = screen.getByLabelText('Biểu thức') as HTMLInputElement;
    datConTro(o, 'AB', 1);
    fireEvent.click(nut('Chèn ký hiệu giao'));
    expect(o.value).toBe('A∩B');
    expect(screen.getByTestId('ket-luan-venn').textContent).toMatch(/1 vùng/);
  });
  it('mọi nút được parser chấp nhận', () => {
    kiemParser(<VennTuongTac />, MAU_TAP, parseTapHop);
    kiemParser(<VennTuongTac bieu_thuc="A" so_sanh="B" />, MAU_TAP, parseTapHop);
  });
});

describe('Cấu trúc rời rạc – HasseThuTu', () => {
  it('tập các cặp: nút ( ) , − đều được docPhanTu chấp nhận; bấm , chèn dấu phẩy', () => {
    const mau: Record<string, string> = { '(': '(1, 2)', ')': '(1, 2)', ', ': '(1, 2), (3, 4)', '-': '(-1, 2)' };
    kiemParser(<HasseThuTu thu_tu="tich" />, mau, (s) => {
      const r = docPhanTu(s, 'cap');
      if (!r.ds) throw new Error(r.loi);
      return r;
    });
    render(<HasseThuTu thu_tu="tich" phan_tu="(1, 2)" />);
    const o = screen.getByLabelText(/Tập A/) as HTMLInputElement;
    datConTro(o, '(1, 2)', 6);
    fireEvent.click(nut('Chèn dấu phẩy'));
    expect(o.value).toBe('(1, 2), ');
  });
  it('tập số nguyên dương (chỉ chữ số và dấu phẩy): không có hàng nút', () => {
    const { container } = render(<HasseThuTu thu_tu="chia-het" />);
    expect(nhom(container)).toHaveLength(0);
  });
});

describe('Cơ sở toán – BangChanTri', () => {
  it('bấm ∧ ra p∧ q, bảng 4 dòng, đúng 1/4', () => {
    const { container } = render(<BangChanTriCst cong_thuc="p" />);
    const o = screen.getByLabelText('Công thức') as HTMLInputElement;
    datConTro(o, 'p q', 1);
    fireEvent.click(nut('Chèn ký hiệu hội'));
    expect(o.value).toBe('p∧ q');
    expect(container.querySelectorAll('tbody tr')).toHaveLength(4);
    expect(container.querySelector('.tt-readout')!.textContent).toContain('1/4');
  });
  it('không còn dòng chú thích dài "Gõ: …"', () => {
    const { container } = render(<BangChanTriCst />);
    expect(container.textContent).not.toMatch(/Gõ: /);
    expect(container.textContent).toMatch(/Có thể gõ tắt/);
  });
  it('mọi nút được parser chấp nhận (không có ⊕)', () => {
    kiemParser(<BangChanTriCst />, MAU_LOGIC, parseFormula);
    kiemParser(<BangChanTriCst cong_thuc="p" so_sanh="q" />, MAU_LOGIC, parseFormula);
  });
});

describe('Cơ sở toán – ô điều kiện theo cú pháp máy', () => {
  it('MienDung: nút ≤ chèn <=', () => {
    render(<MienDung menh_de="tu-nhap" bieu_thuc="x" tu={0} den={5} />);
    const o = screen.getByLabelText('P(x) =') as HTMLInputElement;
    datConTro(o, 'x 2', 1);
    fireEvent.click(nut('Chèn dấu nhỏ hơn hoặc bằng (<=)'));
    expect(o.value).toBe('x<= 2');
    expect(document.body.textContent).not.toMatch(/Không đọc được/);
    expect(document.body.textContent).toMatch(/Miền đúng của/);
  });
  it('MienDung: mod chèn mod() với con trỏ trong ngoặc', () => {
    render(<MienDung menh_de="tu-nhap" bieu_thuc="" tu={0} den={5} />);
    const o = screen.getByLabelText('P(x) =') as HTMLInputElement;
    datConTro(o, '', 0);
    fireEvent.click(nut('Chèn hàm số dư mod(x, m)'));
    expect(o.value).toBe('mod()');
    expect(o.selectionStart).toBe(4);
  });
  it('mọi nút của MienDung, PhanHoach, MaTranQuanHe được parser chấp nhận', () => {
    kiemParser(<MienDung menh_de="tu-nhap" />, MAU_DIEU_KIEN, compilePredicate);
    const qh = (s: string) => compileQuanHe(s.replace(/x/g, 'a'));
    const p = render(<PhanHoach />);
    fireEvent.change(screen.getByLabelText('Quy tắc a R b'), { target: { value: 'tu-nhap' } });
    for (const s of chuoiChen(p.container)) expect(() => qh(MAU_DIEU_KIEN[s]!), s).not.toThrow();
    expect(chuoiChen(p.container).length).toBeGreaterThan(0);
    cleanup();
    const m = render(<MaTranQuanHe />);
    fireEvent.change(screen.getByLabelText('Quy tắc'), { target: { value: 'tu-nhap' } });
    for (const s of chuoiChen(m.container)) expect(() => qh(MAU_DIEU_KIEN[s]!), s).not.toThrow();
    expect(chuoiChen(m.container).length).toBeGreaterThan(0);
  });
});

describe('Cơ sở toán – TrucSoKhoang', () => {
  it('bấm +∞ trong khoảng [1; ) cho ra [1; +∞)', () => {
    const { container } = render(<TrucSoKhoang a="[0; 1]" b="[1; 2]" />);
    const o = screen.getByLabelText('Tập A') as HTMLInputElement;
    datConTro(o, '[1; )', 4);
    fireEvent.click(nut('Chèn dương vô cực'));
    expect(o.value).toBe('[1; +∞)');
    expect(container.querySelector('[data-hang="A"]')!.getAttribute('data-tap')).toMatch(/∞/);
  });
  it('mọi nút được parser chấp nhận', () => {
    kiemParser(<TrucSoKhoang />, MAU_KHOANG, docTap);
  });
});

describe('Ô phân số', () => {
  it('SoThucHuuTi: nút / được docHuuTi chấp nhận', () => {
    kiemParser(<SoThucHuuTi />, { '/': '3/2' }, docHuuTi);
  });
  it('BienLuanThamSo, KhuGauss: nút / và − được docPhanSo chấp nhận', () => {
    kiemParser(<BienLuanThamSo heSo={[['1', 'm'], ['m', '1']]} />, { '/': '4/5', '-': '-2' }, docPhanSo);
    const k = render(<KhuGauss maTran={[[1, 2], [3, 4]]} />);
    fireEvent.click(screen.getByRole('button', { name: /Tự làm/ }));
    const ds = chuoiChen(k.container);
    expect(ds.sort()).toEqual(['-', '/']);
    const o = screen.getByLabelText('Hệ số k') as HTMLInputElement;
    datConTro(o, '13', 1);
    fireEvent.click(nut('Chèn dấu phân số'));
    expect(o.value).toBe('1/3');
  });
});

describe('AnswerCheck (DapSo)', () => {
  it('mặc định có bộ đáp số; bấm √ rồi gõ 2 được chấm đúng', () => {
    const { container } = render(<AnswerCheck values={['sqrt(2)']} />);
    const o = container.querySelector('input')!;
    datConTro(o, '', 0);
    fireEvent.click(nut('Chèn căn bậc hai sqrt()'));
    expect(o.value).toBe('sqrt()');
    expect(o.selectionStart).toBe(5);
    fireEvent.input(o, { target: { value: 'sqrt(2)' } });
    fireEvent.submit(container.querySelector('form')!);
    expect(screen.getByRole('status').textContent).toMatch(/Chính xác/);
  });
  it('mọi nút được parseAnswer chấp nhận', () => {
    kiemParser(<AnswerCheck values={['1']} />, MAU_DAP_SO, parseAnswer);
  });
  it('ky_hieu="khong" ẩn hàng nút, "phan-so" chỉ còn / và −', () => {
    const a = render(<AnswerCheck values={['1']} ky_hieu="khong" />);
    expect(nhom(a.container)).toHaveLength(0);
    cleanup();
    const b = render(<AnswerCheck values={['1']} ky_hieu="phan-so" />);
    expect(chuoiChen(b.container).sort()).toEqual(['-', '/']);
  });
});
