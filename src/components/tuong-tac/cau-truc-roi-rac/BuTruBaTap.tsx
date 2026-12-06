import { useState } from 'preact/hooks';
import { Demo, Slider } from '../core';
import { boiSoDem } from './lib/dem';

export interface BuTruBaTapProps {
  /** số phần tử của 7 miền: chỉ A, chỉ B, chỉ C, chỉ A∩B, chỉ A∩C, chỉ B∩C, A∩B∩C */
  mien?: number[];
  /** tên ba tập */
  ten?: [string, string, string];
  tieu_de?: string;
}

const MIEN = [
  { id: 'a', tap: [0], x: 95, y: 92 },
  { id: 'b', tap: [1], x: 245, y: 92 },
  { id: 'c', tap: [2], x: 170, y: 222 },
  { id: 'ab', tap: [0, 1], x: 170, y: 78 },
  { id: 'ac', tap: [0, 2], x: 122, y: 160 },
  { id: 'bc', tap: [1, 2], x: 218, y: 160 },
  { id: 'abc', tap: [0, 1, 2], x: 170, y: 132 },
] as const;

const BUOC = ['Chưa đếm', 'Cộng |A|, |B|, |C|', 'Trừ các giao đôi một', 'Cộng giao ba tập'];

export default function BuTruBaTap({ mien = [10, 8, 6, 4, 3, 2, 1], ten = ['A', 'B', 'C'], tieu_de }: BuTruBaTapProps) {
  const [buoc, setBuoc] = useState(0);
  const tong = (tap: number[]) => MIEN.reduce((s, m, i) => (tap.every((t) => (m.tap as readonly number[]).includes(t)) ? s + mien[i]! : s), 0);
  const don = [0, 1, 2].map((i) => tong([i]));
  const doi = [
    [0, 1],
    [0, 2],
    [1, 2],
  ].map((p) => tong(p));
  const ba = tong([0, 1, 2]);
  const S1 = don.reduce((a, b) => a + b, 0);
  const S2 = doi.reduce((a, b) => a + b, 0);
  const tam = [0, S1, S1 - S2, S1 - S2 + ba][buoc]!;
  const hop = mien.reduce((a, b) => a + b, 0);
  const [A, B, C] = ten;

  const dong = [
    <>
      Cộng lực lượng từng tập: {don.join(' + ')} = {S1}.
    </>,
    <>
      Trừ giao đôi một: |{A}∩{B}| + |{A}∩{C}| + |{B}∩{C}| = {doi.join(' + ')} = {S2}; còn {S1} − {S2} = {S1 - S2}.
    </>,
    <>
      Cộng giao ba tập: |{A}∩{B}∩{C}| = {ba}; được {S1 - S2} + {ba} = {S1 - S2 + ba}.
    </>,
  ];

  return (
    <Demo
      title={tieu_de ?? 'Bù trừ ba tập: mỗi miền được đếm bao nhiêu lần?'}
      controls={<Slider label="Bước" value={buoc} min={0} max={3} step={1} onChange={setBuoc} format={(v) => `${v}: ${BUOC[v]}`} />}
      readout={
        <>
          {dong.slice(0, buoc).map((d, i) => (
            <p key={i}>{d}</p>
          ))}
          <p data-testid="tong-tam">
            Tổng tạm thời: <strong>{tam}</strong>
            {buoc === 3 ? ` = |${A} ∪ ${B} ∪ ${C}| (đếm trực tiếp 7 miền cũng được ${hop}).` : '.'}
          </p>
        </>
      }
      note="Số nhỏ trong ô tròn là số lần miền đó đã được đếm sau bước đang xem. Miền thuộc đúng r tập được đếm r lần ở bước 1, r − C(r,2) lần sau bước 2…, và đúng 1 lần ở cuối."
    >
      <svg class="ctrr-svg dem-bu-tru" viewBox="0 0 340 290" style={{ maxWidth: '420px', margin: '0 auto' }}>
        <circle cx="135" cy="115" r="78" class="vong" />
        <circle cx="205" cy="115" r="78" class="vong" />
        <circle cx="170" cy="178" r="78" class="vong" />
        <text x="48" y="40" class="ten-tap">
          {A}
        </text>
        <text x="284" y="40" class="ten-tap">
          {B}
        </text>
        <text x="258" y="270" class="ten-tap">
          {C}
        </text>
        {MIEN.map((m, i) => {
          const r = m.tap.length;
          const boi = boiSoDem(r, buoc);
          return (
            <g key={m.id} data-mien={m.id} class={`mien-dem ${buoc === 0 ? '' : boi === 1 ? 'dung' : boi === 0 ? 'thieu' : 'thua'}`}>
              <text x={m.x} y={m.y} text-anchor="middle" class="so-pt">
                {mien[i]}
              </text>
              <circle cx={m.x} cy={m.y + 15} r="9" />
              <text x={m.x} y={m.y + 19} text-anchor="middle" class="boi">
                {boi}
              </text>
            </g>
          );
        })}
      </svg>
    </Demo>
  );
}
