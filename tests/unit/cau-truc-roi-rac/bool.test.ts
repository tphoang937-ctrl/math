import { describe, expect, it } from 'vitest';
import { parse } from '../../../src/components/tuong-tac/cau-truc-roi-rac/lib/logic';
import {
  bangGiaTri,
  maGray,
  oKarnaugh,
  oCua,
  nguyenToCot,
  cotYeu,
  phuToiThieu,
  vietHangTu,
  vietTong,
  dungMach,
  tinhMach,
  demCong,
  type HangTu,
} from '../../../src/components/tuong-tac/cau-truc-roi-rac/lib/bool';

const XYZT = ['x', 'y', 'z', 't'];
const ten = (hs: HangTu[], bien = XYZT) => hs.map((h) => vietHangTu(h, bien)).sort();

describe('bảng giá trị và từ tối tiểu', () => {
  it('chỉ số từ tối tiểu: biến đầu là bit cao nhất', () => {
    expect(bangGiaTri("x'", ['x', 'y', 'z'])).toEqual([0, 1, 2, 3]);
    expect(bangGiaTri("xyz + xyz' + x'yz + x'yz'", ['x', 'y', 'z'])).toEqual([2, 3, 6, 7]);
  });
  it('biểu thức có nhân ngầm, phủ định hậu tố và ngoặc', () => {
    expect(bangGiaTri("z'(xy' + yt) + y(xz' + x'z)", XYZT)).toEqual([5, 6, 7, 8, 9, 12, 13]);
    expect(bangGiaTri("(x'y' + xy)(z' + t) + z(xt + y't') + yz't'", XYZT)).toEqual([0, 1, 2, 3, 4, 10, 11, 12, 13, 15]);
  });
});

describe('bìa Karnaugh', () => {
  it('mã Gray: hai ô kề nhau khác đúng một bit', () => {
    expect(maGray(1)).toEqual([0, 1]);
    expect(maGray(2)).toEqual([0, 1, 3, 2]);
  });
  it('vị trí ô ứng với từ tối tiểu', () => {
    // n = 4: hàng xy, cột zt theo mã Gray
    expect(oKarnaugh(4, 2, 3)).toBe(0b1110);
    expect(oKarnaugh(3, 1, 2)).toBe(0b111);
    expect(oKarnaugh(2, 1, 0)).toBe(0b10);
  });
});

describe('nguyên tố cốt yếu và phủ tối tiểu', () => {
  const m2324 = [5, 6, 7, 8, 9, 12, 13];
  it('tìm mọi nguyên tố cốt (Quine–McCluskey)', () => {
    expect(ten(nguyenToCot(m2324, 4))).toEqual(["x'yt", "x'yz", "xz'", "yz't"].sort());
  });
  it('nguyên tố cốt yếu', () => {
    expect(ten(cotYeu(m2324, nguyenToCot(m2324, 4), 4))).toEqual(["x'yz", "xz'"].sort());
  });
  it('mọi phủ tối tiểu (ít hạng tử nhất, rồi ít chữ nhất)', () => {
    const phu = phuToiThieu(m2324, 4).map((p) => ten(p).join(' + ')).sort();
    expect(phu).toEqual(["x'yt + x'yz + xz'", "x'yz + xz' + yz't"]);
    expect(phuToiThieu([0, 1, 2, 3, 4, 10, 11, 12, 13, 15], 4).map((p) => ten(p))).toEqual([["x'y'", 'xyt', "y'z", "yz't'"]]);
  });
  it('hàm vòng: không có nguyên tố cốt yếu, hai phủ tối tiểu', () => {
    const m = [0, 1, 2, 5, 6, 7];
    const P = nguyenToCot(m, 3);
    expect(P.length).toBe(6);
    expect(cotYeu(m, P, 3)).toEqual([]);
    expect(phuToiThieu(m, 3).map((p) => ten(p, ['x', 'y', 'z']).join(' + ')).sort()).toEqual(["x'y' + xz + yz'", "x'z' + xy + y'z"]);
  });
  it('dùng ô không quan tâm', () => {
    const phu = phuToiThieu([1, 3, 7, 11, 15], 4, [0, 2, 5]).map((p) => ten(p).join(' + ')).sort();
    expect(phu).toEqual(["x't + zt", "x'y' + zt"]);
    expect(phuToiThieu([1, 3, 7, 11, 15], 4).map((p) => ten(p).join(' + '))).toEqual(["x'y't + zt"]);
  });
  it('hàm hằng', () => {
    expect(phuToiThieu([], 3)).toEqual([[]]);
    expect(vietTong(phuToiThieu([], 3)[0]!, ['x', 'y', 'z'])).toBe('0');
    expect(vietTong(phuToiThieu([0, 1, 2, 3], 2)[0]!, ['x', 'y'])).toBe('1');
  });
  it('ô do một hạng tử phủ', () => {
    const P = nguyenToCot(m2324, 4);
    const xz = P.find((h) => vietHangTu(h, XYZT) === "xz'")!;
    expect(oCua(xz, 4)).toEqual([8, 9, 12, 13]);
  });
});

describe('viết hạng tử', () => {
  it('kiểu Boole và LaTeX', () => {
    const h: HangTu = { mask: 0b1011, gia_tri: 0b0010 };
    expect(vietHangTu(h, XYZT)).toBe("x'zt'");
    expect(vietHangTu(h, XYZT, 'latex')).toBe('\\overline{x}z\\overline{t}');
  });
});

describe('mạch logic', () => {
  it('đếm cổng và tính giá trị đầu ra', () => {
    const e = parse("x'y + xy");
    expect(demCong(e)).toBe(4);
    const m = dungMach(e);
    const ra = (x: boolean, y: boolean) => tinhMach(m, { x, y })[m.ra];
    expect([ra(false, false), ra(false, true), ra(true, false), ra(true, true)]).toEqual([false, true, false, true]);
    expect(demCong(parse('y'))).toBe(0);
  });
  it('gộp phép toán cùng loại thành một cổng nhiều đầu vào', () => {
    const m = dungMach(parse('xyz + t'));
    const and = m.nut.find((n) => n.loai === 'and')!;
    expect(and.vao.length).toBe(3);
    expect(demCong(parse('xyz + t'))).toBe(2);
  });
});
