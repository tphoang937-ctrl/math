import { useMemo, useState, useEffect } from 'preact/hooks';
import { Plot, FunctionGraph, Polygon, Slider, Select, Demo, usePlayer, PlayerControls } from '../core';
import { compileFn } from '../../../lib/expr';
import { fmt } from '../../../lib/math/format';
import { riemannRects, type RiemannMethod } from '../../../lib/math/calculus';
import { INTEGRAL_PRESETS } from '../../../lib/math/presets';

const METHODS: { value: RiemannMethod; label: string }[] = [
  { value: 'trai', label: 'Đầu mút trái' },
  { value: 'phai', label: 'Đầu mút phải' },
  { value: 'giua', label: 'Điểm giữa' },
];

/** Tổng Riemann với phân hoạch đều n đoạn; so sánh với giá trị đúng của tích phân. */
export default function RiemannSum({ preset = 'x2', presets }: { preset?: string; presets?: string[] }) {
  const list = INTEGRAL_PRESETS.filter((p) => !presets || presets.includes(p.id));
  const [id, setId] = useState(preset);
  const P = list.find((p) => p.id === id) ?? list[0]!;
  const f = useMemo(() => compileFn(P.expr), [P.expr]);
  const [n, setN] = useState(4);
  const [method, setMethod] = useState<RiemannMethod>('trai');
  const player = usePlayer({ steps: 9, duration: 9 * 900 });

  useEffect(() => {
    if (!player.playing && player.t === 0) return;
    setN(2 ** player.step); // 1, 2, 4, ..., 256
  }, [player.step, player.t]);

  useEffect(() => player.reset(), [id]);

  const rects = useMemo(() => riemannRects(f, P.a, P.b, n, method), [f, P.a, P.b, n, method]);
  const S = rects.reduce((s, r) => s + r.h * (r.x1 - r.x0), 0);
  const err = S - P.exact;

  return (
    <Demo
      title="Tổng Riemann"
      controls={
        <>
          <Select label="Tích phân" value={P.id} options={list.map((p) => ({ value: p.id, label: p.label }))} onChange={setId} />
          <Select label="Điểm đại diện ξᵢ" value={method} options={METHODS} onChange={setMethod} />
          <Slider label="Số đoạn chia n" value={n} min={1} max={256} step={1} onChange={(v) => setN(Math.round(v))} format={(v) => String(Math.round(v))} />
          <PlayerControls player={player} label="Nhân đôi n" />
        </>
      }
      readout={
        <table class="tt-table">
          <tbody>
            <tr>
              <th>Sₙ = Σ f(ξᵢ)·Δx</th>
              <td>{fmt(S, 6)}</td>
            </tr>
            <tr>
              <th>Giá trị đúng</th>
              <td>{fmt(P.exact, 6)}</td>
            </tr>
            <tr>
              <th>Sai số Sₙ − I</th>
              <td>{fmt(err, 6)}</td>
            </tr>
          </tbody>
        </table>
      }
      note="Hình chữ nhật phía dưới trục hoành mang dấu âm trong tổng. Khi n tăng, Sₙ tiến tới tích phân với mọi cách chọn ξᵢ."
    >
      <Plot x={P.view.x} y={P.view.y} label={`Tổng Riemann cho ${P.label} với n = ${n}`}>
        {rects.map((r, i) => (
          <Polygon
            key={i}
            tone={r.h >= 0 ? 'phu' : 'xau'}
            opacity={0.35}
            points={[
              [r.x0, 0],
              [r.x0, r.h],
              [r.x1, r.h],
              [r.x1, 0],
            ]}
          />
        ))}
        <FunctionGraph f={f} domain={[P.view.x[0], P.view.x[1]]} />
      </Plot>
    </Demo>
  );
}
