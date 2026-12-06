import { useMemo, useState, useEffect } from 'preact/hooks';
import { Plot, FunctionGraph, Point, Line, DraggablePoint, clamp, Slider, Select, Toggle, Demo, usePlayer, PlayerControls } from '../core';
import { compileFn } from '../../../lib/expr';
import { fmt } from '../../../lib/math/format';
import { differenceQuotient } from '../../../lib/math/calculus';
import { DERIVATIVE_PRESETS } from '../../../lib/math/presets';

/** Cát tuyến qua (x₀, f(x₀)) và (x₀ + h, f(x₀ + h)) tiến tới tiếp tuyến khi h → 0. */
export default function SecantTangent({ preset = 'x2', presets }: { preset?: string; presets?: string[] }) {
  const list = DERIVATIVE_PRESETS.filter((p) => !presets || presets.includes(p.id));
  const [id, setId] = useState(preset);
  const P = list.find((p) => p.id === id) ?? list[0]!;
  const f = useMemo(() => compileFn(P.expr), [P.expr]);
  const df = useMemo(() => compileFn(P.dexpr), [P.dexpr]);
  const [x0, setX0] = useState(P.x0);
  const [h, setH] = useState(1.5);
  const [fromLeft, setFromLeft] = useState(false);
  const [showTangent, setShowTangent] = useState(true);
  const player = usePlayer({ duration: 4000 });

  useEffect(() => {
    setX0(P.x0);
    setH(1.5);
    player.reset();
  }, [id]);

  useEffect(() => {
    if (!player.playing && player.t === 0) return;
    const mag = 1.5 * Math.pow(1e-3 / 1.5, player.t);
    setH(fromLeft ? -mag : mag);
  }, [player.t]);

  const nonDiff = (P.nonDiff ?? []).some((p) => Math.abs(p - x0) < 1e-9);
  const y0 = f(x0);
  const slope = differenceQuotient(f, x0, h);
  const d = nonDiff ? NaN : df(x0);
  const xr = P.view.x;

  return (
    <Demo
      title="Từ cát tuyến tới tiếp tuyến"
      controls={
        <>
          <Select label="Hàm số" value={P.id} options={list.map((p) => ({ value: p.id, label: p.label }))} onChange={setId} />
          <Slider label="x₀" value={x0} min={xr[0] + 0.2} max={xr[1] - 0.2} step={0.01} onChange={setX0} />
          <Slider
            label="|h|"
            value={Math.abs(h)}
            min={1e-3}
            max={2}
            log
            onChange={(v) => setH(fromLeft ? -v : v)}
            format={(v) => fmt(v, 4)}
          />
          <Toggle
            label="h âm (tiến từ bên trái)"
            checked={fromLeft}
            onChange={(v) => {
              setFromLeft(v);
              setH(v ? -Math.abs(h) : Math.abs(h));
            }}
          />
          <Toggle label="Hiện tiếp tuyến" checked={showTangent} onChange={setShowTangent} />
          <PlayerControls player={player} label="Cho h → 0" />
        </>
      }
      readout={
        <table class="tt-table">
          <tbody>
            <tr>
              <th>Hệ số góc cát tuyến</th>
              <td>
                [f(x₀ + h) − f(x₀)] / h = {fmt(slope, 5)} (h = {fmt(h, 4)})
              </td>
            </tr>
            <tr>
              <th>Đạo hàm f′(x₀)</th>
              <td>{nonDiff ? 'không tồn tại tại điểm này' : fmt(d, 5)}</td>
            </tr>
          </tbody>
        </table>
      }
      note={P.note}
    >
      <Plot x={xr} y={P.view.y} label={`Cát tuyến và tiếp tuyến của ${P.label}`}>
        <FunctionGraph f={f} />
        {showTangent && !nonDiff && <Line x0={x0} y0={y0} m={d} tone="tot" dashed />}
        <Line x0={x0} y0={y0} m={slope} tone="phu" />
        <Point x={x0} y={y0} label="x₀" />
        <Point x={x0 + h} y={f(x0 + h)} tone="phu" label="x₀ + h" />
        <DraggablePoint
          x={x0 + h}
          y={f(x0 + h)}
          label="Điểm x₀ + h trên đồ thị"
          constrain={(x) => {
            let nh = x - x0;
            if (Math.abs(nh) < 1e-3) nh = nh < 0 ? -1e-3 : 1e-3;
            const xx = clamp(x0 + nh, xr[0], xr[1]);
            return [xx, f(xx)];
          }}
          onChange={(x) => {
            const nh = x - x0;
            setH(nh);
            setFromLeft(nh < 0);
          }}
        />
      </Plot>
    </Demo>
  );
}
