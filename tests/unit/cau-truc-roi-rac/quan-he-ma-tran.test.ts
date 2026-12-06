import { describe, expect, it } from 'vitest';
import {
  tuCap,
  thanhCap,
  nhanBoole,
  nghichDao,
  baoDongPhanXa,
  baoDongDoiXung,
  warshall,
  baoDongTuongDuong,
  lopTuMaTran,
} from '../../../src/components/tuong-tac/cau-truc-roi-rac/lib/quan-he-ma-tran';

// phần tử 1..n ứng với chỉ số 0..n-1; cặp viết theo nhãn (1-based)
describe('ma trận quan hệ', () => {
  it('chuyển qua lại giữa danh sách cặp và ma trận', () => {
    const M = tuCap(3, [[1, 2], [2, 3]]);
    expect(M).toEqual([
      [false, true, false],
      [false, false, true],
      [false, false, false],
    ]);
    expect(thanhCap(M)).toEqual([[1, 2], [2, 3]]);
  });

  it('quan hệ ngược là ma trận chuyển vị', () => {
    expect(thanhCap(nghichDao(tuCap(3, [[1, 2], [1, 3]])))).toEqual([[2, 1], [3, 1]]);
  });

  it('hợp thành S ∘ R = tích Boole M_R ⊙ M_S', () => {
    // R = {(1,2), (2,3)}, S = {(2,1), (3,3)}: S∘R = {(1,1), (2,3)}
    const R = tuCap(3, [[1, 2], [2, 3]]);
    const S = tuCap(3, [[2, 1], [3, 3]]);
    expect(thanhCap(nhanBoole(R, S))).toEqual([[1, 1], [2, 3]]);
    // R² = R ∘ R = {(1,3)}
    expect(thanhCap(nhanBoole(R, R))).toEqual([[1, 3]]);
  });
});

describe('bao đóng', () => {
  const R = tuCap(4, [[1, 2], [2, 3], [4, 4]]);
  it('phản xạ: thêm đường chéo', () => {
    expect(thanhCap(baoDongPhanXa(R))).toEqual([[1, 1], [1, 2], [2, 2], [2, 3], [3, 3], [4, 4]]);
  });
  it('đối xứng: hợp với quan hệ ngược', () => {
    expect(thanhCap(baoDongDoiXung(R))).toEqual([[1, 2], [2, 1], [2, 3], [3, 2], [4, 4]]);
  });
  it('bắc cầu bằng Warshall: trả về từng bước W0 … Wn và cặp mới thêm ở mỗi bước', () => {
    const b = warshall(R);
    expect(b).toHaveLength(5);
    expect(b[0]!.M).toEqual(R);
    expect(b[2]!.moi).toEqual([[1, 3]]); // bước k = 2: đi qua đỉnh 2
    expect(thanhCap(b[4]!.M)).toEqual([[1, 2], [1, 3], [2, 3], [4, 4]]);
  });
  it('Warshall cho chu trình 1 → 2 → 3 → 1 thành quan hệ đầy đủ trên {1, 2, 3}', () => {
    const b = warshall(tuCap(3, [[1, 2], [2, 3], [3, 1]]));
    expect(thanhCap(b[3]!.M)).toHaveLength(9);
  });
  it('bao đóng tương đương và các lớp', () => {
    const T = baoDongTuongDuong(tuCap(5, [[1, 2], [2, 3], [5, 4]]));
    expect(lopTuMaTran(T)).toEqual([[1, 2, 3], [4, 5]]);
  });
});
