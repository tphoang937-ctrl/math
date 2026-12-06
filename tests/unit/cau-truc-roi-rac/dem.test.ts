import { describe, expect, it } from 'vitest';
import {
  giaiThua,
  chinhHop,
  toHop,
  toHopLap,
  hoanViLap,
  demNghiem,
  demNghiemBuTru,
  soToanAnh,
  soMatThuTu,
  dirichlet,
  cayLuaChon,
  bangDuongDi,
  duongNgauNhien,
  maHoaSaoVach,
  giaiMaSaoVach,
  boiSoDem,
  tongBuTru,
  phanBoDeu,
} from '../../../src/components/tuong-tac/cau-truc-roi-rac/lib/dem';

describe('giai thừa, chỉnh hợp, tổ hợp', () => {
  it('giá trị cơ bản', () => {
    expect([0, 1, 5, 10].map(giaiThua)).toEqual([1, 1, 120, 3628800]);
    expect(chinhHop(20, 4)).toBe(116280);
    expect(chinhHop(3, 2)).toBe(6);
    expect(chinhHop(3, 4)).toBe(0);
    expect(toHop(12, 6)).toBe(924);
    expect(toHop(10, 4)).toBe(210);
    expect(toHop(29, 9)).toBe(10015005);
    expect(toHop(5, -1)).toBe(0);
    expect(toHop(5, 6)).toBe(0);
  });
  it('đối xứng và hằng đẳng thức Pascal', () => {
    for (let n = 1; n <= 20; n++)
      for (let k = 1; k < n; k++) {
        expect(toHop(n, k)).toBe(toHop(n, n - k));
        expect(toHop(n, k)).toBe(toHop(n - 1, k - 1) + toHop(n - 1, k));
      }
  });
  it('A = C · k!', () => {
    expect(chinhHop(9, 4)).toBe(toHop(9, 4) * giaiThua(4));
  });
});

describe('tổ hợp lặp, hoán vị lặp', () => {
  it('tổ hợp lặp chập k của n loại = C(n+k−1, k)', () => {
    expect(toHopLap(3, 2)).toBe(6);
    expect(toHopLap(10, 20)).toBe(toHop(29, 20));
    expect(toHopLap(5, 15)).toBe(3876);
  });
  it('hoán vị lặp (số xâu khác nhau)', () => {
    expect(hoanViLap([1, 4, 4, 2])).toBe(34650); // MISSISSIPPI
    expect(hoanViLap([3, 3])).toBe(20);
  });
});

describe('đếm nghiệm nguyên của x1 + … + xk = n', () => {
  it('không ràng buộc: khớp tổ hợp lặp', () => {
    expect(demNghiem(15, [0, 0, 0, 0, 0])).toBe(3876);
    expect(demNghiem(20, Array(10).fill(0))).toBe(10015005);
  });
  it('cận dưới', () => {
    expect(demNghiem(11, [2, 0, 0, 0])).toBe(220);
    expect(demNghiem(20, [6, 3, 9, -2])).toBe(35);
    expect(demNghiem(20, Array(10).fill(1))).toBe(92378);
  });
  it('cận trên', () => {
    expect(demNghiem(11, [2, 0, 0, 0], [null, null, 1, null])).toBe(100);
    expect(demNghiem(15, [0, 0, 0, 0, 0], [null, 4, null, null, null])).toBe(2875);
    expect(demNghiem(10, [0, 0, 0], [2, 4, 6])).toBe(6);
    expect(demNghiem(12, [0, 0, 0], [3, 2, 5])).toBe(0);
    expect(demNghiem(20, [0, 2, 5, 0], [3, null, null, null])).toBe(340);
  });
  it('công thức bù trừ cho cùng kết quả với đếm trực tiếp', () => {
    const cases: [number, number[], (number | null)[]][] = [
      [10, [0, 0, 0], [2, 4, 6]],
      [12, [0, 0, 0], [3, 2, 5]],
      [17, [1, 0, 2, 0], [5, 6, null, 4]],
      [9, [0, 0, 0, 0], [3, 3, 3, 3]],
    ];
    for (const [n, d, t] of cases) {
      const r = demNghiemBuTru(n, d, t);
      expect(r.ketQua).toBe(demNghiem(n, d, t));
      expect(r.so_hang.length).toBe(2 ** t.filter((x) => x !== null).length);
    }
  });
});

describe('bù trừ: toàn ánh, mất thứ tự', () => {
  it('số toàn ánh', () => {
    expect(soToanAnh(4, 3)).toBe(36);
    expect(soToanAnh(3, 3)).toBe(6);
    expect(soToanAnh(2, 3)).toBe(0);
    expect(soToanAnh(5, 2)).toBe(30);
  });
  it('số toàn ánh khớp với đếm trực tiếp mọi ánh xạ', () => {
    for (const [m, n] of [[4, 2], [4, 3], [5, 3], [3, 1]] as const) {
      let dem = 0;
      for (let code = 0; code < n ** m; code++) {
        const anh = new Set<number>();
        let c = code;
        for (let i = 0; i < m; i++) {
          anh.add(c % n);
          c = Math.floor(c / n);
        }
        if (anh.size === n) dem++;
      }
      expect(soToanAnh(m, n)).toBe(dem);
    }
  });
  it('số hoán vị không có điểm cố định', () => {
    expect([1, 2, 3, 4, 5, 6].map(soMatThuTu)).toEqual([0, 1, 2, 9, 44, 265]);
  });
  it('ba tập: tổng bù trừ', () => {
    // 1876 Pascal, 999 Fortran, 345 C; cặp 876, 232, 290; ba 189
    expect(tongBuTru([1876, 999, 345], [876, 232, 290], 189)).toBe(2011);
  });
});

describe('nguyên lý Dirichlet', () => {
  it('⌈N/k⌉', () => {
    expect(dirichlet(13, 12)).toBe(2);
    expect(dirichlet(100, 12)).toBe(9);
    expect(dirichlet(12, 12)).toBe(1);
  });
  it('phân bố đều nhất đạt đúng ⌈N/k⌉', () => {
    expect(phanBoDeu(10, 4)).toEqual([3, 3, 2, 2]);
    expect(Math.max(...phanBoDeu(100, 12))).toBe(9);
    expect(phanBoDeu(7, 3).reduce((a, b) => a + b, 0)).toBe(7);
  });
});

describe('cây lựa chọn', () => {
  it('tự do: số lá là tích', () => {
    const la = cayLuaChon({ cac_buoc: [3, 2] });
    expect(la.length).toBe(6);
    expect(la[0]).toEqual([0, 0]);
    expect(la[5]).toEqual([2, 1]);
  });
  it('không lặp: chỉnh hợp', () => {
    const la = cayLuaChon({ khong_lap: 4, so_buoc: 3 });
    expect(la.length).toBe(24);
    expect(la.every((t) => new Set(t).size === t.length)).toBe(true);
  });
});

describe('đường đi trên lưới', () => {
  it('bảng số đường đi là tam giác Pascal', () => {
    const b = bangDuongDi(3, 3);
    expect(b[3]![3]).toBe(20);
    expect(b[2]![1]).toBe(3);
  });
  it('điểm cấm làm giảm số đường', () => {
    const b = bangDuongDi(2, 2, [[1, 1]]);
    expect(b[2]![2]).toBe(2);
    expect(b[1]![1]).toBe(0);
  });
  /** đi theo xâu bước, trả về các điểm đã qua (kể cả gốc) */
  const diQua = (s: string) => {
    const pts: [number, number][] = [[0, 0]];
    for (const c of s) {
      const [x, y] = pts[pts.length - 1]!;
      pts.push(c === '→' ? [x + 1, y] : [x, y + 1]);
    }
    return pts;
  };
  it('đường ngẫu nhiên: chỉ có một đường hợp lệ thì luôn ra đúng đường đó (không báo nhầm là không có)', () => {
    const cam: [number, number][] = [[0, 1], [2, 1]];
    for (const r of [0, 0.3, 0.7, 0.999]) expect(duongNgauNhien(2, 2, cam, null, () => r)).toBe('→↑↑→');
  });
  it('đường ngẫu nhiên: không có đường nào thì trả về xâu rỗng', () => {
    expect(duongNgauNhien(2, 2, [[1, 0], [0, 1]], null, Math.random)).toBe('');
    expect(duongNgauNhien(2, 2, [[1, 1]], [1, 1], Math.random)).toBe('');
  });
  it('đường ngẫu nhiên: luôn tránh điểm cấm, đi qua điểm bắt buộc, đủ bước; lấy được mọi đường', () => {
    const cam: [number, number][] = [[2, 1]];
    const thay = new Set<string>();
    let seed = 1;
    const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    for (let k = 0; k < 400; k++) {
      const s = duongNgauNhien(4, 3, cam, [1, 2], rand);
      const pts = diQua(s);
      expect(s.length).toBe(7);
      expect(pts[pts.length - 1]).toEqual([4, 3]);
      expect(pts.some(([x, y]) => x === 1 && y === 2)).toBe(true);
      expect(pts.some(([x, y]) => x === 2 && y === 1)).toBe(false);
      thay.add(s);
    }
    // số đường qua (1, 2) tránh (2, 1): C(3,1) · C(4,1) = 12 (đoạn đầu không chạm (2, 1))
    expect(thay.size).toBe(12);
  });
});

describe('mã hoá sao và vạch', () => {
  it('hai chiều', () => {
    expect(maHoaSaoVach([2, 0, 3])).toBe('**||***');
    expect(giaiMaSaoVach('**||***')).toEqual([2, 0, 3]);
    expect(giaiMaSaoVach('|*|')).toEqual([0, 1, 0]);
  });
});

describe('bội số đếm trong bù trừ', () => {
  it('phần tử thuộc r tập được đếm 1 lần sau đủ các bước', () => {
    for (let r = 1; r <= 5; r++) expect(boiSoDem(r, r)).toBe(1);
    expect(boiSoDem(3, 1)).toBe(3);
    expect(boiSoDem(3, 2)).toBe(0);
    expect(boiSoDem(2, 1)).toBe(2);
    expect(boiSoDem(0, 3)).toBe(0);
  });
});
