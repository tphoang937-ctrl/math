/**
 * Jacobian là hệ số co giãn diện tích: lưới chữ nhật trong mặt phẳng (u, v) biến dạng qua phép đổi biến
 * (u, v) ↦ (x, y). Kéo một ô và thu nhỏ nó: diện tích ảnh chia cho |J| Δu Δv tiến về 1.
 */
import { useMemo, useState } from 'preact/hooks';
import { Demo, DraggablePoint, Plot, Polygon, Select, Slider, Tex, clamp } from '../core';
import { fmt } from '../../../lib/math/format';
import { DuongGapKhuc } from './ve2d';
import type { Diem2 } from './lib/mat-cong';
import { PHEP_DOI_BIEN, anhBienO, dienTichAnhO } from './lib/tich-phan-boi';

export default function BienDangLuoi({
  phep = 'cuc',
  phep_chon,
  o,
  kich,
}: {
  phep?: string;
  /** cho phép chọn giữa các phép mẫu này (mặc định: tất cả) */
  phep_chon?: string[];
  /** góc dưới trái (u0, v0) của ô đang xét */
  o?: Diem2;
  /** cạnh ô h = Δu = Δv */
  kich?: number;
}) {
  const list = PHEP_DOI_BIEN.filter((p) => !phep_chon || phep_chon.includes(p.id));
  const [id, setId] = useState(phep);
  const P = list.find((p) => p.id === id) ?? list[0] ?? PHEP_DOI_BIEN[0]!;
  const rong = Math.min(P.u[1] - P.u[0], P.v[1] - P.v[0]);
  const [h0, setH] = useState(kich ?? rong / 8);
  const h = clamp(h0, rong / 400, rong / 3);
  const [g0, setG] = useState<Diem2>(o ?? [P.u[0] + (P.u[1] - P.u[0]) * 0.5, P.v[0] + (P.v[1] - P.v[0]) * 0.15]);
  const goc: Diem2 = [clamp(g0[0], P.u[0], P.u[1] - h), clamp(g0[1], P.v[0], P.v[1] - h)];

  const luoi = useMemo(() => {
    const k = 8;
    const mau = 60;
    const out: Diem2[][] = [];
    for (let i = 0; i <= k; i++) {
      const u = P.u[0] + ((P.u[1] - P.u[0]) * i) / k;
      const v = P.v[0] + ((P.v[1] - P.v[0]) * i) / k;
      out.push(Array.from({ length: mau + 1 }, (_, j) => P.T(u, P.v[0] + ((P.v[1] - P.v[0]) * j) / mau)));
      out.push(Array.from({ length: mau + 1 }, (_, j) => P.T(P.u[0] + ((P.u[1] - P.u[0]) * j) / mau, v)));
    }
    return out;
  }, [P]);
  const luoiUV = useMemo(() => {
    const k = 8;
    const out: Diem2[][] = [];
    for (let i = 0; i <= k; i++) {
      const u = P.u[0] + ((P.u[1] - P.u[0]) * i) / k;
      const v = P.v[0] + ((P.v[1] - P.v[0]) * i) / k;
      out.push([[u, P.v[0]], [u, P.v[1]]]);
      out.push([[P.u[0], v], [P.u[1], v]]);
    }
    return out;
  }, [P]);

  const S = dienTichAnhO(P.T, goc, [h, h]);
  const J = Math.abs(P.J(goc[0], goc[1]));
  const uoc = J * h * h;
  const tiSo = uoc > 1e-15 ? S / uoc : NaN;
  const oUV: Diem2[] = [goc, [goc[0] + h, goc[1]], [goc[0] + h, goc[1] + h], [goc[0], goc[1] + h]];
  const padU = 0.06 * (P.u[1] - P.u[0]);
  const padV = 0.06 * (P.v[1] - P.v[0]);
  const w = 320;
  const hXY = Math.round((w * (P.y[1] - P.y[0])) / (P.x[1] - P.x[0]));

  return (
    <Demo
      title="Jacobian: hệ số co giãn diện tích của phép đổi biến"
      controls={
        <>
          {list.length > 1 && (
            <Select
              label="Phép đổi biến"
              value={P.id}
              options={list.map((p) => ({ value: p.id, label: p.ten }))}
              onChange={(v) => {
                setId(v);
                const Q = PHEP_DOI_BIEN.find((p) => p.id === v)!;
                const r = Math.min(Q.u[1] - Q.u[0], Q.v[1] - Q.v[0]);
                setH(r / 8);
                setG([Q.u[0] + (Q.u[1] - Q.u[0]) * 0.5, Q.v[0] + (Q.v[1] - Q.v[0]) * 0.15]);
              }}
            />
          )}
          <Slider label="cạnh ô h = Δ" value={h} min={rong / 400} max={rong / 3} log onChange={setH} format={(v) => fmt(v, 3)} />
        </>
      }
      readout={
        <>
          <p>
            Ô {P.tenU} ∈ [{fmt(goc[0])}; {fmt(goc[0] + h)}], {P.tenV} ∈ [{fmt(goc[1])}; {fmt(goc[1] + h)}] có diện tích h² = {fmt(h * h, 4)}.
          </p>
          <p>
            Diện tích ảnh ≈ {fmt(S, 4)}. Hệ số co giãn |J| = {fmt(J, 4)} tại góc ô, nên |J| Δ{P.tenU} Δ{P.tenV} = {fmt(uoc, 4)}; tỉ số ≈ {fmt(tiSo, 3)}.
          </p>
          <p>
            {Number.isNaN(tiSo)
              ? `Tại góc ô J = 0: cạnh ${P.tenU} = 0 của ô bị ép thành một điểm (ảnh của ô vẫn có diện tích dương), nên không so được với |J| tại góc; dời ô ra xa ${P.tenU} = 0 để thấy tỉ số. Tập J = 0 có diện tích 0, không ảnh hưởng tới tích phân.`
              : Math.abs(tiSo - 1) < 0.01
                ? 'Tỉ số gần 1: với ô nhỏ, dx dy ≈ |J| du dv.'
                : 'Thu nhỏ h: tỉ số tiến về 1, đó là nội dung của công thức dx dy = |J| du dv.'}
          </p>
        </>
      }
      note={
        <>
          Kéo góc ô trong mặt phẳng ({P.tenU}, {P.tenV}) bên trái; hình phải là ảnh của lưới. <Tex tex={`${P.texT},\\quad ${P.texJ}`} />
        </>
      }
    >
      <div class="mc-doi">
        <Plot x={[P.u[0] - padU, P.u[1] + padU]} y={[P.v[0] - padV, P.v[1] + padV]} width={w} height={260} xLabel={P.tenU} yLabel={P.tenV} label={`Lưới chữ nhật trong mặt phẳng (${P.tenU}, ${P.tenV})`}>
          {luoiUV.map((d, i) => (
            <DuongGapKhuc key={i} diem={d} tone="nhat" net={1} />
          ))}
          <Polygon points={oUV} tone="xau" opacity={0.45} />
          <DraggablePoint
            x={goc[0]}
            y={goc[1]}
            label={`Góc ô (${P.tenU}, ${P.tenV})`}
            step={h / 2}
            tone="xau"
            onChange={(a, b) => setG([clamp(a, P.u[0], P.u[1] - h), clamp(b, P.v[0], P.v[1] - h)])}
          />
        </Plot>
        <Plot x={P.x} y={P.y} width={w} height={hXY} label={`Ảnh của lưới qua phép ${P.ten} trong mặt phẳng Oxy`}>
          {luoi.map((d, i) => (
            <DuongGapKhuc key={i} diem={d} tone="nhat" net={1} />
          ))}
          <Polygon points={anhBienO(P.T, goc, [h, h], 30)} tone="xau" opacity={0.45} />
        </Plot>
      </div>
    </Demo>
  );
}
