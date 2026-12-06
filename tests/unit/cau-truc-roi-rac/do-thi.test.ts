import { describe, expect, it } from 'vitest';
import {
  taoDoThi,
  bac,
  bacVao,
  bacRa,
  laDonDoThi,
  maTranKe,
  maTranLienThuoc,
  danhSachKe,
  duyetBFS,
  duyetDFS,
  thanhPhanLienThong,
  laLienThong,
  lienThongManh,
  cau,
  dinhKhop,
  dayBacCoDoThi,
  dangCau,
  phanLoaiEuler,
  timEuler,
  timChuTrinhHamilton,
  timDuongHamilton,
  kiemTraDirac,
  kiemTraOre,
  docDanhSachCanh,
  doThiDayDu,
  doThiHaiPhiaDayDu,
  doThiVong,
  doThiBanhXe,
  doThiLapPhuong,
} from '../../../src/components/tuong-tac/cau-truc-roi-rac/lib/do-thi';

// Đồ thị 5 đỉnh trong một câu Thực chiến về chu trình Hamilton.
const G_HAM = taoDoThi(['1', '2', '3', '4', '5'], [
  ['1', '2'], ['1', '5'], ['1', '3'], ['1', '4'], ['3', '5'], ['3', '4'], ['5', '2'], ['5', '4'], ['2', '4'],
]);
// Đa đồ thị có trọng số: hai cạnh A–B (1 và 3), hai cạnh B–D (4 và 2).
const G_DA = taoDoThi(['A', 'B', 'C', 'D'], [
  ['A', 'B', 1], ['A', 'B', 3], ['A', 'C', 6], ['B', 'C', 5], ['B', 'D', 4], ['B', 'D', 2], ['C', 'D', 7],
]);
// Ví dụ duyệt của bài giảng: thứ tự DFS A,B,D,C,E và BFS A,B,D,E,C.
const G_DUYET = taoDoThi(['A', 'B', 'C', 'D', 'E'], [['A', 'B'], ['A', 'D'], ['A', 'E'], ['B', 'D'], ['D', 'C']]);
const ten = (g: { nhan: string[] }, ds: number[]) => ds.map((i) => g.nhan[i]).join('');

describe('tạo đồ thị', () => {
  it('đổi nhãn sang chỉ số, trọng số mặc định 1', () => {
    const g = taoDoThi(['a', 'b'], [['a', 'b']]);
    expect(g).toEqual({ nhan: ['a', 'b'], canh: [{ u: 0, v: 1, w: 1 }], coHuong: false });
  });
  it('báo lỗi khi cạnh dùng nhãn không có', () => {
    expect(() => taoDoThi(['a'], [['a', 'x']])).toThrow(/x/);
  });
  it('đọc danh sách cạnh dạng chữ: "A-B 3, B-C" (vô hướng) và "A>B" (có hướng)', () => {
    expect(docDanhSachCanh('A-B 3, B-C')).toEqual({ nhan: ['A', 'B', 'C'], canh: [{ u: 0, v: 1, w: 3 }, { u: 1, v: 2, w: 1 }], coHuong: false });
    expect(docDanhSachCanh('A>B 4; A>C 2').coHuong).toBe(true);
    expect(() => docDanhSachCanh('A-B, B>C')).toThrow(/trộn/);
    expect(() => docDanhSachCanh('A-')).toThrow();
  });
  it('họ đồ thị mẫu có đúng số đỉnh, số cạnh', () => {
    expect(doThiDayDu(5).canh.length).toBe(10);
    expect(doThiHaiPhiaDayDu(3, 3).canh.length).toBe(9);
    expect(doThiVong(6).canh.length).toBe(6);
    expect(doThiBanhXe(5).canh.length).toBe(10); // W5: vòng 5 đỉnh + tâm
    expect(doThiLapPhuong(3).canh.length).toBe(12);
    expect(bac(doThiLapPhuong(3))).toEqual(Array(8).fill(3));
  });
});

describe('bậc của đỉnh', () => {
  it('đồ thị vô hướng: tổng bậc bằng 2 lần số cạnh (định lý bắt tay)', () => {
    expect(bac(G_HAM)).toEqual([4, 3, 3, 4, 4]);
    expect(bac(G_HAM).reduce((a, b) => a + b, 0)).toBe(2 * G_HAM.canh.length);
    expect(bac(G_DA)).toEqual([3, 5, 3, 3]);
  });
  it('khuyên góp 2 vào bậc', () => {
    const g = taoDoThi(['a', 'b'], [['a', 'a'], ['a', 'b']]);
    expect(bac(g)).toEqual([3, 1]);
    expect(laDonDoThi(g)).toBe(false);
  });
  it('đồ thị có hướng: bậc vào, bậc ra; tổng bậc vào = tổng bậc ra = số cung', () => {
    // bảng đỉnh đầu – đỉnh cuối: a→b,c,d,e; b→b,d; c→a,c,e; d; e→b,c,d
    const g = taoDoThi(['a', 'b', 'c', 'd', 'e'], [
      ['a', 'b'], ['a', 'c'], ['a', 'd'], ['a', 'e'], ['b', 'b'], ['b', 'd'], ['c', 'a'], ['c', 'c'], ['c', 'e'], ['e', 'b'], ['e', 'c'], ['e', 'd'],
    ], true);
    expect(bacRa(g)).toEqual([4, 2, 3, 0, 3]);
    expect(bacVao(g)).toEqual([1, 3, 3, 3, 2]);
    expect(bacRa(g).reduce((a, b) => a + b)).toBe(12);
    expect(bacVao(g).reduce((a, b) => a + b)).toBe(12);
  });
  it('đơn đồ thị: không khuyên, không cạnh song song', () => {
    expect(laDonDoThi(G_HAM)).toBe(true);
    expect(laDonDoThi(G_DA)).toBe(false);
  });
});

describe('biểu diễn bằng ma trận và danh sách kề', () => {
  it('ma trận kề đếm số cạnh nối, đối xứng với đồ thị vô hướng', () => {
    expect(maTranKe(G_DA)).toEqual([
      [0, 2, 1, 0],
      [2, 0, 1, 2],
      [1, 1, 0, 1],
      [0, 2, 1, 0],
    ]);
  });
  it('khuyên ghi 1 trên đường chéo của ma trận kề', () => {
    expect(maTranKe(taoDoThi(['a'], [['a', 'a']]))).toEqual([[1]]);
  });
  it('ma trận kề của đồ thị có hướng không đối xứng', () => {
    const g = taoDoThi(['a', 'b', 'c'], [['a', 'b'], ['b', 'c'], ['c', 'a'], ['a', 'c']], true);
    expect(maTranKe(g)).toEqual([
      [0, 1, 1],
      [0, 0, 1],
      [1, 0, 0],
    ]);
  });
  it('ma trận liên thuộc: vô hướng 1 (khuyên 2); có hướng 1 ở đỉnh đầu, −1 ở đỉnh cuối', () => {
    const g = taoDoThi(['a', 'b', 'c'], [['a', 'b'], ['b', 'c'], ['c', 'c']]);
    expect(maTranLienThuoc(g)).toEqual([
      [1, 0, 0],
      [1, 1, 0],
      [0, 1, 2],
    ]);
    const h = taoDoThi(['a', 'b', 'c'], [['a', 'b'], ['c', 'b']], true);
    expect(maTranLienThuoc(h)).toEqual([
      [1, 0],
      [-1, -1],
      [0, 1],
    ]);
    // mỗi cột của đồ thị vô hướng có tổng 2
    for (const cot of [0, 1, 2]) expect(maTranLienThuoc(g).reduce((s, h) => s + h[cot]!, 0)).toBe(2);
  });
  it('danh sách kề xếp theo thứ tự đỉnh; có hướng thì chỉ đỉnh kề sau', () => {
    expect(danhSachKe(G_DUYET)).toEqual([[1, 3, 4], [0, 3], [3], [0, 1, 2], [0]]);
    const g = taoDoThi(['a', 'b', 'c'], [['a', 'c'], ['a', 'b'], ['c', 'a']], true);
    expect(danhSachKe(g)).toEqual([[1, 2], [], [0]]);
  });
});

describe('duyệt đồ thị', () => {
  it('DFS theo ví dụ của bài giảng: A, B, D, C, E', () => {
    const r = duyetDFS(G_DUYET, 0);
    expect(ten(G_DUYET, r.thuTu)).toBe('ABDCE');
    expect(r.cha).toEqual([null, 0, 3, 1, 0]);
  });
  it('BFS theo ví dụ của bài giảng: A, B, D, E, C; mức = số cạnh ít nhất', () => {
    const r = duyetBFS(G_DUYET, 0);
    expect(ten(G_DUYET, r.thuTu)).toBe('ABDEC');
    expect(r.muc).toEqual([0, 1, 2, 1, 1]);
    expect(r.cha).toEqual([null, 0, 3, 0, 0]);
  });
  it('các bước ghi lại hàng đợi / ngăn xếp để chạy từng bước', () => {
    const b = duyetBFS(G_DUYET, 0).buoc;
    expect(b[0]).toMatchObject({ loai: 'tham', dinh: 0, cho: [0] });
    // sau khi xét xong A, hàng đợi là B, D, E
    const xongA = b.find((x) => x.loai === 'xong' && x.dinh === 0)!;
    expect(xongA.cho).toEqual([1, 3, 4]);
    const d = duyetDFS(G_DUYET, 0).buoc;
    expect(d.filter((x) => x.loai === 'tham').map((x) => x.dinh)).toEqual([0, 1, 3, 2, 4]);
    // C là ngõ cụt: bước "xong" của C đến ngay sau khi thăm C, ngăn xếp còn A, B, D
    const iC = d.findIndex((x) => x.loai === 'tham' && x.dinh === 2);
    expect(d[iC + 1]).toMatchObject({ loai: 'xong', dinh: 2, cho: [0, 1, 3] });
  });
  it('đỉnh không tới được thì có mức −1 và không vào thứ tự duyệt', () => {
    const g = taoDoThi(['a', 'b', 'c'], [['a', 'b']]);
    expect(duyetBFS(g, 0).muc).toEqual([0, 1, -1]);
    expect(duyetDFS(g, 0).thuTu).toEqual([0, 1]);
  });
  it('đồ thị có hướng: chỉ đi theo chiều cung', () => {
    const g = taoDoThi(['a', 'b', 'c'], [['a', 'b'], ['c', 'b']], true);
    expect(duyetBFS(g, 0).thuTu).toEqual([0, 1]);
    expect(duyetBFS(g, 2).thuTu).toEqual([2, 1]);
  });
});

describe('liên thông', () => {
  it('thành phần liên thông, mỗi thành phần xếp tăng', () => {
    const g = taoDoThi(['a', 'b', 'c', 'd', 'e', 'f'], [['a', 'c'], ['b', 'e'], ['e', 'f']]);
    expect(thanhPhanLienThong(g)).toEqual([[0, 2], [1, 4, 5], [3]]);
    expect(laLienThong(g)).toBe(false);
    expect(laLienThong(G_HAM)).toBe(true);
  });
  it('đồ thị có hướng: liên thông yếu nhưng không liên thông mạnh', () => {
    const g = taoDoThi(['a', 'b', 'c', 'd'], [['a', 'b'], ['b', 'c'], ['c', 'a'], ['c', 'd']], true);
    expect(laLienThong(g)).toBe(true); // yếu
    expect(lienThongManh(g)).toEqual([[0, 1, 2], [3]]);
  });
  it('cầu và đỉnh khớp', () => {
    // hai tam giác nối bởi cạnh c–d
    const g = taoDoThi(['a', 'b', 'c', 'd', 'e', 'f'], [['a', 'b'], ['b', 'c'], ['c', 'a'], ['c', 'd'], ['d', 'e'], ['e', 'f'], ['f', 'd']]);
    expect(cau(g)).toEqual([3]);
    expect(dinhKhop(g)).toEqual([2, 3]);
    expect(cau(G_HAM)).toEqual([]);
  });
  it('cạnh song song không bao giờ là cầu', () => {
    const g = taoDoThi(['a', 'b'], [['a', 'b'], ['a', 'b']]);
    expect(cau(g)).toEqual([]);
    expect(cau(taoDoThi(['a', 'b'], [['a', 'b']]))).toEqual([0]);
  });
});

describe('dãy bậc (Havel–Hakimi)', () => {
  it('nhận ra dãy là dãy bậc của một đơn đồ thị', () => {
    expect(dayBacCoDoThi([3, 3, 2, 2, 2]).duoc).toBe(true);
    expect(dayBacCoDoThi([3, 3, 3, 3]).duoc).toBe(true); // K4
  });
  it('loại dãy có tổng lẻ hoặc không dựng được', () => {
    expect(dayBacCoDoThi([3, 3, 3]).duoc).toBe(false); // tổng lẻ
    expect(dayBacCoDoThi([4, 4, 1, 1, 1, 1]).duoc).toBe(false);
    expect(dayBacCoDoThi([3, 3, 1, 1]).duoc).toBe(false);
    expect(dayBacCoDoThi([5, 1, 1, 1, 1]).duoc).toBe(false); // bậc 5 cần 5 đỉnh khác
  });
  it('ghi các bước rút gọn', () => {
    const r = dayBacCoDoThi([3, 3, 2, 2, 2]);
    expect(r.buoc[0]).toEqual([3, 3, 2, 2, 2]);
    expect(r.buoc[1]).toEqual([2, 1, 1, 2]);
  });
});

describe('đẳng cấu', () => {
  it('chu trình C5 và "ngôi sao năm cánh" đẳng cấu', () => {
    const c5 = doThiVong(5);
    const sao = taoDoThi(['0', '1', '2', '3', '4'], [['0', '2'], ['2', '4'], ['4', '1'], ['1', '3'], ['3', '0']]);
    const f = dangCau(c5, sao);
    expect(f).not.toBeNull();
    // f bảo toàn cạnh
    const A = maTranKe(c5);
    const B = maTranKe(sao);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) expect(B[f![i]!]![f![j]!]).toBe(A[i]![j]);
  });
  it('cùng dãy bậc nhưng không đẳng cấu (C6 và hai tam giác rời)', () => {
    const haiTamGiac = taoDoThi(['a', 'b', 'c', 'd', 'e', 'f'], [['a', 'b'], ['b', 'c'], ['c', 'a'], ['d', 'e'], ['e', 'f'], ['f', 'd']]);
    expect(dangCau(doThiVong(6), haiTamGiac)).toBeNull();
  });
  it('khác số cạnh thì không đẳng cấu', () => {
    expect(dangCau(doThiVong(4), doThiDayDu(4))).toBeNull();
  });
});

describe('Euler', () => {
  it('đồ thị trong câu Thực chiến có 4 đỉnh bậc lẻ: không có chu trình, không có đường đi Euler', () => {
    const r = phanLoaiEuler(G_DA);
    expect(r.loai).toBe('khong');
    expect(r.dinhLe).toEqual([0, 1, 2, 3]);
    expect(timEuler(G_DA)).toBeNull();
  });
  it('mọi đỉnh bậc chẵn và liên thông: có chu trình Euler, Hierholzer tìm được', () => {
    const g = doThiDayDu(5);
    expect(phanLoaiEuler(g).loai).toBe('chu-trinh');
    const e = timEuler(g)!;
    expect(e.canh.length).toBe(10);
    expect(new Set(e.canh).size).toBe(10);
    expect(e.dinh[0]).toBe(e.dinh[e.dinh.length - 1]);
    kiemTraHanhTrinh(g, e);
  });
  it('đúng hai đỉnh bậc lẻ: đường đi Euler bắt đầu ở một đỉnh lẻ (phong bì vẽ một nét)', () => {
    // "phong bì": hình vuông abcd, hai đường chéo, mái nhà e trên cạnh ab
    const g = taoDoThi(['a', 'b', 'c', 'd', 'e'], [['a', 'b'], ['b', 'c'], ['c', 'd'], ['d', 'a'], ['a', 'c'], ['b', 'd'], ['a', 'e'], ['e', 'b']]);
    const r = phanLoaiEuler(g);
    expect(r.loai).toBe('duong-di');
    expect(r.dinhLe).toEqual([2, 3]);
    const e = timEuler(g)!;
    expect([2, 3]).toContain(e.dinh[0]);
    expect(e.canh.length).toBe(8);
    kiemTraHanhTrinh(g, e);
  });
  it('các cạnh nằm ở hai thành phần thì không có Euler dù bậc đều chẵn', () => {
    const g = taoDoThi(['a', 'b', 'c', 'd', 'e', 'f'], [['a', 'b'], ['b', 'c'], ['c', 'a'], ['d', 'e'], ['e', 'f'], ['f', 'd']]);
    expect(phanLoaiEuler(g).loai).toBe('khong');
    expect(phanLoaiEuler(g).lyDo).toMatch(/liên thông/);
  });
  it('đỉnh cô lập không cản trở chu trình Euler', () => {
    const g = taoDoThi(['a', 'b', 'c', 'z'], [['a', 'b'], ['b', 'c'], ['c', 'a']]);
    expect(phanLoaiEuler(g).loai).toBe('chu-trinh');
  });
  it('đồ thị có hướng: bậc vào = bậc ra ở mọi đỉnh thì có chu trình Euler', () => {
    const g = taoDoThi(['a', 'b', 'c'], [['a', 'b'], ['b', 'c'], ['c', 'a'], ['a', 'c'], ['c', 'a']], true);
    expect(phanLoaiEuler(g).loai).toBe('chu-trinh');
    const h = taoDoThi(['a', 'b', 'c'], [['a', 'b'], ['b', 'c']], true);
    expect(phanLoaiEuler(h).loai).toBe('duong-di');
    expect(timEuler(h)!.dinh).toEqual([0, 1, 2]);
    const k = taoDoThi(['a', 'b', 'c'], [['a', 'b'], ['a', 'c']], true);
    expect(phanLoaiEuler(k).loai).toBe('khong');
  });
});

// hành trình hợp lệ: cạnh liên tiếp nối tiếp nhau đúng như dãy đỉnh
function kiemTraHanhTrinh(g: ReturnType<typeof taoDoThi>, e: { dinh: number[]; canh: number[] }) {
  expect(e.dinh.length).toBe(e.canh.length + 1);
  e.canh.forEach((ci, k) => {
    const c = g.canh[ci]!;
    const a = e.dinh[k]!;
    const b = e.dinh[k + 1]!;
    const khop = (c.u === a && c.v === b) || (!g.coHuong && c.u === b && c.v === a);
    expect(khop).toBe(true);
  });
}

describe('Hamilton', () => {
  it('đồ thị trong câu Thực chiến: thoả Dirac (bậc nhỏ nhất 3 ≥ 5/2) và có chu trình Hamilton', () => {
    expect(kiemTraDirac(G_HAM)).toEqual({ thoa: true, bacMin: 3, n: 5 });
    expect(kiemTraOre(G_HAM).thoa).toBe(true);
    const c = timChuTrinhHamilton(G_HAM)!;
    expect(c.length).toBe(5);
    expect(new Set(c).size).toBe(5);
    const A = maTranKe(G_HAM);
    for (let k = 0; k < 5; k++) expect(A[c[k]!]![c[(k + 1) % 5]!]).toBeGreaterThan(0);
  });
  it('Ore chỉ ra cặp đỉnh không kề có tổng bậc nhỏ hơn n', () => {
    const g = taoDoThi(['a', 'b', 'c', 'd'], [['a', 'b'], ['b', 'c'], ['c', 'd']]);
    expect(kiemTraOre(g)).toEqual({ thoa: false, capViPham: [0, 2] });
  });
  it('K_{2,3} không có chu trình Hamilton nhưng có đường đi Hamilton', () => {
    const g = doThiHaiPhiaDayDu(2, 3);
    expect(timChuTrinhHamilton(g)).toBeNull();
    const p = timDuongHamilton(g)!;
    expect(new Set(p).size).toBe(5);
  });
  it('chu trình C_n có chu trình Hamilton dù không thoả Dirac (điều kiện chỉ là đủ)', () => {
    const g = doThiVong(6);
    expect(kiemTraDirac(g).thoa).toBe(false);
    expect(timChuTrinhHamilton(g)).not.toBeNull();
  });
  it('đồ thị Petersen không Hamilton', () => {
    const ngoai = [0, 1, 2, 3, 4];
    const canh: [string, string][] = [];
    for (const i of ngoai) {
      canh.push([String(i), String((i + 1) % 5)]);
      canh.push([String(i), String(i + 5)]);
      canh.push([String(i + 5), String(((i + 2) % 5) + 5)]);
    }
    const p = taoDoThi(Array.from({ length: 10 }, (_, i) => String(i)), canh);
    expect(bac(p)).toEqual(Array(10).fill(3));
    expect(timChuTrinhHamilton(p)).toBeNull();
    expect(timDuongHamilton(p)).not.toBeNull();
  });
});
