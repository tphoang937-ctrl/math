import { useMemo, useState, useEffect } from 'preact/hooks';
import {
  Plot,
  FunctionGraph,
  Point,
  Segment,
  DraggablePoint,
  clamp,
  Slider,
  Select,
  Toggle,
  Demo,
  usePlayer,
  PlayerControls,
} from '../core';
import { compileFn } from '../../../lib/expr';
import { fmt } from '../../../lib/math/format';
import { LIMIT_PRESETS, type LimitValue } from '../../../lib/math/presets';

function showLimit(v: LimitValue): string {
  if (typeof v === 'number') return fmt(v, 4);
  return { '+inf': '+∞', '-inf': '−∞', 'khong-ton-tai': 'không tồn tại', 'ngoai-mien': 'không xét (ngoài miền xác định)' }[v];
}

/**
 * Kéo x tiến tới a từ bên trái và bên phải, xem f(x) tiến tới đâu.
 * Props: preset (id trong LIMIT_PRESETS), presets (danh sách id cho phép chọn).
 */
export default function LimitExplorer({ preset = 'lo-hong', presets }: { preset?: string; presets?: string[] }) {
  const list = LIMIT_PRESETS.filter((p) => !presets || presets.includes(p.id));
  const [id, setId] = useState(preset);
  const P = list.find((p) => p.id === id) ?? list[0]!;
  const f = useMemo(() => compileFn(P.expr), [P.expr]);
  const span = (P.view.x[1] - P.view.x[0]) / 2;
  const [hL, setHL] = useState(span * 0.6);
  const [hR, setHR] = useState(span * 0.6);
  const [showL, setShowL] = useState(false);
  const player = usePlayer({ duration: 5000 });
  const leftOk = P.left !== 'ngoai-mien';
  const rightOk = P.right !== 'ngoai-mien';

  useEffect(() => {
    setHL(span * 0.6);
    setHR(span * 0.6);
    player.reset();
  }, [id]);

  // hoạt ảnh: h giảm theo hàm mũ từ 0,6·span xuống ~1e-4
  useEffect(() => {
    if (!player.playing && player.t === 0) return;
    const h = span * 0.6 * Math.pow(1e-4 / (span * 0.6), player.t);
    setHL(h);
    setHR(h);
  }, [player.t]);

  const xL = P.a - hL;
  const xR = P.a + hR;
  const yL = f(xL);
  const yR = f(xR);
  const fa = f(P.a);
  const yAxisX = P.view.x[0];

  return (
    <Demo
      title="Cho x tiến tới a từ hai phía"
      controls={
        <>
          <Select
            label="Ví dụ"
            value={P.id}
            options={list.map((p) => ({ value: p.id, label: p.label }))}
            onChange={setId}
          />
          {leftOk && (
            <Slider label="Khoảng cách bên trái a − x" value={hL} min={1e-4} max={span * 0.95} log onChange={setHL} format={(v) => fmt(v, 4)} />
          )}
          {rightOk && (
            <Slider label="Khoảng cách bên phải x − a" value={hR} min={1e-4} max={span * 0.95} log onChange={setHR} format={(v) => fmt(v, 4)} />
          )}
          <PlayerControls player={player} label="Cho h → 0" />
          <Toggle label="Hiện giới hạn một phía" checked={showL} onChange={setShowL} />
        </>
      }
      readout={
        <table class="tt-table">
          <tbody>
            {leftOk && (
              <tr>
                <th>Bên trái</th>
                <td>x = {fmt(xL, 5)}</td>
                <td>f(x) = {fmt(yL, 5)}</td>
                {showL && <td>lim x→a⁻ = {showLimit(P.left)}</td>}
              </tr>
            )}
            {rightOk && (
              <tr>
                <th>Bên phải</th>
                <td>x = {fmt(xR, 5)}</td>
                <td>f(x) = {fmt(yR, 5)}</td>
                {showL && <td>lim x→a⁺ = {showLimit(P.right)}</td>}
              </tr>
            )}
            <tr>
              <th>Tại a = {fmt(P.a)}</th>
              <td colSpan={3}>f(a) {Number.isFinite(fa) ? `= ${fmt(fa)}` : 'không xác định'}</td>
            </tr>
          </tbody>
        </table>
      }
      note={showL ? P.note : 'Kéo hai điểm trên trục hoành hoặc bấm “Cho h → 0”.'}
    >
      <Plot x={P.view.x} y={P.view.y} label={`Đồ thị ${P.label}`}>
        <Segment from={[P.a, P.view.y[0]]} to={[P.a, P.view.y[1]]} tone="nhat" dashed />
        <FunctionGraph f={f} samples={P.samples} />
        {/* lỗ hổng / giá trị tại a */}
        {typeof P.left === 'number' && <Point x={P.a} y={P.left} hollow />}
        {typeof P.right === 'number' && P.right !== P.left && <Point x={P.a} y={P.right} hollow />}
        {Number.isFinite(fa) && <Point x={P.a} y={fa} />}
        {showL && typeof P.left === 'number' && (
          <Segment from={[P.view.x[0], P.left]} to={[P.a, P.left]} tone="tot" dashed width={2} />
        )}
        {showL && typeof P.right === 'number' && (
          <Segment from={[P.a, P.right]} to={[P.view.x[1], P.right]} tone="tot" dashed width={2} />
        )}
        {leftOk && (
          <>
            <Segment from={[xL, 0]} to={[xL, yL]} tone="phu" dashed />
            <Segment from={[xL, yL]} to={[yAxisX, yL]} tone="phu" dashed />
            <Point x={xL} y={yL} tone="phu" />
            <DraggablePoint
              x={xL}
              y={0}
              label="Điểm x bên trái a"
              constrain={(x) => [clamp(x, P.a - span * 0.95, P.a - 1e-4), 0]}
              onChange={(x) => setHL(P.a - x)}
            />
          </>
        )}
        {rightOk && (
          <>
            <Segment from={[xR, 0]} to={[xR, yR]} tone="phu" dashed />
            <Segment from={[xR, yR]} to={[yAxisX, yR]} tone="phu" dashed />
            <Point x={xR} y={yR} tone="phu" />
            <DraggablePoint
              x={xR}
              y={0}
              label="Điểm x bên phải a"
              constrain={(x) => [clamp(x, P.a + 1e-4, P.a + span * 0.95), 0]}
              onChange={(x) => setHR(x - P.a)}
            />
          </>
        )}
      </Plot>
    </Demo>
  );
}
