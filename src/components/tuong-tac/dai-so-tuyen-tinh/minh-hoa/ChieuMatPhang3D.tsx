import { useState } from 'preact/hooks';
import { Demo, NumberInput, Slider, Tex } from '../../core';
import { ps, toNumber, toTex, toText, laKhong, type PhanSo } from '../lib/phan-so';
import { toTexMaTran } from '../lib/ma-tran';
import { binhPhuongToiThieuPS } from '../lib/euclid';
import { so } from './chung/chu';
import Khung3D, { type Vecto3D } from './chung/Khung3D';

type V3 = [number, number, number];

export interface ChieuMatPhang3DProps {
  a1?: V3;
  a2?: V3;
  b?: V3;
  /** tên hiển thị của a₁, a₂, b (ví dụ cột 1, cột x, vectơ y trong hồi quy) */
  ten?: [string, string, string];
  tieuDe?: string;
}

const vTex = (v: PhanSo[]) => `(${v.map(toTex).join(',\\ ')})`;
const vText = (v: PhanSo[]) => v.map(toText).join(',');
const lam = (x: number) => Math.round(x * 100) / 100 + 0;

/**
 * Chiếu b ∈ ℝ³ lên mặt phẳng W = span{a₁, a₂} (không gian cột của A = [a₁ a₂]).
 * Giải phương trình chuẩn AᵀA x̂ = Aᵀb chính xác, vẽ p = Ax̂ và e = b − p ⊥ W;
 * một điểm thử q trên W cho thấy ‖b − q‖² = ‖e‖² + ‖p − q‖² ≥ ‖e‖².
 */
export default function ChieuMatPhang3D({
  a1: a10 = [1, 1, 1],
  a2: a20 = [0, 1, 2],
  b: b0 = [6, 0, 0],
  ten = ['a₁', 'a₂', 'b'],
  tieuDe,
}: ChieuMatPhang3DProps) {
  const [cot, setCot] = useState<[V3, V3, V3]>([[...a10], [...a20], [...b0]]);
  const [st, setSt] = useState<[number, number]>([1, 0]);
  const [quay, setQuay] = useState(0.9);
  const [nghieng, setNghieng] = useState(0.35);
  const [a1, a2, b] = cot;

  const A = [0, 1, 2].map((i) => [ps(a1[i]!), ps(a2[i]!)]);
  const B = b.map((x) => ps(x));
  const r = binhPhuongToiThieuPS(A, B);

  const sua = (c: number, j: number, x: number) =>
    setCot(cot.map((v, i) => (i === c ? (v.map((y, t) => (t === j ? Math.round(x) : y)) as V3) : v)) as [V3, V3, V3]);

  const R = Math.max(3, ...cot.flat().map(Math.abs)) + 0.5;
  const so3 = (v: PhanSo[]) => v.map(toNumber) as V3;
  const q: V3 = [0, 1, 2].map((i) => st[0] * a1[i]! + st[1] * a2[i]!) as V3;
  const kcThu = b.reduce((s, x, i) => s + (x - q[i]!) ** 2, 0);

  const vecto: Vecto3D[] = [
    { to: a1, tone: 'chinh', nhan: ten[0] },
    { to: a2, tone: 'chinh', nhan: ten[1] },
    { to: b, tone: 'phu', nhan: ten[2] },
  ];
  if (r) {
    const p = so3(r.hinhChieu);
    vecto.push({ to: p, tone: 'tot', nhan: 'p', net: 4 });
    if (!r.saiSo.every(laKhong)) vecto.push({ from: p, to: b, tone: 'xau', nhan: 'e', dut: true, net: 2.5 });
    vecto.push({ from: q, to: b, tone: 'nhat', dut: true, net: 1.5 });
    vecto.push({ from: p, to: q, tone: 'nhat', net: 1.5 });
  }

  return (
    <Demo
      title={tieuDe ?? 'Chiếu một vectơ lên mặt phẳng trong ℝ³'}
      controls={
        <>
          <div class="dstt-toa-do">
            {cot.map((v, c) => (
              <fieldset key={c} class={c < 2 ? 'tt-chinh' : 'tt-phu'}>
                <legend>{ten[c]} = (x; y; z)</legend>
                {(['x', 'y', 'z'] as const).map((tr, j) => (
                  <NumberInput key={tr} label={`${ten[c]}, toạ độ ${tr}`} value={v[j]!} step={1} onChange={(x) => sua(c, j, x)} />
                ))}
              </fieldset>
            ))}
          </div>
          {r && (
            <>
              <Slider label={`Điểm thử q: hệ số của ${ten[0]}`} value={st[0]} min={-6} max={6} step={0.1} onChange={(s) => setSt([s, st[1]])} />
              <Slider label={`Điểm thử q: hệ số của ${ten[1]}`} value={st[1]} min={-6} max={6} step={0.1} onChange={(t) => setSt([st[0], t])} />
              <button type="button" onClick={() => setSt(r.x.map(toNumber) as [number, number])}>
                Đưa q về hình chiếu p
              </button>
            </>
          )}
        </>
      }
      readout={
        r ? (
          <div>
            <p data-x-mu={vText(r.x)}>
              Phương trình chuẩn <Tex tex={`A^TA\\,\\hat x = A^Tb`} /> với <Tex tex={`A = [\\,${ten[0]}\\ \\ ${ten[1]}\\,]`} />:{' '}
              <Tex tex={`${toTexMaTran(r.AtA)}\\hat x = ${toTexMaTran(r.Atb.map((x) => [x]))} \\Rightarrow \\hat x = ${vTex(r.x)}`} />
            </p>
            <p data-p={vText(r.hinhChieu)}>
              Hình chiếu <Tex tex={`p = A\\hat x = ${vTex(r.hinhChieu)}`} />
            </p>
            <p data-e={vText(r.saiSo)}>
              Sai số <Tex tex={`e = b - p = ${vTex(r.saiSo)}`} />, ‖e‖² = {toText(r.binhPhuongSaiSo)}. Kiểm tra e ⊥ {ten[0]}, e ⊥ {ten[1]}:{' '}
              <Tex tex={`A^Te = (0,\\ 0)`} />.
            </p>
            {r.saiSo.every(laKhong) && <p class="tt-ok">{ten[2]} nằm trong mặt phẳng: hệ Ax = b có nghiệm đúng, hình chiếu là chính nó.</p>}
            <p data-kc-thu={String(lam(kcThu))}>
              Điểm thử q = {so(lam(st[0]))}·{ten[0]} + {so(lam(st[1]))}·{ten[1]}: ‖{ten[2]} − q‖² = {so(lam(kcThu))} ={' '}
              ‖e‖² + ‖p − q‖² = {toText(r.binhPhuongSaiSo)} + {so(lam(kcThu - toNumber(r.binhPhuongSaiSo)))} ≥ ‖e‖².
            </p>
          </div>
        ) : (
          <p class="tt-bad">
            {ten[0]} và {ten[1]} cùng phương: chúng không xác định một mặt phẳng (AᵀA suy biến). Đổi một vectơ để được hai vectơ độc lập.
          </p>
        )
      }
      note="Sửa toạ độ (số nguyên), kéo khung để xoay. Mũi tên đỏ nét đứt e đi từ p tới b, vuông góc với mặt phẳng. Kéo hai thanh trượt để di chuyển điểm thử q trên mặt phẳng: khoảng cách tới b nhỏ nhất đúng khi q trùng p."
    >
      <Khung3D
        quay={quay}
        nghieng={nghieng}
        onXoay={(a, g) => {
          setQuay(a);
          setNghieng(g);
        }}
        R={R}
        nhan={`Mặt phẳng sinh bởi ${ten[0]}, ${ten[1]}, vectơ ${ten[2]} và hình chiếu của nó`}
        vecto={vecto}
        matPhang={r ? [{ coSo: [a1, a2], tone: 'phu' }] : []}
        diem={r ? [{ p: q, tone: 'nhan', nhan: 'q' }] : []}
      />
    </Demo>
  );
}
