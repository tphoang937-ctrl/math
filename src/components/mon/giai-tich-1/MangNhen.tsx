import { useMemo, useState, useEffect } from 'preact/hooks';
import { Plot, FunctionGraph, Point, Segment, DraggablePoint, Slider, Select, Demo } from '../../tuong-tac/core';
import { compileFn } from '../../../lib/expr';
import { fmt } from '../../../lib/math/format';
import { DAY_TRUY_HOI_MAU, lap, mangNhen, xetDonDieu } from './lib/day-so';
import { chiSoDuoi, TEN_DON_DIEU } from './lib/hien-thi';

/**
 * Mạng nhện cho dãy truy hồi xₙ₊₁ = g(xₙ): từ xₙ đi dọc lên đồ thị g, rồi ngang
 * sang đường y = x để được xₙ₊₁. Kéo x₀ trên trục hoành.
 */
export default function MangNhen({ preset = 'can-2', presets }: { preset?: string; presets?: string[] }) {
  const list = DAY_TRUY_HOI_MAU.filter((p) => !presets || presets.includes(p.id));
  const [id, setId] = useState(preset);
  const D = list.find((p) => p.id === id) ?? list[0]!;
  const g = useMemo(() => compileFn(D.g), [D.g]);
  const [x0, setX0] = useState(D.x0);
  const [k, setK] = useState(6);

  useEffect(() => {
    setX0(D.x0);
  }, [id]);

  const xs = useMemo(() => lap(g, x0, k), [g, x0, k]);
  const pts = useMemo(() => mangNhen(g, x0, k), [g, x0, k]);
  const dd = xetDonDieu(xs);
  const { x: vx, y: vy } = D.view;
  const shown = xs.length <= 7 ? xs.map((x, i) => [i, x] as const) : [...xs.slice(0, 4).map((x, i) => [i, x] as const), ...xs.slice(-2).map((x, i) => [xs.length - 2 + i, x] as const)];

  return (
    <Demo
      title="Dãy truy hồi và mạng nhện"
      controls={
        <>
          <Select label="Dãy truy hồi" value={D.id} options={list.map((p) => ({ value: p.id, label: p.label }))} onChange={setId} />
          <Slider label="Số bước" value={k} min={0} max={30} step={1} onChange={(v) => setK(Math.round(v))} format={(v) => String(Math.round(v))} />
          <Slider label="x₀" value={x0} min={vx[0]} max={vx[1]} onChange={setX0} />
        </>
      }
      readout={
        <>
          <p>
            {shown.map(([i, x], j) => `${j === 4 && xs.length > 7 ? '…; ' : ''}x${chiSoDuoi(i)} = ${fmt(x, 5)}`).join('; ')}
          </p>
          <p>
            {k >= 2 ? `Các số hạng đã vẽ: dãy ${TEN_DON_DIEU[dd.kieu]}. ` : ''}Điểm bất động (giao của y = g(x) và y = x): L ≈ {fmt(D.gioiHan, 5)}.
          </p>
        </>
      }
      note={D.note}
    >
      <Plot x={vx} y={vy} label={`Mạng nhện của ${D.label}`}>
        <Segment from={[Math.min(vx[0], vy[0]), Math.min(vx[0], vy[0])]} to={[Math.max(vx[1], vy[1]), Math.max(vx[1], vy[1])]} tone="nhat" dashed />
        <FunctionGraph f={g} />
        {pts.slice(1).map((p, i) => (
          <Segment key={i} from={pts[i]!} to={p} tone="phu" width={1.8} />
        ))}
        <Point x={D.gioiHan} y={D.gioiHan} tone="tot" hollow />
        <DraggablePoint x={x0} y={0} label="Điểm xuất phát x₀" constrain={(x) => [Math.min(vx[1], Math.max(vx[0], x)), 0]} onChange={(x) => setX0(x)} />
      </Plot>
    </Demo>
  );
}
