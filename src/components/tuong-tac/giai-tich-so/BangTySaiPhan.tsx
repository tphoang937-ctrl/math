import type { ComponentChildren } from 'preact';
import { useMemo, useState } from 'preact/hooks';
import { Plot, FunctionGraph, Point, Select, Demo } from '../core';
import { compileFn } from '../../../lib/expr';
import { fmt } from '../../../lib/math/format';
import { bangTySaiPhan, giaTriNewton } from './lib/noi-suy';
import { BangLap, NutBuoc } from './BangLap';

const PRESET = [
  { id: 'bac-bon', ten: 'f(x) = x⁴ − 3x² + 2 tại −1; 0; 1; 2; 3', f: 'x^4 - 3*x^2 + 2', xs: [-1, 0, 1, 2, 3], vx: [-1.6, 3.4] as [number, number], vy: [-3, 12] as [number, number] },
  { id: 'exp', ten: 'g(x) = e^(−x²) tại 0,6; 0,8; 1; 1,2; 0,4', f: 'exp(-x^2)', xs: [0.6, 0.8, 1, 1.2, 0.4], vx: [0, 1.6] as [number, number], vy: [-0.1, 1.1] as [number, number] },
  { id: 'can', ten: 'f(x) = √x tại 1; 4; 9; 16; 0,25', f: 'sqrt(x)', xs: [1, 4, 9, 16, 0.25], vx: [0, 18] as [number, number], vy: [-1, 5.5] as [number, number] },
];
const TONE = ['nhat', 'phu', 'nhan', 'tot', 'chinh'] as const;

/**
 * Bảng tỷ sai phân và đa thức Newton dựng dần: mỗi bước thêm một mốc, thêm một hàng vào bảng
 * và một số hạng cₖ(x − x₀)…(x − xₖ₋₁); các hệ số cũ (đường chéo, in đậm) giữ nguyên.
 */
export default function BangTySaiPhan({ preset = 'bac-bon', buoc = 2 }: { preset?: string; buoc?: number }) {
  const [id, setId] = useState(preset);
  const P = PRESET.find((p) => p.id === id) ?? PRESET[0]!;
  const f = useMemo(() => compileFn(P.f), [P.f]);
  const n = P.xs.length;
  const [k, setK] = useState(Math.min(n, Math.max(1, buoc)) - 1);
  const xs = P.xs.slice(0, k + 1);
  const ys = xs.map(f);
  const T = useMemo(() => bangTySaiPhan(xs, ys), [P, k]);
  const c = T.map((cot) => cot[0]!);
  const dt = (m: number) => (x: number) => giaTriNewton(xs.slice(0, m + 1), c.slice(0, m + 1), x);

  const hang = xs.map((x, i) => {
    const o: ComponentChildren[] = [fmt(x, 4)];
    for (let m = 0; m <= k; m++) {
      if (m > i) o.push('');
      else {
        const v = fmt(T[m]![i - m]!, 6);
        o.push(i === m ? <strong>{v}</strong> : v);
      }
    }
    return o;
  });
  const cot = ['xᵢ', 'f[xᵢ]', ...Array.from({ length: k }, (_, m) => `TSP cấp ${m + 1}`)];
  const soHang = c
    .map((ck, m) => {
      const tich = xs.slice(0, m).map((x) => `(x ${x < 0 ? '+ ' + fmt(-x, 4) : '− ' + fmt(x, 4)})`).join('');
      return m === 0 ? fmt(ck, 6) : `${ck < 0 ? '− ' : '+ '}${fmt(Math.abs(ck), 6)}${tich}`;
    })
    .join(' ');

  return (
    <Demo
      title="Bảng tỷ sai phân và đa thức nội suy Newton"
      controls={
        <>
          <Select
            label="Dữ liệu"
            value={P.id}
            options={PRESET.map((p) => ({ value: p.id, label: p.ten }))}
            onChange={(v) => {
              setId(v);
              setK(1);
            }}
          />
          <NutBuoc k={k} setK={setK} max={n - 1} />
        </>
      }
      readout={
        <>
          <BangLap cot={cot} hang={hang} chuThich="Hàng i, cột cấp m chứa f[xᵢ₋ₘ, …, xᵢ]; số in đậm trên đường chéo là các hệ số Newton." />
          <p>
            Hệ số Newton c₀; c₁; …: <strong data-ket-qua="he-so">{c.map((v) => fmt(v, 6)).join('; ')}</strong>
          </p>
          <p>
            P{k}(x) = {soHang}
          </p>
        </>
      }
      note="Đường mờ là các đa thức của những bước trước: thêm mốc chỉ cộng thêm một số hạng, số hạng mới bằng 0 tại mọi mốc cũ nên không làm hỏng các mốc đã khớp. Đường đứt là hàm f."
    >
      <Plot x={P.vx} y={P.vy} label="Các đa thức Newton P₀, P₁, … đi qua số mốc tăng dần">
        <FunctionGraph f={f} tone="nhat" dashed width={1.5} />
        {c.slice(0, -1).map((_, m) => (
          <FunctionGraph key={m} f={dt(m)} tone={TONE[m % TONE.length]} width={1.2} />
        ))}
        <FunctionGraph f={dt(k)} width={3} />
        {xs.map((x, i) => (
          <Point key={i} x={x} y={ys[i]!} tone={i === k ? 'xau' : 'chinh'} label={`x${'₀₁₂₃₄₅₆₇₈₉'[i]}`} />
        ))}
      </Plot>
    </Demo>
  );
}
