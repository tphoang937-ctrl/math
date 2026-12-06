/** Bản đồ đường mức (2D) đồng bộ với mặt 3D: các mức đều nhau (nhạt) và một mức c được tô đậm. */
import type { ComponentChildren } from 'preact';
import { useMemo } from 'preact/hooks';
import { Plot, usePlot } from '../core';
import { duongMuc, cacMuc, type Luoi, type Diem2 } from './lib/mat-cong';

function CacDoan({ doan, lop, net }: { doan: [Diem2, Diem2][]; lop: string; net: number }) {
  const s = usePlot();
  const d = doan
    .map(([a, b]) => `M${s.px(a[0]).toFixed(1)} ${s.py(a[1]).toFixed(1)}L${s.px(b[0]).toFixed(1)} ${s.py(b[1]).toFixed(1)}`)
    .join('');
  return <path class={`${lop}`} d={d} fill="none" style={{ stroke: 'var(--c)' }} stroke-width={net} />;
}

export default function BanDoDuongMuc({
  luoi,
  x,
  y,
  z,
  soMuc = 9,
  mucNoiBat,
  nhan,
  children,
}: {
  luoi: Luoi;
  x: Diem2;
  y: Diem2;
  z: Diem2;
  soMuc?: number;
  mucNoiBat?: number;
  nhan: string;
  children?: ComponentChildren;
}) {
  const muc = useMemo(() => cacMuc(z[0], z[1], soMuc), [z[0], z[1], soMuc]);
  const nen = useMemo(() => muc.flatMap((c) => duongMuc(luoi, c)), [luoi, muc]);
  const noiBat = useMemo(() => (mucNoiBat === undefined ? [] : duongMuc(luoi, mucNoiBat)), [luoi, mucNoiBat]);
  const w = 360;
  const h = Math.round((w * (y[1] - y[0])) / (x[1] - x[0]));
  return (
    <Plot x={x} y={y} width={w} height={h} label={nhan}>
      <CacDoan doan={nen} lop="tt-nhat" net={1} />
      <CacDoan doan={noiBat} lop="tt-nhan" net={3} />
      {children}
    </Plot>
  );
}
