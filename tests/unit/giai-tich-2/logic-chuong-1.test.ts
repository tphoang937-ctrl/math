/**
 * Test cho logic minh hoạ chương 1 của Giải tích 2 (viết trước mã):
 * phân loại điểm đối với một tập trong R², phép chiếu 3D, lưới mặt, đường mức, giới hạn theo đường.
 */
import { describe, expect, it } from 'vitest';
import { TAP_MAU, phanLoaiDiem, quaCauNamTrong, khoangCach } from '../../../src/components/tuong-tac/giai-tich-2/lib/khong-gian';
import {
  phepChieu,
  luoiMat,
  manhMat,
  duongMuc,
  cacMuc,
  bienDichHam2,
} from '../../../src/components/tuong-tac/giai-tich-2/lib/mat-cong';
import {
  DUONG_TIEN,
  HAM_GIOI_HAN,
  diemTrenDuong,
  gioiHanDocDuong,
  ketLuanGioiHan,
  tenDuong,
} from '../../../src/components/tuong-tac/giai-tich-2/lib/gioi-han';

const tap = (id: string) => TAP_MAU.find((t) => t.id === id)!;

describe('khoảng cách Euclid', () => {
  it('d((0,0),(3,4)) = 5 và đối xứng', () => {
    expect(khoangCach([0, 0], [3, 4])).toBeCloseTo(5, 12);
    expect(khoangCach([1, -2], [-2, 2])).toBeCloseTo(khoangCach([-2, 2], [1, -2]), 12);
  });
});

describe('phân loại điểm: điểm trong, điểm biên, điểm ngoài', () => {
  it('hình tròn mở x² + y² < 4', () => {
    const D = tap('tron-mo');
    expect(phanLoaiDiem(D, [0, 0])).toBe('trong');
    expect(phanLoaiDiem(D, [2, 0])).toBe('bien');
    expect(D.thuoc([2, 0])).toBe(false);
    expect(phanLoaiDiem(D, [0, 3])).toBe('ngoai');
  });
  it('hình tròn đóng chứa điểm biên', () => {
    const D = tap('tron-dong');
    expect(D.thuoc([0, -2])).toBe(true);
    expect(phanLoaiDiem(D, [0, -2])).toBe('bien');
  });
  it('hình tròn bỏ tâm: gốc toạ độ là điểm biên dù không thuộc tập', () => {
    const D = tap('tron-bo-tam');
    expect(D.thuoc([0, 0])).toBe(false);
    expect(phanLoaiDiem(D, [0, 0])).toBe('bien');
    expect(phanLoaiDiem(D, [1, 0])).toBe('trong');
  });
  it('hình chữ nhật nửa mở: có điểm biên thuộc tập và điểm biên không thuộc tập', () => {
    const D = tap('chu-nhat-nua-mo');
    // −2 < x ≤ 2, −1 ≤ y < 1
    expect(D.thuoc([2, 0])).toBe(true);
    expect(D.thuoc([-2, 0])).toBe(false);
    expect(D.thuoc([0, -1])).toBe(true);
    expect(D.thuoc([0, 1])).toBe(false);
    expect(phanLoaiDiem(D, [2, 0])).toBe('bien');
    expect(phanLoaiDiem(D, [-2, 0])).toBe('bien');
    expect(D.mo).toBe(false);
    expect(D.dong).toBe(false);
  });
  it('nửa mặt phẳng đóng y ≥ x là tập đóng, không bị chặn', () => {
    const D = tap('nua-mat-phang');
    expect(D.thuoc([1, 1])).toBe(true);
    expect(phanLoaiDiem(D, [1, 1])).toBe('bien');
    expect(phanLoaiDiem(D, [0, 2])).toBe('trong');
    expect(D.dong).toBe(true);
    expect(D.biChan).toBe(false);
  });
  it('quả cầu B(p, r) nằm trọn trong tập khi và chỉ khi r ≤ khoảng cách tới biên (với p thuộc phần trong)', () => {
    const D = tap('tron-mo');
    expect(quaCauNamTrong(D, [1, 0], 0.9)).toBe(true);
    expect(quaCauNamTrong(D, [1, 0], 1.1)).toBe(false);
    expect(quaCauNamTrong(D, [2, 0], 0.01)).toBe(false);
    expect(quaCauNamTrong(D, [3, 0], 0.5)).toBe(false);
  });
});

describe('phép chiếu 3D trực giao', () => {
  it('nhìn thẳng từ trên xuống (nghiêng 90°) thì màn hình trùng mặt phẳng Oxy', () => {
    const P = phepChieu(0, Math.PI / 2);
    const [u, v] = P(1, 2, 5);
    expect(u).toBeCloseTo(1, 12);
    expect(v).toBeCloseTo(2, 12);
  });
  it('nhìn ngang (nghiêng 0) thì trục đứng màn hình là z', () => {
    const P = phepChieu(0, 0);
    const [u, v] = P(1, 7, 3);
    expect(u).toBeCloseTo(1, 12);
    expect(v).toBeCloseTo(3, 12);
  });
  it('phép chiếu giữ khoảng cách (phép quay) khi tính cả độ sâu', () => {
    const P = phepChieu(0.7, 0.4);
    const a = P(1, 2, 3);
    const b = P(-1, 0, 2);
    const d3 = Math.hypot(2, 2, 1);
    expect(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])).toBeCloseTo(d3, 10);
  });
});

describe('lưới mặt và mảnh mặt', () => {
  it('lưới (n+1)×(n+1) giá trị, tìm được zMin, zMax', () => {
    const f = bienDichHam2('x^2 + y^2');
    const L = luoiMat(f, [-1, 1], [-1, 1], 4);
    expect(L.z.length).toBe(5);
    expect(L.z[0]!.length).toBe(5);
    expect(L.zMin).toBeCloseTo(0, 12);
    expect(L.zMax).toBeCloseTo(2, 12);
  });
  it('bỏ qua giá trị không xác định khi tìm zMin, zMax', () => {
    const f = bienDichHam2('1/(x^2 + y^2)');
    const L = luoiMat(f, [-1, 1], [-1, 1], 2);
    expect(Number.isFinite(L.zMin)).toBe(true);
    expect(L.zMax).toBeCloseTo(1, 12);
  });
  it('mảnh mặt được xếp từ xa tới gần (thuật toán hoạ sĩ)', () => {
    const f = bienDichHam2('0*x');
    const L = luoiMat(f, [-1, 1], [-1, 1], 4);
    const ms = manhMat(L, phepChieu(0.5, 0.5));
    expect(ms.length).toBe(16);
    for (let i = 1; i < ms.length; i++) expect(ms[i - 1]!.sau).toBeGreaterThanOrEqual(ms[i]!.sau);
  });
});

describe('đường mức (marching squares)', () => {
  it('đường mức f = 1 của x² + y² nằm sát đường tròn bán kính 1', () => {
    const f = bienDichHam2('x^2 + y^2');
    const L = luoiMat(f, [-2, 2], [-2, 2], 40);
    const segs = duongMuc(L, 1);
    expect(segs.length).toBeGreaterThan(20);
    for (const [a, b] of segs) {
      expect(Math.hypot(a[0], a[1])).toBeCloseTo(1, 1);
      expect(Math.hypot(b[0], b[1])).toBeCloseTo(1, 1);
    }
  });
  it('mức nằm ngoài tập giá trị thì không có đường mức', () => {
    const f = bienDichHam2('x^2 + y^2');
    const L = luoiMat(f, [-1, 1], [-1, 1], 10);
    expect(duongMuc(L, -1)).toEqual([]);
  });
  it('đường mức của hàm tuyến tính x + y = 0 là đường thẳng y = −x', () => {
    const f = bienDichHam2('x + y');
    const L = luoiMat(f, [-1, 1], [-1, 1], 10);
    const segs = duongMuc(L, 0.05);
    for (const [a, b] of segs) {
      expect(a[0] + a[1]).toBeCloseTo(0.05, 10);
      expect(b[0] + b[1]).toBeCloseTo(0.05, 10);
    }
  });
  it('các mức chia đều, không chứa hai đầu mút', () => {
    expect(cacMuc(0, 10, 4)).toEqual([2, 4, 6, 8]);
  });
});

describe('giới hạn dọc theo đường tiến về gốc', () => {
  const ham = (id: string) => HAM_GIOI_HAN.find((h) => h.id === id)!;
  const duong = (id: string) => DUONG_TIEN.find((d) => d.id === id)!;
  it('điểm trên các đường: y = kx, y = kx², x = ky²', () => {
    expect(diemTrenDuong(duong('thang'), 2, 0.5)).toEqual([0.5, 1]);
    expect(diemTrenDuong(duong('parabol'), 2, 0.5)).toEqual([0.5, 0.5]);
    expect(diemTrenDuong(duong('parabol-ngang'), 3, 0.5)).toEqual([0.75, 0.5]);
  });
  it('2xy/(x² + y²) dọc y = kx có giới hạn 2k/(1 + k²)', () => {
    const f = bienDichHam2(ham('2xy').bieuThuc);
    for (const k of [0, 1, -0.5, 3]) {
      expect(gioiHanDocDuong(f, duong('thang'), k)).toBeCloseTo((2 * k) / (1 + k * k), 6);
    }
  });
  it('xy²/(x² + y⁴): dọc mọi đường thẳng → 0, dọc x = ky² → k/(1 + k²)', () => {
    const f = bienDichHam2(ham('xy2').bieuThuc);
    expect(gioiHanDocDuong(f, duong('thang'), 5)).toBeCloseTo(0, 3);
    expect(gioiHanDocDuong(f, duong('parabol-ngang'), 1)).toBeCloseTo(0.5, 6);
  });
  it('x²y/(x² + y²) dọc mọi đường → 0 (giới hạn tồn tại, bằng 0)', () => {
    const f = bienDichHam2(ham('x2y').bieuThuc);
    expect(gioiHanDocDuong(f, duong('thang'), 2)).toBeCloseTo(0, 3);
    expect(gioiHanDocDuong(f, duong('parabol'), -1)).toBeCloseTo(0, 3);
    expect(ham('x2y').gioiHan).toBe(0);
    expect(ham('2xy').gioiHan).toBeNull();
  });
  it('kết luận: hai đường cho hai giá trị khác nhau thì giới hạn không tồn tại', () => {
    expect(ketLuanGioiHan([0, 1])).toBe('khong-ton-tai');
    expect(ketLuanGioiHan([0.5, 0.5000000001])).toBe('chua-ket-luan');
    expect(ketLuanGioiHan([0.5])).toBe('chua-ket-luan');
  });
  it('tên đường gọn: y = x, y = −2x, y = 0, x = 0,5y²', () => {
    expect(tenDuong(duong('thang'), 1)).toBe('đường thẳng y = x');
    expect(tenDuong(duong('thang'), -2)).toBe('đường thẳng y = −2x');
    expect(tenDuong(duong('thang'), 0)).toBe('đường thẳng y = 0');
    expect(tenDuong(duong('parabol'), -1)).toBe('parabol y = −x²');
    expect(tenDuong(duong('parabol-ngang'), 0.5)).toBe('parabol x = 0,5y²');
  });
});
