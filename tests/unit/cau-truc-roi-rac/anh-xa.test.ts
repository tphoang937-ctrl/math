import { describe, expect, it } from 'vitest';
import { kiemTraAnhXa, phanLoai, anh, nghichAnh, demAnhXa, demDonAnh, demToanAnh, demSongAnh, anhQuanHe, taoAnhQuanHe, xetTrenTapCon } from '../../../src/components/tuong-tac/cau-truc-roi-rac/lib/anh-xa';

// quan hệ từ X = {0..m-1} tới Y = {0..n-1}: danh sách cặp [x, y]
describe('kiểm tra một quan hệ có là ánh xạ', () => {
  it('mỗi x đúng một ảnh thì là ánh xạ', () => {
    expect(kiemTraAnhXa(3, [[0, 1], [1, 1], [2, 0]])).toEqual({ laAnhXa: true, thieu: [], thua: [] });
  });
  it('chỉ ra phần tử không có ảnh và phần tử có nhiều ảnh', () => {
    expect(kiemTraAnhXa(3, [[0, 1], [0, 2], [2, 0]])).toEqual({ laAnhXa: false, thieu: [1], thua: [0] });
  });
});

describe('phân loại ánh xạ', () => {
  it('đơn ánh nhưng không toàn ánh: chỉ ra phần tử không có tạo ảnh', () => {
    const r = phanLoai(2, 3, [0, 2]); // f(0) = 0, f(1) = 2
    expect(r).toMatchObject({ donAnh: true, toanAnh: false, songAnh: false, khongCoTaoAnh: [1], vaCham: [] });
  });
  it('toàn ánh nhưng không đơn ánh: chỉ ra cặp có cùng ảnh', () => {
    const r = phanLoai(3, 2, [0, 1, 1]);
    expect(r).toMatchObject({ donAnh: false, toanAnh: true, songAnh: false, vaCham: [[1, 2]] });
  });
  it('song ánh', () => {
    expect(phanLoai(3, 3, [2, 0, 1]).songAnh).toBe(true);
  });
});

describe('ảnh và nghịch ảnh', () => {
  const f = [0, 1, 1, 3]; // X = {0,1,2,3}, Y = {0,1,2,3}
  it('ảnh của một tập con', () => {
    expect(anh(f, [1, 2])).toEqual([1]);
    expect(anh(f, [0, 3])).toEqual([0, 3]);
  });
  it('nghịch ảnh của một tập con', () => {
    expect(nghichAnh(f, [1])).toEqual([1, 2]);
    expect(nghichAnh(f, [2])).toEqual([]);
  });
});

describe('đếm ánh xạ giữa tập hữu hạn', () => {
  it('số ánh xạ, đơn ánh, toàn ánh, song ánh', () => {
    expect(demAnhXa(2, 3)).toBe(9);
    expect(demDonAnh(2, 3)).toBe(6);
    expect(demDonAnh(4, 3)).toBe(0);
    expect(demToanAnh(4, 3)).toBe(36);
    expect(demToanAnh(3, 3)).toBe(6);
    expect(demToanAnh(2, 3)).toBe(0);
    expect(demSongAnh(4, 4)).toBe(24);
    expect(demSongAnh(3, 4)).toBe(0);
  });
  it('toàn ánh khớp với đếm vét cạn', () => {
    for (const [m, n] of [[3, 2], [4, 2], [5, 3], [4, 4]]) {
      let c = 0;
      for (let code = 0; code < n ** m; code++) {
        const seen = new Set<number>();
        let t = code;
        for (let i = 0; i < m; i++) { seen.add(t % n); t = Math.floor(t / n); }
        if (seen.size === n) c++;
      }
      expect(demToanAnh(m, n)).toBe(c);
    }
  });
});

describe('ảnh và tạo ảnh của quan hệ (chưa cần là ánh xạ)', () => {
  const R: [number, number][] = [[0, 0], [0, 1], [2, 2]];
  it('ảnh: mọi y được nối từ một phần tử của S', () => {
    expect(anhQuanHe(R, [0])).toEqual([0, 1]);
    expect(anhQuanHe(R, [1])).toEqual([]);
    expect(anhQuanHe(R, [2, 0])).toEqual([0, 1, 2]);
  });
  it('tạo ảnh: mọi x có mũi tên rơi vào T', () => {
    expect(taoAnhQuanHe(R, [1, 2])).toEqual([0, 2]);
    expect(taoAnhQuanHe(R, [])).toEqual([]);
  });
  it('trùng với ảnh, nghịch ảnh của ánh xạ khi quan hệ là ánh xạ', () => {
    const f = [0, 1, 1, 3];
    const cap = f.map((y, x) => [x, y] as [number, number]);
    expect(anhQuanHe(cap, [1, 2])).toEqual(anh(f, [1, 2]));
    expect(taoAnhQuanHe(cap, [1])).toEqual(nghichAnh(f, [1]));
  });
});

describe('xét quan hệ trên tập con các phần tử đang bật', () => {
  // X = {0,1,2}, Y = {0,1,2}; phần tử 2 của X không có mũi tên
  const cap: [number, number][] = [[0, 0], [1, 1]];
  it('bật đủ: phần tử 2 thiếu ảnh nên chưa là ánh xạ', () => {
    const r = xetTrenTapCon(cap, [0, 1, 2], [0, 1, 2]);
    expect(r).toMatchObject({ laAnhXa: false, thieu: [2], thua: [] });
  });
  it('tắt phần tử 2 của X: thành ánh xạ, đơn ánh, không toàn ánh vì 2 ∈ Y không có tạo ảnh', () => {
    const r = xetTrenTapCon(cap, [0, 1], [0, 1, 2]);
    expect(r).toMatchObject({ laAnhXa: true, thieu: [], thua: [], donAnh: true, toanAnh: false, khongCoTaoAnh: [2] });
    expect(r.f).toEqual({ 0: 0, 1: 1 });
  });
  it('mũi tên tới phần tử Y đang tắt bị bỏ qua', () => {
    const r = xetTrenTapCon([[0, 0], [0, 2], [1, 1]], [0, 1], [0, 1]);
    expect(r.cap).toEqual([[0, 0], [1, 1]]);
    expect(r).toMatchObject({ laAnhXa: true, songAnh: true });
  });
  it('va chạm và tạo ảnh tính bằng chỉ số gốc', () => {
    const r = xetTrenTapCon([[0, 2], [2, 2], [1, 0]], [0, 2], [0, 2]);
    expect(r).toMatchObject({ laAnhXa: true, donAnh: false, vaCham: [[0, 2]], toanAnh: false, khongCoTaoAnh: [0] });
  });
  it('X rỗng: ánh xạ rỗng, đơn ánh; toàn ánh khi và chỉ khi Y rỗng', () => {
    expect(xetTrenTapCon(cap, [], [0, 1])).toMatchObject({ laAnhXa: true, donAnh: true, toanAnh: false, cap: [] });
    expect(xetTrenTapCon(cap, [], [])).toMatchObject({ laAnhXa: true, donAnh: true, toanAnh: true, songAnh: true });
  });
  it('Y rỗng, X khác rỗng: không là ánh xạ', () => {
    expect(xetTrenTapCon(cap, [0], [])).toMatchObject({ laAnhXa: false, thieu: [0] });
  });
});
