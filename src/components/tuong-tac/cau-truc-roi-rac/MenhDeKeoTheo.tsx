import { useMemo, useState } from 'preact/hooks';
import { Demo, Select, Slider } from '../core';
import { bonDang, VI_TU_SO } from './lib/keo-theo-so';

export interface MenhDeKeoTheoProps {
  p?: string;
  q?: string;
  N?: number;
  tieu_de?: string;
}

const OPTS = Object.entries(VI_TU_SO).map(([value, v]) => ({ value, label: v.ten }));

export default function MenhDeKeoTheo({ p = 'chan', q = 'binh-phuong-chan', N = 30, tieu_de }: MenhDeKeoTheoProps) {
  const [pi, setP] = useState(VI_TU_SO[p] ? p : 'chan');
  const [qi, setQ] = useState(VI_TU_SO[q] ? q : 'binh-phuong-chan');
  const [n, setN] = useState(N);
  const P = VI_TU_SO[pi]!;
  const Q = VI_TU_SO[qi]!;
  const d = useMemo(() => bonDang(P.f, Q.f, n), [P, Q, n]);

  const so = [...Array(n).keys()].map((i) => i + 1);
  const phanGoc = new Set(d.goc);
  const dong = (id: string, ten: string, cong: string, pv: number[]) => (
    <tr data-testid={id}>
      <th>{ten}</th>
      <td>{cong}</td>
      <td class={pv.length ? 'sai' : 'dung'}>{pv.length ? `Sai, phản ví dụ: ${pv.slice(0, 8).join(', ')}${pv.length > 8 ? ', …' : ''}` : `Đúng trên 1..${n}`}</td>
    </tr>
  );

  return (
    <Demo
      title={tieu_de ?? 'Mệnh đề kéo theo, đảo, phản, phản đảo trên các số 1..N'}
      controls={
        <>
          <Select label="p(n)" value={pi} options={OPTS} onChange={setP} />
          <Select label="q(n)" value={qi} options={OPTS} onChange={setQ} />
          <Slider label="N" value={n} min={10} max={60} step={1} onChange={(v) => setN(Math.round(v))} />
        </>
      }
      readout={
        <div class="ctrr-scroll">
          <table class="ctrr-bang ctrr-trai">
            <tbody>
              {dong('goc', 'Mệnh đề', `p(n) → q(n)`, d.goc)}
              {dong('dao', 'Đảo', `q(n) → p(n)`, d.dao)}
              {dong('phan', 'Phản', `¬p(n) → ¬q(n)`, d.phan)}
              {dong('phan-dao', 'Phản đảo', `¬q(n) → ¬p(n)`, d.phanDao)}
            </tbody>
          </table>
        </div>
      }
      note="Viền đậm: p(n) đúng. Nền tô: q(n) đúng. Ô đỏ: phản ví dụ của p(n) → q(n) (p đúng mà q sai). Mệnh đề và phản đảo luôn cùng phản ví dụ; đảo và phản cũng vậy."
    >
      <div class="ctrr-day-so" role="list" aria-label="Các số 1..N">
        {so.map((k) => (
          <span role="listitem" key={k} class={`so ${P.f(k) ? 'p' : ''} ${Q.f(k) ? 'q' : ''} ${phanGoc.has(k) ? 'pvd' : ''}`}>
            {k}
          </span>
        ))}
      </div>
    </Demo>
  );
}
