/** Các mặt mẫu cho minh hoạ mặt z = f(x, y) và đường mức. */
export interface MatMau {
  id: string;
  ten: string;
  bieuThuc: string;
  x: [number, number];
  y: [number, number];
  z: [number, number];
  ghiChu: string;
}

export const MAT_MAU: MatMau[] = [
  {
    id: 'parabol',
    ten: 'Paraboloid z = x² + y²',
    bieuThuc: 'x^2 + y^2',
    x: [-2, 2],
    y: [-2, 2],
    z: [0, 8],
    ghiChu: 'Đường mức là các đường tròn đồng tâm; càng ra xa, các đường tròn càng sít nhau vì mặt càng dốc.',
  },
  {
    id: 'non',
    ten: 'Mặt nón z = √(x² + y²)',
    bieuThuc: 'sqrt(x^2 + y^2)',
    x: [-2, 2],
    y: [-2, 2],
    z: [0, 2.9],
    ghiChu: 'Cũng là các đường tròn đồng tâm nhưng cách đều nhau: độ dốc của mặt nón không đổi.',
  },
  {
    id: 'yen-ngua',
    ten: 'Yên ngựa z = x² − y²',
    bieuThuc: 'x^2 - y^2',
    x: [-2, 2],
    y: [-2, 2],
    z: [-4, 4],
    ghiChu: 'Đường mức là các hypebol; mức c = 0 là cặp đường thẳng y = ±x cắt nhau ở điểm yên ngựa.',
  },
  {
    id: 'gauss',
    ten: 'Quả đồi z = e^(−x² − y²)',
    bieuThuc: 'exp(-x^2 - y^2)',
    x: [-2, 2],
    y: [-2, 2],
    z: [0, 1],
    ghiChu: 'Một đỉnh duy nhất; đường mức là đường tròn, sít nhau nhất ở sườn đồi (nơi dốc nhất).',
  },
  {
    id: 'hai-dinh',
    ten: 'Hai đỉnh z = e^(−(x−1)² − y²) + e^(−(x+1)² − y²)',
    bieuThuc: 'exp(-(x-1)^2 - y^2) + exp(-(x+1)^2 - y^2)',
    x: [-2.5, 2.5],
    y: [-2, 2],
    z: [0, 1.2],
    ghiChu: 'Mức thấp: một đường cong bao cả hai đỉnh; mức cao: tách thành hai vòng quanh từng đỉnh.',
  },
  {
    id: 'song',
    ten: 'Mặt sóng z = sin x · cos y',
    bieuThuc: 'sin(x)*cos(y)',
    x: [-3.2, 3.2],
    y: [-3.2, 3.2],
    z: [-1, 1],
    ghiChu: 'Các đỉnh và đáy xen kẽ; mức c = 0 là lưới các đường thẳng x = kπ và y = π/2 + kπ.',
  },
  {
    id: 'mat-phang',
    ten: 'Mặt phẳng z = 2 − x − y/2',
    bieuThuc: '2 - x - y/2',
    x: [-2, 2],
    y: [-2, 2],
    z: [-2, 6],
    ghiChu: 'Đường mức của hàm tuyến tính là các đường thẳng song song, cách đều.',
  },
];
