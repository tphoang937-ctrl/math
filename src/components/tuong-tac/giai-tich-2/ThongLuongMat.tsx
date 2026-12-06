/**
 * Thông lượng của trường vectơ trong không gian (hình chiếu trực giao, xoay bằng thanh trượt).
 *  - che_do "dia": xoay một đĩa trong trường, thông lượng ∬ F·n dS thay đổi theo pháp tuyến.
 *  - che_do "gauss": mặt kín (mặt cầu hoặc hộp), so thông lượng ra ngoài với ∭ div F dV.
 *  - che_do "stokes": đĩa và biên của nó, so lưu số ∮ F·dr với ∬ rot F·n dS.
 */
import { useMemo, useState } from 'preact/hooks';
import { Arrow, Demo, Label, Plot, Polygon, Select, Slider } from '../core';
import { DuongGapKhuc, gon } from './ve2d';
import { phepChieu, type Diem2, type Diem3 } from './lib/mat-cong';
import {
  bienDia,
  bienDichTruong3,
  coSoTiepXuc,
  dia,
  div3So,
  luuSo3,
  matCau,
  phapTuyen,
  rot3So,
  thongLuongHop,
  thongLuongMat,
  tichPhanBoiBaCau,
  tichPhanBoiBaHop,
  type Hop,
} from './lib/thong-luong';

export const TRUONG_3D = [
  { id: 'deu', ten: 'Đều: (0, 0, 1)', P: '0', Q: '0', R: '1' },
  { id: 'nguon', ten: 'Nguồn: (x, y, z)', P: 'x', Q: 'y', R: 'z' },
  { id: 'quay', ten: 'Quay quanh Oz: (−y, x, 0)', P: '-y', Q: 'x', R: '0' },
  { id: 'khong-nguon', ten: 'Không nguồn: (x, y, −2z)', P: 'x', Q: 'y', R: '-2*z' },
  { id: 'binh-phuong', ten: '(x², y², z²)', P: 'x^2', Q: 'y^2', R: 'z^2' },
];

const HOP: Hop = [
  [0, 1],
  [0, 2],
  [0, 3],
];
const rad = (d: number) => (d * Math.PI) / 180;

type CheDo = 'dia' | 'gauss' | 'stokes';

export default function ThongLuongMat({
  che_do = 'dia',
  truong = 'deu',
  presets,
  mat = 'cau',
}: {
  che_do?: CheDo;
  truong?: string;
  presets?: string[];
  mat?: 'cau' | 'hop';
}) {
  const list = TRUONG_3D.filter((m) => !presets || presets.includes(m.id));
  const [id, setId] = useState(truong);
  const M = list.find((m) => m.id === id) ?? list[0]!;
  const F = useMemo(() => bienDichTruong3(M.P, M.Q, M.R), [M.P, M.Q, M.R]);
  const [th, setTh] = useState(30);
  const [ph, setPh] = useState(0);
  const [R, setR] = useState(1);
  const [loaiMat, setLoaiMat] = useState<'cau' | 'hop'>(mat);
  const [quay, setQuay] = useState(-35);
  const [nghieng, setNghieng] = useState(20);

  const laHop = che_do === 'gauss' && loaiMat === 'hop';
  const tamNhin: Diem3 = laHop ? [0.5, 1, 1.5] : [0, 0, 0];
  const tiLe = laHop ? 0.55 : 1;
  const chieu = useMemo(() => phepChieu(rad(quay), rad(nghieng)), [quay, nghieng]);
  const P2 = (p: Diem3): Diem2 => {
    const q = chieu((p[0] - tamNhin[0]) * tiLe, (p[1] - tamNhin[1]) * tiLe, (p[2] - tamNhin[2]) * tiLe);
    return [q[0], q[1]];
  };

  const n = phapTuyen(rad(th), rad(ph));
  const [e1, e2] = coSoTiepXuc(rad(th), rad(ph));
  const vong = (r: number, k = 64): Diem3[] =>
    Array.from({ length: k + 1 }, (_, i) => {
      const a = (2 * Math.PI * i) / k;
      return [0, 1, 2].map((j) => r * (Math.cos(a) * e1[j]! + Math.sin(a) * e2[j]!)) as Diem3;
    });

  const ketQua = useMemo(() => {
    if (che_do === 'dia') return { a: thongLuongMat(F, dia([0, 0, 0], R, rad(th), rad(ph)), 30), b: NaN };
    if (che_do === 'stokes')
      return {
        a: luuSo3(F, bienDia([0, 0, 0], R, rad(th), rad(ph)), 600),
        b: thongLuongMat((x, y, z) => rot3So(F, [x, y, z]), dia([0, 0, 0], R, rad(th), rad(ph)), 24),
      };
    if (loaiMat === 'hop') return { a: thongLuongHop(F, HOP, 12), b: tichPhanBoiBaHop((x, y, z) => div3So(F, [x, y, z]), HOP, 6) };
    return { a: thongLuongMat(F, matCau(R), 24), b: tichPhanBoiBaCau((x, y, z) => div3So(F, [x, y, z]), R, [0, 0, 0], 8) };
  }, [F, che_do, loaiMat, R, th, ph]);

  // điểm đặt mũi tên trường
  const diemTruong: Diem3[] = useMemo(() => {
    if (che_do !== 'gauss') return [[0, 0, 0] as Diem3, ...vong(0.65 * R, 6).slice(0, 6)];
    if (loaiMat === 'hop') {
      const ds: Diem3[] = [];
      for (const x of [0, 1]) for (const y of [0.5, 1.5]) for (const z of [0.75, 2.25]) ds.push([x, y, z]);
      for (const z of [0, 3]) ds.push([0.5, 1, z]);
      return ds;
    }
    const ds: Diem3[] = [];
    for (const t of [0.6, 1.57, 2.5]) for (let k = 0; k < 6; k++) ds.push(matCau(R).r(t, (k * Math.PI) / 3 + t));
    ds.push([0, 0, R], [0, 0, -R]);
    return ds;
  }, [che_do, loaiMat, R, th, ph]);
  const vMax = Math.max(1e-9, ...diemTruong.map((p) => Math.hypot(...F(...p))));
  const muiTen = (p: Diem3, k: number) => {
    const v = F(...p);
    return [p, [p[0] + (k * v[0]) / vMax, p[1] + (k * v[1]) / vMax, p[2] + (k * v[2]) / vMax] as Diem3] as const;
  };
  const dai = laHop ? 0.9 : 0.55;

  const hinh = () => {
    if (che_do === 'gauss' && loaiMat === 'hop') {
      const [[a, b], [c, d], [e, f]] = HOP;
      const dinh = (i: number): Diem3 => [i & 1 ? b : a, i & 2 ? d : c, i & 4 ? f : e];
      const canh: [number, number][] = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
      return canh.map(([i, j], k) => <DuongGapKhuc key={k} diem={[P2(dinh(i)), P2(dinh(j))]} tone="chinh" net={2} />);
    }
    if (che_do === 'gauss') {
      const S = matCau(R);
      const kinh = [0, 1, 2, 3, 4, 5].map((k) => Array.from({ length: 41 }, (_, i) => P2(S.r((Math.PI * i) / 40, (k * Math.PI) / 6))));
      const vi = [0.5, 1, 1.57, 2.1, 2.6].map((t) => Array.from({ length: 65 }, (_, i) => P2(S.r(t, (2 * Math.PI * i) / 64))));
      return [...kinh, ...vi].map((d, k) => <DuongGapKhuc key={k} diem={d} tone="chinh" net={1.2} />);
    }
    const bien = vong(R).map(P2);
    const muiBien = [0, 1, 2, 3].map((k) => {
      const a = (k * Math.PI) / 2;
      const p = [0, 1, 2].map((j) => R * (Math.cos(a) * e1[j]! + Math.sin(a) * e2[j]!)) as Diem3;
      const q = [0, 1, 2].map((j) => p[j]! + 0.35 * (-Math.sin(a) * e1[j]! + Math.cos(a) * e2[j]!)) as Diem3;
      return <Arrow key={k} from={P2(p)} to={P2(q)} tone="nhan" width={2.5} />;
    });
    return (
      <>
        <Polygon points={bien} tone="chinh" opacity={0.22} />
        <DuongGapKhuc diem={bien} tone={che_do === 'stokes' ? 'nhan' : 'chinh'} net={2.5} />
        {che_do === 'stokes' && muiBien}
        <Arrow from={P2([0, 0, 0])} to={P2([n[0] * 1.1 * R, n[1] * 1.1 * R, n[2] * 1.1 * R])} tone="tot" />
        <Label x={P2([n[0] * 1.2 * R, n[1] * 1.2 * R, n[2] * 1.2 * R])[0]} y={P2([n[0] * 1.2 * R, n[1] * 1.2 * R, n[2] * 1.2 * R])[1]} text="n" tone="tot" />
      </>
    );
  };

  const truc = (['x', 'y', 'z'] as const).map((ten, i) => {
    const e: Diem3 = [0, 0, 0];
    e[i] = laHop ? 3.5 : 1.8;
    const o: Diem3 = [0, 0, 0];
    return (
      <g key={ten}>
        <DuongGapKhuc diem={[P2(o), P2(e)]} tone="nhat" net={1.2} dut />
        <Label x={P2(e)[0]} y={P2(e)[1]} text={ten} tone="nhat" />
      </g>
    );
  });

  const dienTich = Math.PI * R * R;
  // F·n có đồng nhất bằng 0 trên đĩa không (trường nằm trong mặt đĩa), hay chỉ có tổng bằng 0 do bù trừ
  const lotDoc = useMemo(() => {
    if (che_do !== 'dia') return false;
    const D = dia([0, 0, 0], R, rad(th), rad(ph));
    let max = 0;
    for (let i = 1; i <= 4; i++)
      for (let j = 0; j < 12; j++) {
        const v = F(...D.r((R * i) / 4, (2 * Math.PI * j) / 12));
        max = Math.max(max, Math.abs(v[0] * n[0] + v[1] * n[1] + v[2] * n[2]));
      }
    return max < 1e-9;
  }, [F, che_do, R, th, ph]);
  return (
    <Demo
      title={che_do === 'dia' ? 'Thông lượng qua một đĩa xoay trong trường' : che_do === 'gauss' ? 'Công thức Gauss–Ostrogradski: thông lượng qua mặt kín' : 'Công thức Stokes: lưu số dọc biên và thông lượng của rot'}
      controls={
        <>
          {list.length > 1 && <Select label="Trường" value={M.id} options={list.map((m) => ({ value: m.id, label: m.ten }))} onChange={setId} />}
          {che_do === 'gauss' && (
            <Select
              label="Mặt kín"
              value={loaiMat}
              options={[
                { value: 'cau', label: 'Mặt cầu tâm O' },
                { value: 'hop', label: 'Hộp [0; 1] × [0; 2] × [0; 3]' },
              ]}
              onChange={(v) => setLoaiMat(v as 'cau' | 'hop')}
            />
          )}
          {che_do !== 'gauss' && <Slider label="góc θ của pháp tuyến với Oz" value={th} min={0} max={180} step={1} onChange={setTh} format={(v) => `${Math.round(v)}°`} />}
          {che_do !== 'gauss' && <Slider label="góc φ của pháp tuyến quanh Oz" value={ph} min={0} max={360} step={1} onChange={setPh} format={(v) => `${Math.round(v)}°`} />}
          {!laHop && <Slider label="bán kính" value={R} min={0.3} max={1.6} step={0.05} onChange={setR} />}
          <Slider label="quay hình" value={quay} min={-180} max={180} step={1} onChange={setQuay} format={(v) => `${Math.round(v)}°`} />
          <Slider label="nghiêng hình" value={nghieng} min={-10} max={90} step={1} onChange={setNghieng} format={(v) => `${Math.round(v)}°`} />
        </>
      }
      readout={
        che_do === 'dia' ? (
          <>
            <p>
              Pháp tuyến n = ({gon(n[0])}; {gon(n[1])}; {gon(n[2])}), diện tích đĩa πR² ≈ {gon(dienTich)}.
            </p>
            <p>
              Thông lượng ≈ {gon(ketQua.a)}
              {M.id === 'deu' ? ` = (F·n) × diện tích = ${gon(n[2])} × ${gon(dienTich)}` : ''}.{' '}
              {Math.abs(ketQua.a) < 1e-6
                ? lotDoc
                  ? 'Trường lướt dọc mặt đĩa: không có gì xuyên qua.'
                  : 'Có chỗ dòng xuyên qua theo chiều n, có chỗ ngược chiều; hai phần bù trừ nên thông lượng (tổng có dấu) bằng 0.'
                : ketQua.a > 0
                  ? 'Dòng xuyên qua đĩa theo chiều của n.'
                  : 'Dòng xuyên qua đĩa ngược chiều n.'}
            </p>
          </>
        ) : che_do === 'gauss' ? (
          <>
            <p>
              Mặt: ∯ F·n dS ≈ {gon(ketQua.a)}. Khối bên trong: ∭ div F dV ≈ {gon(ketQua.b)}.
            </p>
            <p>{Math.abs(ketQua.a - ketQua.b) < 1e-3 * (1 + Math.abs(ketQua.a)) ? 'Hai vế khớp: tổng nguồn bên trong bằng lượng chảy ra qua mặt.' : 'Hai vế lệch nhau.'}</p>
          </>
        ) : (
          <>
            <p>
              Biên: ∮ F·dr ≈ {gon(ketQua.a)}. Mặt: ∬ rot F·n dS ≈ {gon(ketQua.b)}.
            </p>
            <p>Biên được định hướng theo quy tắc bàn tay phải đối với n: nghiêng đĩa làm cả hai vế cùng đổi, và luôn bằng nhau.</p>
          </>
        )
      }
      note={
        che_do === 'gauss'
          ? 'Mũi tên cam là trường F tại vài điểm trên mặt. Kéo bán kính mặt cầu: với trường nguồn, thông lượng tăng như R³ (theo thể tích), không như R² (theo diện tích).'
          : 'Xoay pháp tuyến n (mũi tên xanh lá) bằng hai góc θ, φ; xoay khung nhìn bằng hai thanh dưới cùng. Mũi tên cam là trường F tại vài điểm trên đĩa.'
      }
    >
      <Plot x={[-2.2, 2.2]} y={[-1.9, 2.1]} width={480} height={440} grid={false} axes={false} label="Hình chiếu không gian của mặt và trường">
        {truc}
        {hinh()}
        {diemTruong.map((p, i) => {
          const [a, b] = muiTen(p, dai);
          return Number.isFinite(b[0]) ? <Arrow key={i} from={P2(a)} to={P2(b)} tone="phu" width={1.8} /> : null;
        })}
      </Plot>
    </Demo>
  );
}
