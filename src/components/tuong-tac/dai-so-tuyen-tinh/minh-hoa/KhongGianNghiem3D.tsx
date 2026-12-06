import { useState } from 'preact/hooks';
import { Demo, NumberInput, Select, Tex } from '../../core';
import { ps, toNumber, toTex } from '../lib/phan-so';
import { coSoKhongGianNghiem, toHopTex } from '../lib/khong-gian';
import { hang } from '../lib/ma-tran';
import { chiSo } from './chung/chu';
import Khung3D, { type Tone } from './chung/Khung3D';

type V3 = [number, number, number];

export interface KhongGianNghiem3DProps {
  /** ma trận hệ số của hệ thuần nhất Ax = 0, 1 tới 3 hàng, 3 cột, số nguyên */
  A?: V3[];
  tieuDe?: string;
}

const TONE: Tone[] = ['chinh', 'nhan', 'tot'];
const THEM: V3[] = [
  [1, 1, 1],
  [1, -1, 0],
  [0, 1, -1],
];

/**
 * Hệ thuần nhất Ax = 0 với 3 ẩn: mỗi phương trình là một mặt phẳng qua gốc (vuông góc với hàng của A),
 * tập nghiệm là giao của chúng, một không gian con có số chiều 3 − r(A).
 */
export default function KhongGianNghiem3D({ A: A0 = [[1, -2, 1]], tieuDe }: KhongGianNghiem3DProps) {
  const [A, setA] = useState<V3[]>(A0.map((h) => [...h] as V3));
  const [quay, setQuay] = useState(0.6);
  const [nghieng, setNghieng] = useState(0.35);

  const P = A.map((h) => h.map((x) => ps(x)));
  const r = hang(P);
  const coSo = coSoKhongGianNghiem(P);
  const d = 3 - r;
  const coSoSo = coSo.map((v) => v.map(toNumber));
  const loai = d === 0 ? 'chỉ có nghiệm tầm thường x = 0' : d === 1 ? 'một đường thẳng qua gốc' : d === 2 ? 'một mặt phẳng qua gốc' : 'cả ℝ³';

  const sua = (i: number, j: number, x: number) =>
    setA(A.map((h, a) => (a === i ? (h.map((y, b) => (b === j ? Math.round(x) : y)) as V3) : h)));
  const heTex = `\\begin{cases} ${A.map((h) => `${toHopTex(h.map((x) => ps(x)), ['x', 'y', 'z'])} = 0`).join(' \\\\ ')} \\end{cases}`;
  const vTex = (v: { t: bigint; m: bigint }[]) => `\\begin{pmatrix} ${v.map((x) => toTex(x)).join(' \\\\ ')} \\end{pmatrix}`;

  const matPhangPT = A.flatMap((h, i) => {
    if (h.every((x) => x === 0)) return [];
    const cs = coSoKhongGianNghiem([h.map((x) => ps(x))]).map((v) => v.map(toNumber));
    return [{ coSo: cs, tone: TONE[i], doDuc: 0.1 }];
  });

  return (
    <Demo
      title={tieuDe ?? 'Không gian nghiệm của hệ thuần nhất 3 ẩn'}
      controls={
        <>
          <Select
            label="Số phương trình"
            value={String(A.length)}
            options={[1, 2, 3].map((n) => ({ value: String(n), label: String(n) }))}
            onChange={(s) => setA([...A, ...THEM.slice(A.length)].slice(0, Number(s)).map((h) => [...h] as V3))}
          />
          <div class="dstt-toa-do">
            {A.map((h, i) => (
              <fieldset key={i} class={`tt-${TONE[i]}`}>
                <legend>Phương trình {i + 1}: hệ số của x, y, z</legend>
                {(['x', 'y', 'z'] as const).map((an, j) => (
                  <NumberInput key={an} label={`PT ${i + 1}, hệ số của ${an}`} value={h[j]} step={1} onChange={(x) => sua(i, j, x)} />
                ))}
              </fieldset>
            ))}
          </div>
        </>
      }
      readout={
        <div>
          <Tex tex={heTex} display />
          <p data-hang={r}>
            Hạng ma trận hệ số r(A) = <strong>{r}</strong>; số ẩn tự do = 3 − {r} ={' '}
            <strong data-so-chieu={d}>{d}</strong>.
          </p>
          <p>
            Tập nghiệm là <strong>{loai}</strong>
            {d > 0 && d < 3 ? `, số chiều ${d}.` : '.'}
          </p>
          {d > 0 && (
            <p>
              Một cơ sở của không gian nghiệm (mỗi ẩn tự do cho một vectơ):{' '}
              {coSo.map((v, i) => (
                <span key={i}>
                  <Tex tex={`u_{${i + 1}} = ${vTex(v)}`} />
                  {i < coSo.length - 1 ? ', ' : '.'}
                </span>
              ))}
            </p>
          )}
        </div>
      }
      note="Mỗi phương trình (một hàng của A) là một mặt phẳng qua gốc, tô nhạt cùng màu với ô nhập. Tập nghiệm là phần chung của các mặt phẳng, tô đậm màu cam. Sửa hệ số và xoay khung để thấy giao thay đổi."
    >
      <Khung3D
        quay={quay}
        nghieng={nghieng}
        onXoay={(q, n) => {
          setQuay(q);
          setNghieng(n);
        }}
        nhan={`Hệ ${A.length} phương trình, tập nghiệm là ${loai}`}
        matPhang={[...matPhangPT, ...(d === 2 ? [{ coSo: coSoSo, tone: 'phu' as Tone, doDuc: 0.3 }] : [])]}
        duongThang={d === 1 ? [{ huong: coSoSo[0]!, tone: 'phu', net: 4 }] : []}
        vecto={coSoSo.map((v, i) => ({ to: v, tone: 'phu' as Tone, nhan: `u${chiSo(i + 1)}` }))}
        diem={d === 0 ? [{ p: [0, 0, 0], tone: 'phu', nhan: '0' }] : []}
        toCaKhoi={d === 3 ? 'phu' : undefined}
      />
    </Demo>
  );
}
