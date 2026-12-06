import { useState } from 'preact/hooks';
import { Arrow, Demo, DraggablePoint, Label, Plot, Polygon, Segment, Toggle, clamp } from '../../core';
import { dienTichCoDau } from '../lib/dinh-thuc';
import { so, thuaSo } from './chung/chu';
import { Tex } from './chung/Tex';

type V2 = [number, number];

export interface DinhThucDienTichProps {
  /** cột 1 của ma trận */
  u?: V2;
  /** cột 2 của ma trận */
  v?: V2;
}

const R = 5;
/** số thập phân trong LaTeX dùng dấu phẩy */
const texSo = (x: number) => String(x).replace('.', '{,}');
const lam = (x: number) => Math.round(x * 100) / 100 + 0;

/** Chiếu vuông góc điểm p lên đường thẳng đi qua g với vectơ chỉ phương d. */
export function chieuLenDuong(p: V2, g: V2, d: V2): V2 {
  const dd = d[0] * d[0] + d[1] * d[1];
  if (dd === 0) return g;
  const t = ((p[0] - g[0]) * d[0] + (p[1] - g[1]) * d[1]) / dd;
  return [g[0] + t * d[0], g[1] + t * d[1]];
}

/**
 * Định thức 2×2 là diện tích có dấu của hình bình hành dựng trên hai cột u, v.
 * Kéo đầu hai vectơ; thử ba phép biến đổi cột: đổi chỗ (đổi dấu), nhân một cột với k (nhân k),
 * cộng bội của u vào v (trượt v song song với u: diện tích không đổi).
 */
export default function DinhThucDienTich({ u: u0 = [3, 1], v: v0 = [1, 2] }: DinhThucDienTichProps) {
  const [u, setU] = useState<V2>(u0);
  const [v, setV] = useState<V2>(v0);
  const [truot, setTruot] = useState(false);
  const [goc, setGoc] = useState<V2>(v0);

  const D = lam(dienTichCoDau(u, v));
  const huong =
    D === 0
      ? 'u và v cùng phương: hình bình hành bị dẹt thành đoạn thẳng, det = 0.'
      : D > 0
        ? 'Quay từ u sang v ngược chiều kim đồng hồ (hướng dương): det > 0.'
        : 'Quay từ u sang v cùng chiều kim đồng hồ (hướng bị lật): det < 0.';
  const t = (() => {
    const dd = u[0] * u[0] + u[1] * u[1];
    return dd === 0 ? 0 : lam(((v[0] - goc[0]) * u[0] + (v[1] - goc[1]) * u[1]) / dd);
  })();

  const batTruot = (b: boolean) => {
    setTruot(b);
    setGoc(v);
  };
  const datU = (x: V2) => {
    setU(x);
    setGoc(v);
  };

  return (
    <Demo
      title="Định thức cấp 2 là diện tích có dấu"
      controls={
        <>
          <button
            type="button"
            onClick={() => {
              setU(v);
              setV(u);
              setGoc(u);
            }}
          >
            Đổi chỗ u và v
          </button>
          <button type="button" onClick={() => datU([lam(2 * u[0]), lam(2 * u[1])])}>
            Nhân u với 2
          </button>
          <button type="button" onClick={() => datU([lam(-u[0]), lam(-u[1])])}>
            Nhân u với −1
          </button>
          <Toggle label="Chỉ trượt v song song với u (cộng bội của cột 1 vào cột 2)" checked={truot} onChange={batTruot} />
          <button
            type="button"
            onClick={() => {
              setU(u0);
              setV(v0);
              setGoc(v0);
            }}
          >
            Đặt lại
          </button>
        </>
      }
      readout={
        <div>
          <p data-det={String(D)}>
            <Tex tex={`\\det\\begin{pmatrix} ${texSo(u[0])} & ${texSo(v[0])} \\\\ ${texSo(u[1])} & ${texSo(v[1])} \\end{pmatrix}`} />{' '}
            = {so(u[0])}·{thuaSo(so(v[1]))} − {so(u[1])}·{thuaSo(so(v[0]))} ={' '}
            <strong>{so(D)}</strong>
          </p>
          <p>Diện tích hình bình hành: |det| = {so(Math.abs(D))}.</p>
          <p>{huong}</p>
          {truot && (
            <p>
              v = v₀ + t·u với t = {so(t)}: đáy u và chiều cao không đổi nên det giữ nguyên.
            </p>
          )}
        </div>
      }
      note="Kéo đầu hai mũi tên (hoặc dùng phím mũi tên). Màu xanh: det dương, màu đỏ: det âm."
    >
      <Plot x={[-R, R]} y={[-3, 4.5]} width={600} height={450} label="Hình bình hành dựng trên hai cột u, v">
        <Polygon points={[[0, 0], u, [u[0] + v[0], u[1] + v[1]], v]} tone={D > 0 ? 'tot' : D < 0 ? 'xau' : 'nhat'} opacity={0.3} />
        {truot && (
          <Segment from={[goc[0] - 10 * u[0], goc[1] - 10 * u[1]]} to={[goc[0] + 10 * u[0], goc[1] + 10 * u[1]]} tone="nhat" dashed />
        )}
        <Arrow to={u} tone="chinh" />
        <Arrow to={v} tone="phu" />
        <Label x={u[0] + 0.3} y={u[1] - 0.35} text="u (cột 1)" tone="chinh" />
        <Label x={v[0] + 0.3} y={v[1] + 0.25} text="v (cột 2)" tone="phu" />
        <DraggablePoint
          x={u[0]}
          y={u[1]}
          label="Đầu vectơ u (cột 1)"
          tone="chinh"
          step={0.5}
          constrain={(x, y) => [clamp(Math.round(x * 2) / 2, -R, R), clamp(Math.round(y * 2) / 2, -R, R)]}
          onChange={(x, y) => datU([x, y])}
        />
        <DraggablePoint
          x={v[0]}
          y={v[1]}
          label="Đầu vectơ v (cột 2)"
          tone="phu"
          step={0.5}
          constrain={(x, y) => {
            if (truot) {
              const [px, py] = chieuLenDuong([x, y], goc, u);
              return [lam(px), lam(py)];
            }
            return [clamp(Math.round(x * 2) / 2, -R, R), clamp(Math.round(y * 2) / 2, -R, R)];
          }}
          onChange={(x, y) => setV([x, y])}
        />
      </Plot>
    </Demo>
  );
}
