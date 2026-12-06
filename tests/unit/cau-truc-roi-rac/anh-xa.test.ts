import { describe, expect, it } from 'vitest';
import { kiemTraAnhXa, phanLoai, anh, nghichAnh, demAnhXa, demDonAnh, demToanAnh, demSongAnh } from '../../../src/components/tuong-tac/cau-truc-roi-rac/lib/anh-xa';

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
