/**
 * Đồ thị tính toán (DAG) và lan truyền ngược. Mỗi nút là một phép toán sơ cấp; nút cuối là đầu ra.
 * Lan truyền ngược: v̄ = Σ_{u nhận v làm đầu vào} ū · ∂u/∂v (cộng dồn theo từng cạnh).
 */
export type PhepToan = 'vao' | 'cong' | 'tru' | 'nhan' | 'sigmoid' | 'binh-phuong' | 'exp' | 'sin';

export interface Nut {
  id: string;
  op: PhepToan;
  vao: string[];
  /** toạ độ vẽ (0..100) */
  x: number;
  y: number;
  /** giá trị mặc định cho nút đầu vào */
  mac_dinh?: number;
}

export interface DoThi {
  ten: string;
  tex: string;
  /** các nút theo thứ tự tô-pô; nút cuối là đầu ra */
  nut: Nut[];
}

const sig = (z: number) => 1 / (1 + Math.exp(-z));

function giaTri(op: PhepToan, a: number[]): number {
  switch (op) {
    case 'cong':
      return a[0] + a[1];
    case 'tru':
      return a[0] - a[1];
    case 'nhan':
      return a[0] * a[1];
    case 'sigmoid':
      return sig(a[0]);
    case 'binh-phuong':
      return a[0] * a[0];
    case 'exp':
      return Math.exp(a[0]);
    case 'sin':
      return Math.sin(a[0]);
    default:
      return NaN;
  }
}

/** đạo hàm cục bộ ∂(nút)/∂(đầu vào thứ k) */
export function daoHamCucBo(op: PhepToan, a: number[], ra: number): number[] {
  switch (op) {
    case 'cong':
      return [1, 1];
    case 'tru':
      return [1, -1];
    case 'nhan':
      return [a[1], a[0]];
    case 'sigmoid':
      return [ra * (1 - ra)];
    case 'binh-phuong':
      return [2 * a[0]];
    case 'exp':
      return [ra];
    case 'sin':
      return [Math.cos(a[0])];
    default:
      return [];
  }
}

export const KY_HIEU_DAO_HAM: Record<PhepToan, string> = {
  vao: '',
  cong: '∂(a+b)/∂a = 1, ∂(a+b)/∂b = 1',
  tru: '∂(a−b)/∂a = 1, ∂(a−b)/∂b = −1',
  nhan: '∂(ab)/∂a = b, ∂(ab)/∂b = a',
  sigmoid: 'σ′(z) = σ(z)(1 − σ(z))',
  'binh-phuong': '(a²)′ = 2a',
  exp: '(eᵃ)′ = eᵃ',
  sin: '(sin a)′ = cos a',
};

export function tinhXuoi(G: DoThi, dauVao: Record<string, number>): Record<string, number> {
  const v: Record<string, number> = {};
  for (const n of G.nut) v[n.id] = n.op === 'vao' ? (dauVao[n.id] ?? n.mac_dinh ?? 0) : giaTri(n.op, n.vao.map((k) => v[k]));
  return v;
}

export function tinhNguoc(G: DoThi, v: Record<string, number>): Record<string, number> {
  const d: Record<string, number> = Object.fromEntries(G.nut.map((n) => [n.id, 0]));
  d[G.nut[G.nut.length - 1].id] = 1;
  for (let i = G.nut.length - 1; i >= 0; i--) {
    const n = G.nut[i];
    if (n.op === 'vao') continue;
    const cb = daoHamCucBo(n.op, n.vao.map((k) => v[k]), v[n.id]);
    n.vao.forEach((k, j) => {
      d[k] += d[n.id] * cb[j];
    });
  }
  return d;
}

export interface Buoc {
  loai: 'xuoi' | 'nguoc';
  id: string;
}

/** xuôi: các nút không phải đầu vào theo thứ tự tô-pô; ngược: mọi nút theo thứ tự đảo */
export function cacBuoc(G: DoThi): Buoc[] {
  const xuoi = G.nut.filter((n) => n.op !== 'vao').map((n) => ({ loai: 'xuoi' as const, id: n.id }));
  const nguoc = G.nut
    .slice()
    .reverse()
    .map((n) => ({ loai: 'nguoc' as const, id: n.id }));
  return [...xuoi, ...nguoc];
}

export const DO_THI_MAU: Record<string, DoThi> = {
  'co-ban': {
    ten: 'f = (x + y)·z',
    tex: 'f = (x + y)\\,z',
    nut: [
      { id: 'x', op: 'vao', vao: [], x: 8, y: 18, mac_dinh: -2 },
      { id: 'y', op: 'vao', vao: [], x: 8, y: 50, mac_dinh: 5 },
      { id: 'z', op: 'vao', vao: [], x: 8, y: 82, mac_dinh: -4 },
      { id: 'q', op: 'cong', vao: ['x', 'y'], x: 50, y: 34 },
      { id: 'f', op: 'nhan', vao: ['q', 'z'], x: 90, y: 58 },
    ],
  },
  're-nhanh': {
    ten: 'f = (x·y)·(x + y): x và y đi theo hai đường',
    tex: 'u = xy,\\quad v = x + y,\\quad f = uv',
    nut: [
      { id: 'x', op: 'vao', vao: [], x: 8, y: 25, mac_dinh: 2 },
      { id: 'y', op: 'vao', vao: [], x: 8, y: 75, mac_dinh: 3 },
      { id: 'u', op: 'nhan', vao: ['x', 'y'], x: 50, y: 22 },
      { id: 'v', op: 'cong', vao: ['x', 'y'], x: 50, y: 78 },
      { id: 'f', op: 'nhan', vao: ['u', 'v'], x: 90, y: 50 },
    ],
  },
  'no-ron': {
    ten: 'một nơ-ron sigmoid với mất mát bình phương',
    tex: 'z = wx + b,\\quad a = \\sigma(z),\\quad L = (a - y)^2',
    nut: [
      { id: 'w', op: 'vao', vao: [], x: 6, y: 12, mac_dinh: 2 },
      { id: 'x', op: 'vao', vao: [], x: 6, y: 38, mac_dinh: 1 },
      { id: 'b', op: 'vao', vao: [], x: 6, y: 64, mac_dinh: -1 },
      { id: 'y', op: 'vao', vao: [], x: 6, y: 90, mac_dinh: 1 },
      { id: 'm', op: 'nhan', vao: ['w', 'x'], x: 30, y: 25 },
      { id: 'z', op: 'cong', vao: ['m', 'b'], x: 50, y: 40 },
      { id: 'a', op: 'sigmoid', vao: ['z'], x: 68, y: 40 },
      { id: 'e', op: 'tru', vao: ['a', 'y'], x: 80, y: 62 },
      { id: 'L', op: 'binh-phuong', vao: ['e'], x: 94, y: 62 },
    ],
  },
};
