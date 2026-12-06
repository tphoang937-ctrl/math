/**
 * Khối lượng vật thể tròn xoay trong toạ độ trụ, cộng theo hai cách:
 *  - lát ngang (cố định z, lát là hình tròn), ứng với thứ tự dr dφ trước, dz sau;
 *  - ống trụ (cố định r, ống cao từ mặt dưới tới mặt trên), ứng với dz trước, rồi dφ, dr.
 * Hình trái là mặt cắt dọc qua trục Oz, hình phải là vật thể 3D với lát/ống đang xét.
 */
import { useMemo, useState } from 'preact/hooks';
import { Demo, Plot, Polygon, Segment, Select, Slider, clamp } from '../core';
import { fmt } from '../../../lib/math/format';
import KhungXoay3D, { chuoiDiem } from './KhungXoay3D';
import { DuongGapKhuc } from './ve2d';
import type { Diem2, Diem3 } from './lib/mat-cong';
import {
  VAT_THE_MAU,
  MAT_DO_KHOI,
  banKinhLat,
  khoiLuongDenR,
  khoiLuongDenZ,
  khoiLuongVatThe,
  latCatZ,
} from './lib/tich-phan-boi';

type Cach = 'lat-z' | 'ong-r';

const vong = (r: number, z: number, k = 48): Diem3[] =>
  Array.from({ length: k + 1 }, (_, i) => [r * Math.cos((2 * Math.PI * i) / k), r * Math.sin((2 * Math.PI * i) / k), z]);

export default function LatCatVatThe({
  vat_the = 'hai-non',
  vat_the_chon,
  mat_do = 'mot',
  che_do = 'lat-z',
}: {
  vat_the?: string;
  vat_the_chon?: string[];
  mat_do?: string;
  che_do?: Cach;
}) {
  const list = VAT_THE_MAU.filter((v) => (vat_the_chon ?? [vat_the]).includes(v.id));
  const [id, setId] = useState(vat_the);
  const V = list.find((v) => v.id === id) ?? list[0] ?? VAT_THE_MAU[0]!;
  const [idRho, setIdRho] = useState(mat_do);
  const D = MAT_DO_KHOI.find((d) => d.id === idRho) ?? MAT_DO_KHOI[0]!;
  const [cach, setCach] = useState<Cach>(che_do);
  const [z0, setZ] = useState((V.z[0] + V.z[1]) / 2);
  const [r0, setR] = useState(V.R / 2);
  const z = clamp(z0, V.z[0], V.z[1]);
  const r = clamp(r0, 0, V.R);
  const [quay, setQuay] = useState(-0.6);
  const [nghieng, setNghieng] = useState(0.35);

  const M = useMemo(() => khoiLuongVatThe(V, D.rho), [V, D]);
  const daCong = useMemo(() => (cach === 'lat-z' ? khoiLuongDenZ(V, D.rho, z) : khoiLuongDenR(V, D.rho, r)), [V, D, cach, z, r]);
  const b = banKinhLat(V, z);
  const latZ = latCatZ(V, D.rho, z);

  const k = 80;
  const rs = Array.from({ length: k + 1 }, (_, i) => (V.R * i) / k);
  const matCat: Diem2[] = [
    ...rs.map((t) => [t, V.duoi(t)] as Diem2),
    ...[...rs].reverse().map((t) => [t, V.tren(t)] as Diem2),
    ...rs.map((t) => [-t, V.tren(t)] as Diem2),
    ...[...rs].reverse().map((t) => [-t, V.duoi(t)] as Diem2),
  ];
  let phanDaCong: Diem2[][] = [];
  if (cach === 'lat-z') {
    const zs = Array.from({ length: k + 1 }, (_, i) => V.z[0] + ((z - V.z[0]) * i) / k);
    const bs = zs.map((t) => Math.max(0, banKinhLat(V, t)));
    phanDaCong = [[...zs.map((t, i) => [bs[i]!, t] as Diem2), ...[...zs].reverse().map((t, i) => [-bs[k - i]!, t] as Diem2)]];
  } else {
    const ts = Array.from({ length: k + 1 }, (_, i) => (r * i) / k);
    const phai: Diem2[] = [...ts.map((t) => [t, V.duoi(t)] as Diem2), ...[...ts].reverse().map((t) => [t, V.tren(t)] as Diem2)];
    phanDaCong = [phai, phai.map(([a, c]) => [-a, c] as Diem2)];
  }
  const tiLe = Math.round((100 * daCong) / M);
  const pad = 0.1 * Math.max(2 * V.R, V.z[1] - V.z[0]);
  const xv: Diem2 = [-V.R - pad, V.R + pad];
  const zv: Diem2 = [V.z[0] - pad, V.z[1] + pad];
  const w = 320;
  const h = Math.round((w * (zv[1] - zv[0])) / (xv[1] - xv[0]));

  return (
    <Demo
      title="Khối lượng vật thể: cộng các lát ngang hoặc các ống trụ"
      controls={
        <>
          {list.length > 1 && <Select label="Vật thể" value={V.id} options={list.map((v) => ({ value: v.id, label: v.ten }))} onChange={setId} />}
          <Select label="Mật độ" value={D.id} options={MAT_DO_KHOI.map((d) => ({ value: d.id, label: d.ten }))} onChange={setIdRho} />
          <Select
            label="Cách cắt"
            value={cach}
            options={[
              { value: 'lat-z', label: 'lát ngang theo z' },
              { value: 'ong-r', label: 'ống trụ theo r' },
            ]}
            onChange={(v) => setCach(v as Cach)}
          />
          {cach === 'lat-z' ? (
            <Slider label="cao độ z" value={z} min={V.z[0]} max={V.z[1]} step={(V.z[1] - V.z[0]) / 100} onChange={setZ} />
          ) : (
            <Slider label="bán kính ống r" value={r} min={0} max={V.R} step={V.R / 100} onChange={setR} />
          )}
        </>
      }
      readout={
        <>
          {cach === 'lat-z' ? (
            <p>
              Lát z = {fmt(z)}: {b > 1e-4 * V.R
                ? `hình tròn bán kính ${fmt(b)}, tích phân của ρ trên lát ≈ ${fmt(latZ)}`
                : b >= 0
                  ? 'lát chỉ là một điểm trên trục Oz (diện tích 0)'
                  : 'lát rỗng'}. Khối lượng phần z ≤ {fmt(z)} ≈ {fmt(daCong)}, bằng {tiLe}% toàn bộ M ≈ {fmt(M)}.
            </p>
          ) : (
            <p>
              Ống trụ bán kính {fmt(r)}, cao từ z = {fmt(V.duoi(r))} tới z = {fmt(V.tren(r))}. Khối lượng phần r ≤ {fmt(r)} ≈ {fmt(daCong)}, bằng {tiLe}% toàn bộ M ≈ {fmt(M)}.
            </p>
          )}
          <p>Hai cách cắt cho cùng một M: đó là định lý Fubini cho tích phân bội ba trong toạ độ trụ (phần tử thể tích r dr dφ dz).</p>
        </>
      }
      note={`Vật thể ${V.ten} (${V.tex.replace(/\\le/g, '≤').replace(/\\sqrt\{([^}]*)\}/g, '√($1)').replace(/\^2/g, '²')}), mật độ ${D.ten}. Hình trái: mặt cắt bởi mặt phẳng y = 0, phần tô đậm là phần đã cộng. Kéo hình 3D để xoay.`}
    >
      <div class="mc-doi">
        <Plot x={xv} y={zv} width={w} height={h} xLabel="x" yLabel="z" label={`Mặt cắt dọc của vật thể ${V.ten}`}>
          <Polygon points={matCat} tone="nhat" opacity={0.15} />
          {phanDaCong.map((p, i) => (
            <Polygon key={i} points={p} tone="chinh" opacity={0.35} />
          ))}
          <DuongGapKhuc diem={[...matCat, matCat[0]!]} tone="phu" net={2} />
          {cach === 'lat-z'
            ? b > 0 && <Segment from={[-b, z]} to={[b, z]} tone="xau" width={4} />
            : [r, -r].map((x) => <Segment key={x} from={[x, V.duoi(r)]} to={[x, V.tren(r)]} tone="xau" width={4} />)}
        </Plot>
        <KhungXoay3D
          x={[-V.R, V.R]}
          y={[-V.R, V.R]}
          z={V.z}
          quay={quay}
          nghieng={nghieng}
          onXoay={(q, g) => {
            setQuay(q);
            setNghieng(g);
          }}
          tiLeZ={(0.5 * (V.z[1] - V.z[0])) / V.R}
          nhan={`Vật thể ${V.ten} với ${cach === 'lat-z' ? 'lát ngang' : 'ống trụ'} đang xét`}
          ve={(chieu) => (
            <>
              <g class="tt-nhat">
                {[0.25, 0.5, 0.75, 1].flatMap((t) => [
                  <polyline key={`d${t}`} points={chuoiDiem(chieu, vong(t * V.R, V.duoi(t * V.R)))} fill="none" style={{ stroke: 'var(--c)' }} stroke-width={1} />,
                  <polyline key={`t${t}`} points={chuoiDiem(chieu, vong(t * V.R, V.tren(t * V.R)))} fill="none" style={{ stroke: 'var(--c)' }} stroke-width={1} />,
                ])}
                {Array.from({ length: 12 }, (_, i) => {
                  const a = (Math.PI * i) / 6;
                  const kt = (t: number, zz: number): Diem3 => [t * Math.cos(a), t * Math.sin(a), zz];
                  const p = [...rs.map((t) => kt(t, V.duoi(t))), ...[...rs].reverse().map((t) => kt(t, V.tren(t)))];
                  return <polyline key={`m${i}`} points={chuoiDiem(chieu, p)} fill="none" style={{ stroke: 'var(--c)' }} stroke-width={1} />;
                })}
              </g>
              {cach === 'lat-z' && b > 0 && (
                <polygon points={chuoiDiem(chieu, vong(b, z))} class="tt-xau" style={{ fill: 'var(--c)', fillOpacity: 0.45, stroke: 'var(--c)' }} />
              )}
              {cach === 'ong-r' && r > 0 && (
                <polygon
                  points={chuoiDiem(chieu, [...vong(r, V.duoi(r)), ...vong(r, V.tren(r)).reverse()])}
                  class="tt-xau"
                  style={{ fill: 'var(--c)', fillOpacity: 0.3, stroke: 'var(--c)' }}
                />
              )}
            </>
          )}
        />
      </div>
    </Demo>
  );
}
