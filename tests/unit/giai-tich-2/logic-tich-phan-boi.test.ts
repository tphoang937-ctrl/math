/**
 * Test cho logic minh hoạ chương Tích phân bội của Giải tích 2 (viết trước mã):
 * tích phân Simpson, tích phân lặp, tổng Riemann hai chiều, miền mẫu với cận theo hai thứ tự,
 * phép đổi biến (Jacobian, diện tích ảnh của ô lưới), tích phân Gauss trên hình tròn/hình vuông,
 * khối lượng vật thể tròn xoay theo lát ngang và theo ống trụ.
 */
import { describe, expect, it } from 'vitest';
import { bienDichHam2 } from '../../../src/components/tuong-tac/giai-tich-2/lib/mat-cong';
import {
  simpson,
  tichPhanLap,
  MIEN_MAU,
  tichPhanKep,
  tongRiemann2D,
  trongTam,
  PHEP_DOI_BIEN,
  jacobianSo,
  dienTichAnhO,
  gaussHinhTron,
  gaussHinhVuong,
  VAT_THE_MAU,
  MAT_DO_KHOI,
  khoiLuongVatThe,
  khoiLuongDenZ,
  khoiLuongDenR,
  latCatZ,
} from '../../../src/components/tuong-tac/giai-tich-2/lib/tich-phan-boi';

const mien = (id: string) => MIEN_MAU.find((m) => m.id === id)!;

describe('Simpson và tích phân lặp', () => {
  it('∫₀^π sin x dx = 2', () => {
    expect(simpson(Math.sin, 0, Math.PI, 100)).toBeCloseTo(2, 7);
  });
  it('∫₀¹∫₀ˣ xy dy dx = 1/8 (cận trong phụ thuộc biến ngoài)', () => {
    expect(tichPhanLap((x, y) => x * y, 0, 1, () => 0, (x) => x)).toBeCloseTo(1 / 8, 8);
  });
});

describe('miền mẫu: cận theo hai thứ tự cho cùng một giá trị', () => {
  const f = bienDichHam2('x*y + 1');
  for (const m of MIEN_MAU) {
    it(`${m.id}: dy dx và dx dy khớp nhau`, () => {
      const a = tichPhanKep(f, m, 'dy-dx');
      const b = tichPhanKep(f, m, 'dx-dy');
      expect(a).toBeCloseTo(b, 4);
    });
  }
  it('giá trị đúng trên từng miền', () => {
    expect(tichPhanKep(bienDichHam2('x*y'), mien('chu-nhat'), 'dy-dx')).toBeCloseTo(1, 8); // [0;2]×[0;1]
    expect(tichPhanKep(bienDichHam2('x*y'), mien('tam-giac'), 'dy-dx')).toBeCloseTo(1 / 8, 8); // 0 ≤ y ≤ x ≤ 1
    expect(tichPhanKep(() => 1, mien('parabol'), 'dy-dx')).toBeCloseTo(1 / 6, 8); // x² ≤ y ≤ x
    expect(tichPhanKep(bienDichHam2('x^2 + y^2'), mien('hinh-tron'), 'dy-dx')).toBeCloseTo(Math.PI / 2, 3);
  });
  it('hàm thuộc miền khớp với cận', () => {
    const p = mien('parabol');
    expect(p.thuoc(0.5, 0.3)).toBe(true);
    expect(p.thuoc(0.5, 0.2)).toBe(false);
    expect(p.thuoc(0.5, 0.6)).toBe(false);
  });
});

describe('tổng Riemann hai chiều', () => {
  it('hình chữ nhật, f = xy, điểm giữa: đúng tuyệt đối với hàm song tuyến tính', () => {
    const r = tongRiemann2D(bienDichHam2('x*y'), mien('chu-nhat'), 7, 'giua');
    expect(r.tong).toBeCloseTo(1, 10);
    expect(r.o.length).toBe(49);
  });
  it('điểm góc dưới trái cho tổng dưới với hàm tăng; sai số giảm khi lưới mịn', () => {
    const f = bienDichHam2('x*y');
    const r4 = tongRiemann2D(f, mien('chu-nhat'), 4, 'goc');
    const r16 = tongRiemann2D(f, mien('chu-nhat'), 16, 'goc');
    expect(r4.tong).toBeLessThan(1);
    expect(Math.abs(r16.tong - 1)).toBeLessThan(Math.abs(r4.tong - 1));
  });
  it('miền không phải hình chữ nhật: chỉ lấy ô có điểm mẫu trong D, tổng tiến tới tích phân', () => {
    const r = tongRiemann2D(bienDichHam2('x*y'), mien('tam-giac'), 60, 'giua');
    expect(r.tong).toBeCloseTo(1 / 8, 2);
    expect(r.o.length).toBeLessThan(60 * 60);
  });
});

describe('khối lượng và trọng tâm bản phẳng', () => {
  it('tam giác 0 ≤ y ≤ x ≤ 1, mật độ 1: m = 1/2, trọng tâm (2/3; 1/3)', () => {
    const t = trongTam(() => 1, mien('tam-giac'));
    expect(t.m).toBeCloseTo(0.5, 6);
    expect(t.x).toBeCloseTo(2 / 3, 6);
    expect(t.y).toBeCloseTo(1 / 3, 6);
  });
  it('mật độ x: trọng tâm lệch về phía x lớn', () => {
    const t = trongTam((x) => x, mien('tam-giac'));
    expect(t.m).toBeCloseTo(1 / 3, 6);
    expect(t.x).toBeCloseTo(3 / 4, 6);
    expect(t.y).toBeCloseTo(3 / 8, 6);
  });
});

describe('phép đổi biến: Jacobian là hệ số co giãn diện tích', () => {
  const T = (id: string) => PHEP_DOI_BIEN.find((p) => p.id === id)!;
  it('toạ độ cực: J = r', () => {
    expect(jacobianSo(T('cuc').T, 1.5, 0.7)).toBeCloseTo(1.5, 6);
    expect(T('cuc').J(1.5, 0.7)).toBeCloseTo(1.5, 12);
  });
  it('mọi phép mẫu: J giải tích khớp J số', () => {
    for (const p of PHEP_DOI_BIEN) {
      const u = (p.u[0] + p.u[1]) / 2 + 0.013;
      const v = (p.v[0] + p.v[1]) / 2 + 0.007;
      expect(jacobianSo(p.T, u, v)).toBeCloseTo(p.J(u, v), 4);
    }
  });
  it('ô cực [1; 1,1] × [0; 0,1] có diện tích (1,1² − 1)·0,1/2 = 0,0105', () => {
    expect(dienTichAnhO(T('cuc').T, [1, 0], [0.1, 0.1])).toBeCloseTo(0.0105, 8);
  });
  it('phép tuyến tính x = 2u − v, y = u + v nhân diện tích lên |J| = 3', () => {
    expect(T('tuyen-tinh').J(0.3, 0.4)).toBeCloseTo(3, 12);
    expect(dienTichAnhO(T('tuyen-tinh').T, [0.2, 0.1], [0.5, 0.25])).toBeCloseTo(3 * 0.125, 10);
  });
  it('u = y/x, v = x/y²: ảnh của ô nhỏ có diện tích ≈ |J| Δu Δv, tỉ số → 1 khi ô nhỏ dần', () => {
    const p = T('thuong');
    const tiSo = (h: number) => dienTichAnhO(p.T, [2, 0.5], [h, h]) / (Math.abs(p.J(2, 0.5)) * h * h);
    expect(Math.abs(tiSo(0.01) - 1)).toBeLessThan(Math.abs(tiSo(0.2) - 1));
    expect(tiSo(0.001)).toBeCloseTo(1, 2);
  });
});

describe('tích phân Gauss: chuẩn hoá phân phối chuẩn', () => {
  it('hình tròn bán kính R: π(1 − e^(−R²))', () => {
    expect(gaussHinhTron(1)).toBeCloseTo(Math.PI * (1 - Math.exp(-1)), 12);
  });
  it('hình vuông [−R; R]² bị kẹp giữa hai hình tròn bán kính R và R√2', () => {
    for (const R of [0.5, 1, 2]) {
      const v = gaussHinhVuong(R);
      expect(v).toBeGreaterThan(gaussHinhTron(R));
      expect(v).toBeLessThan(gaussHinhTron(R * Math.SQRT2));
    }
  });
  it('R lớn: cả hai tiến tới π, nên ∫ e^(−x²) dx trên ℝ bằng √π', () => {
    expect(gaussHinhVuong(5)).toBeCloseTo(Math.PI, 8);
    expect(gaussHinhTron(5)).toBeCloseTo(Math.PI, 8);
  });
});

describe('vật thể tròn xoay: khối lượng theo toạ độ trụ', () => {
  const V = (id: string) => VAT_THE_MAU.find((v) => v.id === id)!;
  const rho = (id: string) => MAT_DO_KHOI.find((d) => d.id === id)!.rho;
  it('hai mặt nón r ≤ z ≤ 6 − r: thể tích 18π, khối lượng với ρ = r² là 48,6π', () => {
    expect(khoiLuongVatThe(V('hai-non'), rho('mot'))).toBeCloseTo(18 * Math.PI, 6);
    expect(khoiLuongVatThe(V('hai-non'), rho('r2'))).toBeCloseTo(48.6 * Math.PI, 5);
  });
  it('hai paraboloid r² ≤ z ≤ 8 − r²: thể tích 16π', () => {
    expect(khoiLuongVatThe(V('hai-paraboloid'), rho('mot'))).toBeCloseTo(16 * Math.PI, 6);
  });
  it('quả cầu bán kính 2: 32π/3', () => {
    expect(khoiLuongVatThe(V('cau'), rho('mot'))).toBeCloseTo((32 * Math.PI) / 3, 3);
  });
  it('lát ngang z = 3 của hai mặt nón là hình tròn bán kính 3: diện tích 9π', () => {
    expect(latCatZ(V('hai-non'), rho('mot'), 3)).toBeCloseTo(9 * Math.PI, 2);
    expect(latCatZ(V('hai-non'), rho('mot'), 1)).toBeCloseTo(Math.PI, 2);
  });
  it('cộng dồn lát ngang hay ống trụ đều về cùng tổng khối lượng', () => {
    for (const v of VAT_THE_MAU) {
      for (const d of MAT_DO_KHOI) {
        const M = khoiLuongVatThe(v, d.rho);
        expect(khoiLuongDenZ(v, d.rho, v.z[1]) / M).toBeCloseTo(1, 2);
        expect(khoiLuongDenR(v, d.rho, v.R) / M).toBeCloseTo(1, 6);
      }
    }
  });
  it('nửa dưới của hai mặt nón (z ≤ 3) chứa nửa thể tích (đối xứng qua z = 3)', () => {
    expect(khoiLuongDenZ(V('hai-non'), rho('mot'), 3) / (18 * Math.PI)).toBeCloseTo(0.5, 2);
  });
});
