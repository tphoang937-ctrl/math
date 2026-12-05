import { useMemo, useState, useEffect } from 'preact/hooks';
import { Plot, Point, Segment, HBand, Slider, Select, Demo, Label } from '../core';
import { compileFn } from '../../../lib/expr';
import { fmt } from '../../../lib/math/format';
import { findN, tailInBand } from '../../../lib/math/limits';
import { SEQUENCE_PRESETS } from '../../../lib/math/presets';

/** Các điểm (n, aₙ), dải ε quanh L và chỉ số N: từ N trở đi mọi điểm nằm trong dải. */
export default function SequenceLimit({ preset = 'dan-dau', presets }: { preset?: string; presets?: string[] }) {
  const list = SEQUENCE_PRESETS.filter((p) => !presets || presets.includes(p.id));
  const [id, setId] = useState(preset);
  const P = list.find((p) => p.id === id) ?? list[0]!;
  const a = useMemo(() => compileFn(P.expr, 'n'), [P.expr]);
  const [eps, setEps] = useState(0.2);
  const [N, setN] = useState(3);
  const [L, setL] = useState(P.Ltry);

  useEffect(() => {
    setL(P.Ltry);
    setN(3);
  }, [id]);

  const Nmin = useMemo(() => findN(a, L, eps, 20000), [a, L, eps]);
  const nShow = Math.min(200, Math.max(30, Math.ceil((Nmin ?? 30) * 1.6)));
  const ok = tailInBand(a, L, eps, N, 20000);

  const pts = useMemo(() => Array.from({ length: nShow }, (_, i) => [i + 1, a(i + 1)] as const), [a, nShow]);
  const ys = pts.map((p) => p[1]);
  const yLo = Math.min(L - eps, ...ys);
  const yHi = Math.max(L + eps, ...ys);
  const pad = (yHi - yLo) * 0.15 || 1;

  return (
    <Demo
      title="Dải ε quanh L và chỉ số N"
      controls={
        <>
          <Select label="Dãy" value={P.id} options={list.map((p) => ({ value: p.id, label: p.label }))} onChange={setId} />
          <Slider label="ε" value={eps} min={0.005} max={1.5} log onChange={setEps} />
          <Slider label="N (bạn chọn)" value={N} min={1} max={nShow} step={1} onChange={(v) => setN(Math.round(v))} format={(v) => String(Math.round(v))} />
          <Slider label="L thử" value={L} min={yLo - pad} max={yHi + pad} step={0.01} onChange={setL} />
          <div class="tt-buttons">
            <button type="button" disabled={Nmin === null} onClick={() => Nmin !== null && setN(Nmin)}>
              N nhỏ nhất
            </button>
            <button type="button" onClick={() => setL(P.Ltry)}>
              Đặt lại L
            </button>
          </div>
        </>
      }
      readout={
        <>
          <p>
            Cần: tồn tại N sao cho với mọi n ≥ N thì |aₙ − {fmt(L, 4)}| &lt; ε = {fmt(eps)}.
          </p>
          <p class={ok ? 'tt-ok' : 'tt-bad'}>
            {ok ? `N = ${N} đạt: mọi aₙ với n ≥ ${N} đều nằm trong dải.` : `N = ${N} chưa đạt: vẫn còn số hạng ngoài dải sau N.`}
          </p>
          <p>
            N nhỏ nhất (kiểm tra tới n = 20 000):{' '}
            {Nmin === null ? 'không có – L này không phải giới hạn (hoặc ε quá nhỏ so với phạm vi kiểm tra)' : Nmin}
            {Nmin !== null && P.exactN && L === P.L && ` (công thức: ${P.exactN(eps)})`}
          </p>
        </>
      }
      note={P.note}
    >
      <Plot x={[0, nShow + 1]} y={[yLo - pad, yHi + pad]} label={`Các số hạng của dãy ${P.label}`} xLabel="n" yLabel="aₙ">
        <HBand y0={L - eps} y1={L + eps} tone="tot" />
        <Segment from={[0, L]} to={[nShow + 1, L]} tone="tot" dashed />
        <Segment from={[N, yLo - pad]} to={[N, yHi + pad]} tone="phu" width={2} />
        <Label x={N} y={yHi + pad * 0.4} text={` N = ${N}`} tone="phu" />
        {pts.map(([n, v]) => (
          <Point key={n} x={n} y={v} r={nShow > 100 ? 2.5 : 3.5} tone={Math.abs(v - L) < eps ? (n >= N ? 'tot' : 'nhat') : 'xau'} />
        ))}
      </Plot>
    </Demo>
  );
}
