import { useState } from 'preact/hooks';
import { Plot, Segment, Polygon, Arrow, DraggablePoint, Slider, Select, Toggle, NumberInput, Demo, usePlayer, PlayerControls, clamp } from '../core';
import { fmt } from '../../../lib/math/format';
import { apply, det, eigen2, lerpFromIdentity, type Mat2, type Vec2 } from '../../../lib/math/linalg';
import { MATRIX_PRESETS } from '../../../lib/math/presets';

const R = 4; // nửa bề rộng khung nhìn
const GRID = 6; // số đường lưới mỗi phía

/**
 * Ánh xạ tuyến tính T(v) = A·v trong mặt phẳng: lưới bị biến dạng, cột của A
 * là ảnh của hai vectơ cơ sở e₁, e₂ (kéo đầu mũi tên để sửa ma trận).
 */
export default function LinearTransform2D({ preset = 'truot' }: { preset?: string }) {
  const [m, setM] = useState<Mat2>((MATRIX_PRESETS.find((p) => p.id === preset) ?? MATRIX_PRESETS[0]!).m);
  const [t, setT] = useState(1);
  const [showEigen, setShowEigen] = useState(false);
  const [v, setV] = useState<Vec2>([1, 1]);
  const player = usePlayer({ duration: 2500 });
  const tt = player.playing || (player.t > 0 && player.t < 1) ? player.t : t;
  const A = lerpFromIdentity(m, tt);
  const D = det(m);
  const set = (i: number, val: number) => setM((old) => old.map((x, j) => (j === i ? val : x)) as Mat2);
  const T = (p: Vec2) => apply(A, p);

  const lines: [Vec2, Vec2][] = [];
  for (let k = -GRID; k <= GRID; k++) {
    lines.push([T([k, -GRID]), T([k, GRID])]);
    lines.push([T([-GRID, k]), T([GRID, k])]);
  }
  const e1 = T([1, 0]);
  const e2 = T([0, 1]);
  const eig = eigen2(m);

  return (
    <Demo
      title="Phép biến đổi tuyến tính làm biến dạng lưới"
      controls={
        <>
          <Select
            label="Ma trận mẫu"
            value=""
            options={[{ value: '', label: '— chọn —' }, ...MATRIX_PRESETS.map((p) => ({ value: p.id, label: p.label }))]}
            onChange={(id) => {
              const p = MATRIX_PRESETS.find((q) => q.id === id);
              if (p) setM([...p.m]);
            }}
          />
          <div class="tt-matrix" role="group" aria-label="Ma trận A">
            <NumberInput label="a₁₁" value={m[0]} onChange={(x) => set(0, x)} />
            <NumberInput label="a₁₂" value={m[1]} onChange={(x) => set(1, x)} />
            <NumberInput label="a₂₁" value={m[2]} onChange={(x) => set(2, x)} />
            <NumberInput label="a₂₂" value={m[3]} onChange={(x) => set(3, x)} />
          </div>
          <Slider label="Tiến trình t (từ I tới A)" value={tt} min={0} max={1} step={0.01} onChange={setT} />
          <PlayerControls player={player} label="Biến đổi từ từ" />
          <Toggle label="Hiện phương riêng (thực)" checked={showEigen} onChange={setShowEigen} />
        </>
      }
      readout={
        <table class="tt-table">
          <tbody>
            <tr>
              <th>A</th>
              <td>
                [[{fmt(m[0])}, {fmt(m[1])}], [{fmt(m[2])}, {fmt(m[3])}]]
              </td>
            </tr>
            <tr>
              <th>det A</th>
              <td>
                {fmt(D, 4)} –{' '}
                {Math.abs(D) < 1e-9
                  ? 'suy biến: mặt phẳng bị ép xuống một đường thẳng (hoặc một điểm)'
                  : `diện tích nhân với ${fmt(Math.abs(D), 4)}${D < 0 ? ', hướng bị đảo' : ''}`}
              </td>
            </tr>
            <tr>
              <th>v ↦ Av</th>
              <td>
                ({fmt(v[0])}, {fmt(v[1])}) ↦ ({fmt(apply(m, v)[0])}, {fmt(apply(m, v)[1])})
              </td>
            </tr>
            {showEigen && (
              <tr>
                <th>Trị riêng thực</th>
                <td>{eig.values.length ? eig.values.map((x) => fmt(x, 4)).join('; ') : 'không có (phép quay…)'}</td>
              </tr>
            )}
          </tbody>
        </table>
      }
      note="Cột thứ nhất của A là ảnh của e₁ = (1, 0), cột thứ hai là ảnh của e₂ = (0, 1). Kéo đầu hai mũi tên để đổi ma trận; kéo điểm v để xem ảnh Av."
    >
      <Plot x={[-R, R]} y={[-R * 0.75, R * 0.75]} width={640} height={480} grid={false} label="Lưới toạ độ sau phép biến đổi tuyến tính">
        {/* lưới gốc mờ */}
        {Array.from({ length: 2 * GRID + 1 }, (_, i) => i - GRID).map((k) => (
          <g key={`o${k}`}>
            <Segment from={[k, -GRID]} to={[k, GRID]} tone="nhat" width={0.6} />
            <Segment from={[-GRID, k]} to={[GRID, k]} tone="nhat" width={0.6} />
          </g>
        ))}
        {lines.map(([p, q], i) => (
          <Segment key={i} from={p} to={q} tone="phu" width={1} />
        ))}
        <Polygon points={[[0, 0], e1, [e1[0] + e2[0], e1[1] + e2[1]], e2]} tone={D < 0 ? 'xau' : 'tot'} opacity={0.3} />
        {showEigen &&
          eig.vectors.map((u, i) => (
            <Segment key={`e${i}`} from={[-10 * u[0], -10 * u[1]]} to={[10 * u[0], 10 * u[1]]} tone="nhan" dashed width={2} />
          ))}
        <Arrow to={e1} tone="chinh" />
        <Arrow to={e2} tone="tot" />
        <Arrow to={apply(A, v)} tone="nhan" width={2} />
        <DraggablePoint
          x={e1[0]}
          y={e1[1]}
          label="Đầu vectơ Ae₁ (cột 1 của A)"
          step={0.1}
          constrain={(x, y) => [clamp(Math.round(x * 10) / 10, -R, R), clamp(Math.round(y * 10) / 10, -R, R)]}
          onChange={(x, y) => {
            setT(1);
            setM((o) => [x, o[1], y, o[3]]);
          }}
        />
        <DraggablePoint
          x={e2[0]}
          y={e2[1]}
          label="Đầu vectơ Ae₂ (cột 2 của A)"
          tone="tot"
          step={0.1}
          constrain={(x, y) => [clamp(Math.round(x * 10) / 10, -R, R), clamp(Math.round(y * 10) / 10, -R, R)]}
          onChange={(x, y) => {
            setT(1);
            setM((o) => [o[0], x, o[2], y]);
          }}
        />
        <DraggablePoint
          x={v[0]}
          y={v[1]}
          r={6}
          label="Vectơ v"
          tone="phu"
          step={0.1}
          constrain={(x, y) => [clamp(x, -R, R), clamp(y, -R, R)]}
          onChange={(x, y) => setV([x, y])}
        />
      </Plot>
    </Demo>
  );
}
