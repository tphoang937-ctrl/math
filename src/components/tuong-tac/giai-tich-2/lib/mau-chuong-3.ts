/** Dữ liệu mẫu cho minh hoạ chương 3 (Tối ưu): hàm cho hướng giảm gradient, bài toán có ràng buộc, miền đóng. */
import type { Diem2 } from './mat-cong';
import type { Mien } from './toi-uu';

export interface MauGradient {
  id: string;
  ten: string;
  f: string;
  x: Diem2;
  y: Diem2;
  /** khoảng mức để vẽ đường mức */
  z: Diem2;
  soMuc: number;
  /** điểm cực tiểu toàn cục (để vẽ đường mất mát f − f*) */
  fMin: number;
  /** ma trận Hesse hằng [a, b, c] = [[a, b], [b, c]] nếu f là bậc hai */
  hesse?: [number, number, number];
  diem: Diem2;
  eta: number;
  etaMin: number;
  etaMax: number;
  ghiChu: string;
}

export const MAU_GRADIENT: MauGradient[] = [
  {
    id: 'bat-tron',
    ten: 'Bát tròn f = x² + y²',
    f: 'x^2 + y^2',
    x: [-3, 3],
    y: [-2.4, 2.4],
    z: [0, 12],
    soMuc: 12,
    fMin: 0,
    hesse: [2, 0, 2],
    diem: [2.5, 1.8],
    eta: 0.2,
    etaMin: 0.01,
    etaMax: 1.2,
    ghiChu: 'Đường mức là đường tròn, −∇f chỉ thẳng vào tâm: mỗi bước nhân khoảng cách tới tâm với 1 − 2η.',
  },
  {
    id: 'bat-det',
    ten: 'Bát dẹt f = x² + 8y²',
    f: 'x^2 + 8*y^2',
    x: [-3, 3],
    y: [-2.4, 2.4],
    z: [0, 30],
    soMuc: 14,
    fMin: 0,
    hesse: [2, 0, 16],
    diem: [-2.6, 1.5],
    eta: 0.11,
    etaMin: 0.005,
    etaMax: 0.2,
    ghiChu: 'Số điều kiện κ = 16/2 = 8: hướng y dốc gấp 8 lần hướng x, η phải nhỏ theo hướng dốc nên đi rất chậm theo hướng thoải, quỹ đạo zig-zag.',
  },
  {
    id: 'thung-lung',
    ten: 'Thung lũng cong f = (1 − x)² + 10(y − x²)²',
    f: '(1 - x)^2 + 10*(y - x^2)^2',
    x: [-2, 2],
    y: [-1, 3],
    z: [0, 40],
    soMuc: 16,
    fMin: 0,
    diem: [-1.5, 2.5],
    eta: 0.02,
    etaMin: 0.001,
    etaMax: 0.06,
    ghiChu: 'Biến thể nhẹ của hàm Rosenbrock: rơi nhanh xuống đáy thung lũng parabol y = x² rồi bò rất chậm dọc đáy tới cực tiểu (1; 1).',
  },
  {
    id: 'hai-ho',
    ten: 'Hai hố f = (x² − 1)² + y²',
    f: '(x^2 - 1)^2 + y^2',
    x: [-2, 2],
    y: [-1.6, 1.6],
    z: [0, 6],
    soMuc: 14,
    fMin: 0,
    diem: [-0.3, 1.2],
    eta: 0.05,
    etaMin: 0.005,
    etaMax: 0.3,
    ghiChu: 'Hai cực tiểu (±1; 0) và một điểm yên ngựa (0; 0): điểm xuất phát quyết định thuật toán rơi vào hố nào. Hàm mất mát trong học sâu có rất nhiều hố như vậy.',
  },
];

export interface MauRangBuoc {
  id: string;
  ten: string;
  f: string;
  /** vế trái g của ràng buộc g(x, y) = c */
  g: string;
  rangBuoc: string;
  r: (t: number) => Diem2;
  t: Diem2;
  kin: boolean;
  t0: number;
  x: Diem2;
  y: Diem2;
  z: Diem2;
  ghiChu: string;
}

export const MAU_RANG_BUOC: MauRangBuoc[] = [
  {
    id: 'tong-tron',
    ten: 'f = x + y trên đường tròn x² + y² = 1',
    f: 'x + y',
    g: 'x^2 + y^2',
    rangBuoc: 'x² + y² = 1',
    r: (t) => [Math.cos(t), Math.sin(t)],
    t: [0, 2 * Math.PI],
    kin: true,
    t0: 0.3,
    x: [-1.8, 1.8],
    y: [-1.8, 1.8],
    z: [-3.6, 3.6],
    ghiChu: 'Đường mức của f là các đường thẳng x + y = c; đường thẳng cao nhất còn chạm đường tròn là c = √2, tiếp xúc tại (√2/2; √2/2).',
  },
  {
    id: 'cobb-douglas',
    ten: 'Cobb–Douglas f = x^(1/3) y^(2/3) với x + 2y = 6',
    f: 'x^(1/3) * y^(2/3)',
    g: 'x + 2*y',
    rangBuoc: 'x + 2y = 6',
    r: (t) => [t, (6 - t) / 2],
    t: [0, 6],
    kin: false,
    t0: 4.5,
    x: [0, 7],
    y: [0, 4.2],
    z: [0, 4.5],
    ghiChu: 'Sản lượng f từ hai đầu vào x, y với ngân sách x + 2y = 6. Đường đồng lượng (đường mức của f) tiếp xúc đường ngân sách tại phương án tối ưu.',
  },
  {
    id: 'gan-goc',
    ten: 'Điểm gần gốc nhất trên hypebol xy = 1 (f = x² + y²)',
    f: 'x^2 + y^2',
    g: 'x*y',
    rangBuoc: 'xy = 1 (nhánh x > 0)',
    r: (t) => [Math.exp(t), Math.exp(-t)],
    t: [-1.5, 1.5],
    kin: false,
    t0: 0.9,
    x: [0, 4.2],
    y: [0, 4.2],
    z: [0, 18],
    ghiChu: 'Đường mức của f là đường tròn tâm O; đường tròn nhỏ nhất còn chạm hypebol tiếp xúc tại (1; 1), khoảng cách nhỏ nhất √2.',
  },
];

export interface MauMien {
  id: string;
  ten: string;
  f: string;
  mienTen: string;
  mien: Mien;
  z: Diem2;
}

export const MAU_MIEN: MauMien[] = [
  {
    id: 'chu-nhat',
    ten: 'f = x² − 2xy + 2y',
    f: 'x^2 - 2*x*y + 2*y',
    mienTen: 'hình chữ nhật [0; 3] × [0; 2]',
    mien: {
      trong: (x, y) => x >= 0 && x <= 3 && y >= 0 && y <= 2,
      khung: [
        [0, 3],
        [0, 2],
      ],
      canh: [
        { r: (t) => [t, 0], t: [0, 3] },
        { r: (t) => [3, t], t: [0, 2] },
        { r: (t) => [3 - t, 2], t: [0, 3] },
        { r: (t) => [0, 2 - t], t: [0, 2] },
      ],
    },
    z: [0, 9],
  },
  {
    id: 'dia-tron',
    ten: 'f = x² + 2y² − x',
    f: 'x^2 + 2*y^2 - x',
    mienTen: 'hình tròn x² + y² ≤ 1',
    mien: {
      trong: (x, y) => x * x + y * y <= 1,
      khung: [
        [-1, 1],
        [-1, 1],
      ],
      canh: [{ r: (t) => [Math.cos(t), Math.sin(t)], t: [0, 2 * Math.PI], kin: true }],
    },
    z: [-0.25, 2.25],
  },
  {
    id: 'tam-giac',
    ten: 'f = x² + y² − xy + x + y',
    f: 'x^2 + y^2 - x*y + x + y',
    mienTen: 'tam giác x ≤ 0, y ≤ 0, x + y ≥ −3',
    mien: {
      trong: (x, y) => x <= 0 && y <= 0 && x + y >= -3,
      khung: [
        [-3, 0],
        [-3, 0],
      ],
      canh: [
        { r: (t) => [-3 + t, 0], t: [0, 3] },
        { r: (t) => [0, -t], t: [0, 3] },
        { r: (t) => [-t, -3 + t], t: [0, 3] },
      ],
    },
    z: [-1, 6],
  },
];
