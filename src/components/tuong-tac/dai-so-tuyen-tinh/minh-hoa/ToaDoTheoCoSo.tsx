import { useState } from 'preact/hooks';
import { Arrow, Demo, DraggablePoint, Label, Plot, Segment, Tex, clamp } from '../../core';
import { toNumber, toTex, toText, type PhanSo } from '../lib/phan-so';
import { laDocLap, toaDoTheoCoSo } from '../lib/khong-gian';
import { diem } from './chung/chu';
import { tuThapPhan } from './chung/thap-phan';

type V2 = [number, number];

export interface ToaDoTheoCoSoProps {
  b1?: V2;
  b2?: V2;
  x?: V2;
}

const R = 5;
const soTex = (v: number) => toTex(tuThapPhan(v));
const pm = (a: number[][]) => `\\begin{pmatrix} ${a.map((h) => h.map(soTex).join(' & ')).join(' \\\\ ')} \\end{pmatrix}`;
const pmTex = (c: PhanSo[]) => `\\begin{pmatrix} ${c.map(toTex).join(' \\\\ ')} \\end{pmatrix}`;
const luoi = (x: number, y: number): V2 => [clamp(Math.round(x * 2) / 2, -R, R), clamp(Math.round(y * 2) / 2, -R, R)];

/**
 * Cùng một vectơ x, đổi cơ sở thì đổi toạ độ: [x]_B = (c₁; c₂) nghĩa là x = c₁b₁ + c₂b₂.
 * Lưới nghiêng vẽ các đường c₁ = hằng, c₂ = hằng của cơ sở B.
 */
export default function ToaDoTheoCoSo({ b1: b10 = [2, 1], b2: b20 = [-1, 1], x: x0 = [3, 3] }: ToaDoTheoCoSoProps) {
  const [b1, setB1] = useState<V2>(b10);
  const [b2, setB2] = useState<V2>(b20);
  const [x, setX] = useState<V2>(x0);
  const B = [b1.map(tuThapPhan), b2.map(tuThapPhan)];
  const coSo = laDocLap(B);
  const c = coSo ? toaDoTheoCoSo(B, x.map(tuThapPhan)) : null;
  const c1 = c ? toNumber(c[0]!) : 0;
  const p1: V2 = [c1 * b1[0], c1 * b1[1]];

  const duong: [V2, V2][] = [];
  if (coSo)
    for (let k = -8; k <= 8; k++) {
      duong.push([
        [k * b1[0] - 12 * b2[0], k * b1[1] - 12 * b2[1]],
        [k * b1[0] + 12 * b2[0], k * b1[1] + 12 * b2[1]],
      ]);
      duong.push([
        [k * b2[0] - 12 * b1[0], k * b2[1] - 12 * b1[1]],
        [k * b2[0] + 12 * b1[0], k * b2[1] + 12 * b1[1]],
      ]);
    }

  return (
    <Demo
      title="Toạ độ của một vectơ theo cơ sở B"
      readout={
        <div>
          <p>[x]_E = {diem(x)} (toạ độ theo cơ sở chính tắc e₁, e₂).</p>
          {c ? (
            <>
              <p>
                [x]_B = ({toText(c[0]!)}; {toText(c[1]!)}), tức là x = {toText(c[0]!)}·b₁ + ({toText(c[1]!)})·b₂.
              </p>
              <p data-ma-tran-chuyen={`${b1[0]},${b2[0]};${b1[1]},${b2[1]}`}>
                Ma trận chuyển từ cơ sở chính tắc sang B có các cột là b₁, b₂:{' '}
                <Tex
                  tex={`P = ${pm([
                    [b1[0], b2[0]],
                    [b1[1], b2[1]],
                  ])},\\quad x = P\\,[x]_B:\\ ${pm([[x[0]], [x[1]]])} = ${pm([
                    [b1[0], b2[0]],
                    [b1[1], b2[1]],
                  ])}${pmTex([c[0]!, c[1]!])}.`}
                />
              </p>
            </>
          ) : (
            <p>B = {'{'}b₁, b₂{'}'} không phải cơ sở của ℝ²: hai vectơ cùng phương, không biểu diễn được mọi vectơ.</p>
          )}
        </div>
      }
      note="Kéo b₁, b₂ để đổi cơ sở và kéo x. Đếm số ô của lưới nghiêng theo hướng b₁ rồi b₂ để đọc [x]_B."
    >
      <Plot x={[-R, R]} y={[-R * 0.75, R * 0.75]} width={600} height={450} label="Lưới toạ độ của cơ sở B">
        {duong.map(([p, q], i) => (
          <Segment key={i} from={p} to={q} tone="phu" width={0.8} />
        ))}
        {c && (
          <>
            <Segment from={[0, 0]} to={p1} tone="chinh" width={2} dashed />
            <Segment from={p1} to={x} tone="nhan" width={2} dashed />
          </>
        )}
        <Arrow to={b1} tone="chinh" />
        <Arrow to={b2} tone="nhan" />
        <Arrow to={x} tone="tot" width={2.5} />
        <Label x={b1[0] + 0.2} y={b1[1] - 0.35} text="b₁" tone="chinh" />
        <Label x={b2[0] + 0.2} y={b2[1] + 0.2} text="b₂" tone="nhan" />
        <Label x={x[0] + 0.25} y={x[1] + 0.2} text="x" tone="tot" />
        <DraggablePoint x={b1[0]} y={b1[1]} label="Đầu vectơ b₁" tone="chinh" step={0.5} constrain={luoi} onChange={(a, b) => setB1([a, b])} />
        <DraggablePoint x={b2[0]} y={b2[1]} label="Đầu vectơ b₂" tone="nhan" step={0.5} constrain={luoi} onChange={(a, b) => setB2([a, b])} />
        <DraggablePoint x={x[0]} y={x[1]} label="Đầu vectơ x" tone="tot" step={0.5} constrain={luoi} onChange={(a, b) => setX([a, b])} />
      </Plot>
    </Demo>
  );
}
