// @vitest-environment jsdom
/**
 * Rà soát chương 1–2 Giải tích 2: trường hợp biên của các minh hoạ (viết trước mã sửa).
 * - TapMoDong: điểm trong nằm sát biên bị gọi là "điểm biên" (kể cả với tập mở) → hút hẳn về biên.
 * - Điểm không khả vi (đỉnh nón): sai phân trung tâm cho "đạo hàm" giả, Taylor bậc hai vô nghĩa.
 * - PhanLoaiDiemDung: A = B = C = 0 không phải "cặp đường thẳng song song".
 */
import { describe, expect, it, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/preact';
import TapMoDong from '../../../src/components/tuong-tac/giai-tich-2/TapMoDong';
import XapXiTaylor from '../../../src/components/tuong-tac/giai-tich-2/XapXiTaylor';
import LatCatDaoHamRieng from '../../../src/components/tuong-tac/giai-tich-2/LatCatDaoHamRieng';
import GradientDuongMuc from '../../../src/components/tuong-tac/giai-tich-2/GradientDuongMuc';
import PhanLoaiDiemDung from '../../../src/components/tuong-tac/giai-tich-2/PhanLoaiDiemDung';
import { TAP_MAU, phanLoaiDiem, hutVeBien } from '../../../src/components/tuong-tac/giai-tich-2/lib/khong-gian';
import { bienDichHam2 } from '../../../src/components/tuong-tac/giai-tich-2/lib/mat-cong';
import { daoHamRiengTonTaiSo, khaViSo } from '../../../src/components/tuong-tac/giai-tich-2/lib/vi-phan';

afterEach(() => cleanup());

const readout = (c: Element) => c.querySelector('.tt-readout')?.textContent ?? '';
const tap = (id: string) => TAP_MAU.find((t) => t.id === id)!;

describe('TapMoDong: điểm sát biên', () => {
  it('hình tròn mở, P = (1,99; 0): không được nói "thuộc tập và là điểm biên"', () => {
    const { container } = render(<TapMoDong preset="tron-mo" diem={[1.99, 0]} />);
    expect(readout(container)).not.toMatch(/\) thuộc tập và là điểm biên/);
    expect(readout(container)).toMatch(/không thuộc tập và là điểm biên/);
  });
  it('hutVeBien: điểm cách biên < ngưỡng được đưa đúng lên biên, điểm xa biên giữ nguyên', () => {
    for (const T of TAP_MAU) {
      const xa: [number, number] = T.id === 'nua-mat-phang' ? [-1, 1] : [0.5, 0.3];
      expect(hutVeBien(T, xa, 0.02)).toEqual(xa);
    }
    const tron = tap('tron-mo');
    const p = hutVeBien(tron, [1.99, 0], 0.02);
    expect(phanLoaiDiem(tron, p)).toBe('bien');
    expect(tron.thuoc(p)).toBe(false);
    const cn = tap('chu-nhat-nua-mo');
    const q = hutVeBien(cn, [1.995, 0.4], 0.02);
    expect(q[0]).toBe(2);
    expect(q[1]).toBeCloseTo(0.4, 12);
    expect(phanLoaiDiem(cn, q)).toBe('bien');
    expect(phanLoaiDiem(tap('tron-bo-tam'), hutVeBien(tap('tron-bo-tam'), [0.01, -0.005], 0.02))).toBe('bien');
    expect(phanLoaiDiem(tap('nua-mat-phang'), hutVeBien(tap('nua-mat-phang'), [0.3, 0.31], 0.02))).toBe('bien');
  });
  it('điểm trong sát biên (không hút) vẫn là điểm trong với sai số mặc định', () => {
    expect(phanLoaiDiem(tap('tron-dong'), [1.97, 0])).toBe('trong');
  });
});

describe('đạo hàm tồn tại và khả vi (kiểm bằng số)', () => {
  const non = bienDichHam2('sqrt(x^2 + y^2)');
  const gap = bienDichHam2('(x == 0 && y == 0) ? 0 : x*y/sqrt(x^2 + y^2)');
  const song = bienDichHam2('sin(x)*cos(y)');
  it('đỉnh nón: f_x(0; 0) không tồn tại; ở chỗ khác thì tồn tại', () => {
    expect(daoHamRiengTonTaiSo(non, [0, 0], 0)).toBe(false);
    expect(daoHamRiengTonTaiSo(non, [0, 0], 1)).toBe(false);
    expect(daoHamRiengTonTaiSo(non, [0.5, 0], 0)).toBe(true);
    expect(daoHamRiengTonTaiSo(gap, [0, 0], 0)).toBe(true);
  });
  it('khaViSo: nón và xy/√(x² + y²) không khả vi tại gốc; hàm trơn thì khả vi', () => {
    expect(khaViSo(non, [0, 0])).toBe(false);
    expect(khaViSo(gap, [0, 0])).toBe(false);
    expect(khaViSo(non, [0.7, -0.2])).toBe(true);
    expect(khaViSo(song, [0, 0])).toBe(true);
    expect(khaViSo(bienDichHam2('exp(-(x-1)^2 - y^2) + exp(-(x+1)^2 - y^2)'), [1, 0.3])).toBe(true);
  });
});

describe('minh hoạ tại điểm không khả vi', () => {
  it('XapXiTaylor, mặt nón tại gốc: báo không khả vi thay vì một "sai số" vô nghĩa', () => {
    const { container } = render(<XapXiTaylor preset="non" />);
    expect(readout(container)).toMatch(/không khả vi tại P/);
    expect(readout(container)).not.toMatch(/sai số ≈/);
  });
  it('LatCatDaoHamRieng, nón tại gốc: ∂f/∂x không tồn tại', () => {
    const { container } = render(<LatCatDaoHamRieng bieu_thuc="sqrt(x^2 + y^2)" diem={[0, 0]} />);
    expect(readout(container)).toMatch(/∂f\/∂x\(0; 0\) không tồn tại/);
  });
  it('GradientDuongMuc, nón tại gốc: không dùng công thức ∇f·u; D_u f (giới hạn hai phía) không tồn tại', () => {
    const { container } = render(<GradientDuongMuc bieu_thuc="sqrt(x^2 + y^2)" diem={[0, 0]} />);
    expect(readout(container)).toMatch(/không khả vi tại P/);
    expect(readout(container)).toMatch(/D_u f không tồn tại/);
    expect(readout(container)).not.toMatch(/‖∇f‖ ≈/);
  });
  it('GradientDuongMuc, x²y/(x² + y²) tại gốc: không khả vi nhưng D_u f tồn tại, khác ∇f·u = 0', () => {
    const { container } = render(<GradientDuongMuc bieu_thuc="(x == 0 && y == 0) ? 0 : x^2*y/(x^2 + y^2)" diem={[0, 0]} />);
    // θ = 45°: u = (1, 1)/√2, D_u f = u₁²u₂ = 1/(2√2) ≈ 0,354
    expect(readout(container)).toMatch(/không khả vi tại P/);
    expect(readout(container)).toMatch(/D_u f ≈ 0,354/);
  });
});

describe('PhanLoaiDiemDung: A = B = C = 0', () => {
  it('phần bậc hai đồng nhất bằng 0, không phải cặp đường thẳng song song', () => {
    const { container } = render(<PhanLoaiDiemDung A={0} B={0} C={0} />);
    expect(readout(container)).toMatch(/chưa kết luận/);
    expect(readout(container)).not.toMatch(/song song/);
    expect(readout(container)).toMatch(/đồng nhất bằng 0/);
  });
});
