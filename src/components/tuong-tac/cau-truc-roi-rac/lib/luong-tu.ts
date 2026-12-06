/**
 * Mệnh đề có hai lượng từ trên miền hữu hạn: bảng P(x, y) với bang[i][j] = P(x_i, y_j).
 * Trả về chân trị, nhân chứng (ô/hàng/cột làm mệnh đề đúng) và phản ví dụ (làm mệnh đề sai).
 * Có test: tests/unit/cau-truc-roi-rac/luong-tu.test.ts.
 */

export const LUONG_TU = ['∀x∀y', '∀x∃y', '∃x∀y', '∀y∃x', '∃y∀x', '∃x∃y'] as const;
export type DangLuongTu = (typeof LUONG_TU)[number];
export interface Vi {
  x?: number;
  y?: number;
}
export interface KetQua {
  dung: boolean;
  nhanChung: Vi[];
  phanViDu: Vi[];
}

export function danhGia(bang: boolean[][], dang: DangLuongTu): KetQua {
  const m = bang.length;
  const n = bang[0]?.length ?? 0;
  const P = (i: number, j: number) => bang[i]![j]!;
  const xs = [...Array(m).keys()];
  const ys = [...Array(n).keys()];
  switch (dang) {
    case '∀x∀y': {
      const sai = xs.flatMap((x) => ys.filter((y) => !P(x, y)).map((y) => ({ x, y })));
      return { dung: sai.length === 0, nhanChung: [], phanViDu: sai.slice(0, 1) };
    }
    case '∃x∃y': {
      const dung = xs.flatMap((x) => ys.filter((y) => P(x, y)).map((y) => ({ x, y })));
      return { dung: dung.length > 0, nhanChung: dung.slice(0, 1), phanViDu: [] };
    }
    case '∀x∃y': {
      const nc: Vi[] = [];
      const pv: Vi[] = [];
      for (const x of xs) {
        const y = ys.find((j) => P(x, j));
        if (y === undefined) pv.push({ x });
        else nc.push({ x, y });
      }
      return { dung: pv.length === 0, nhanChung: pv.length ? [] : nc, phanViDu: pv };
    }
    case '∀y∃x': {
      const nc: Vi[] = [];
      const pv: Vi[] = [];
      for (const y of ys) {
        const x = xs.find((i) => P(i, y));
        if (x === undefined) pv.push({ y });
        else nc.push({ x, y });
      }
      return { dung: pv.length === 0, nhanChung: pv.length ? [] : nc, phanViDu: pv };
    }
    case '∃x∀y': {
      const hang = xs.filter((x) => ys.every((y) => P(x, y))).map((x) => ({ x }));
      return { dung: hang.length > 0, nhanChung: hang, phanViDu: [] };
    }
    case '∃y∀x': {
      const cot = ys.filter((y) => xs.every((x) => P(x, y))).map((y) => ({ y }));
      return { dung: cot.length > 0, nhanChung: cot, phanViDu: [] };
    }
  }
}

export interface PresetLuongTu {
  ten: string;
  X: number[];
  Y: number[];
  f: (x: number, y: number) => boolean;
}

export const PRESET_LUONG_TU: Record<string, PresetLuongTu> = {
  'nho-hon': { ten: 'x < y', X: [1, 2, 3], Y: [1, 2, 3], f: (x, y) => x < y },
  'nho-hon-bang': { ten: 'x ≤ y', X: [1, 2, 3], Y: [1, 2, 3], f: (x, y) => x <= y },
  'tong-bang-4': { ten: 'x + y = 4', X: [1, 2, 3], Y: [1, 2, 3], f: (x, y) => x + y === 4 },
  'uoc-so': { ten: 'x | y (x là ước của y)', X: [1, 2, 3, 4], Y: [1, 2, 3, 4, 5, 6], f: (x, y) => y % x === 0 },
  'tu-do': { ten: 'P(x, y) tự đặt', X: [1, 2, 3], Y: [1, 2, 3], f: () => false },
};

export function taoBang(p: PresetLuongTu): boolean[][] {
  return p.X.map((x) => p.Y.map((y) => p.f(x, y)));
}
