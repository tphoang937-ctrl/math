import { useMemo, useState } from 'preact/hooks';
import { Plot, FunctionGraph, Point, DraggablePoint, Slider, Demo, clamp } from '../core';
import { compile } from '../../../lib/expr';
import { fmt } from '../../../lib/math/format';

export interface ParamSpec {
  min: number;
  max: number;
  value: number;
  step?: number;
  label?: string;
}

/**
 * Thành phần tổng quát để vẽ nhanh từ MDX:
 *   <DoThiHam bieu_thuc={["a*sin(b*x)"]} tham_so={{ a: { min: 0, max: 3, value: 1 }, b: {...} }} />
 * - exprs: danh sách biểu thức theo x (và các tham số)
 * - params: thanh trượt cho từng tham số
 * - point: có điểm kéo thả bám theo đồ thị thứ nhất không
 */
export default function FunctionPlot({
  title = 'Đồ thị hàm số',
  exprs,
  params = {},
  x = [-5, 5],
  y = [-3, 3],
  point = false,
  note,
}: {
  title?: string;
  exprs: string[];
  params?: Record<string, ParamSpec>;
  x?: [number, number];
  y?: [number, number];
  point?: boolean;
  note?: string;
}) {
  const names = Object.keys(params);
  const [vals, setVals] = useState<Record<string, number>>(() => Object.fromEntries(names.map((k) => [k, params[k]!.value])));
  const compiled = useMemo(() => {
    try {
      return { fs: exprs.map((e) => compile(e, ['x', ...names])), error: null as string | null };
    } catch (e) {
      return { fs: [], error: (e as Error).message };
    }
  }, [exprs.join('|')]);
  const fns = useMemo(() => compiled.fs.map((g) => (xx: number) => g({ ...vals, x: xx })), [compiled, vals]);
  const [px, setPx] = useState((x[0] + x[1]) / 2);
  const tones = ['chinh', 'phu', 'tot', 'xau'] as const;

  if (compiled.error) return <p class="tt-bad">Lỗi biểu thức: {compiled.error}</p>;
  const f0 = fns[0];
  return (
    <Demo
      title={title}
      controls={
        names.length ? (
          <>
            {names.map((k) => (
              <Slider
                key={k}
                label={params[k]!.label ?? k}
                value={vals[k]!}
                min={params[k]!.min}
                max={params[k]!.max}
                step={params[k]!.step}
                onChange={(v) => setVals((o) => ({ ...o, [k]: v }))}
              />
            ))}
          </>
        ) : undefined
      }
      readout={point && f0 ? <p>x = {fmt(px, 4)}, f(x) = {fmt(f0(px), 4)}</p> : undefined}
      note={note}
    >
      <Plot x={x} y={y} label={`${title}: ${exprs.join('; ')}`}>
        {fns.map((g, i) => (
          <FunctionGraph key={i} f={g} tone={tones[i % tones.length]} />
        ))}
        {point && f0 && (
          <>
            <Point x={px} y={f0(px)} />
            <DraggablePoint x={px} y={f0(px)} label="Điểm trên đồ thị" constrain={(xx) => [clamp(xx, x[0], x[1]), f0(clamp(xx, x[0], x[1]))]} onChange={(xx) => setPx(xx)} />
          </>
        )}
      </Plot>
    </Demo>
  );
}
