/**
 * Minh hoạ dây cung (cát tuyến) nằm trên đồ thị và tiếp tuyến nằm dưới đồ thị của hàm lồi:
 * kéo hai đầu mút a, b trên đồ thị, trượt λ ∈ [0; 1] và x₀ của tiếp tuyến; phần vi phạm tô đỏ.
 */
import { useMemo, useState } from 'preact/hooks';
import { Demo, DraggablePoint, FunctionGraph, Line, Plot, Point, Segment, Select, Slider, Toggle, clamp, usePlot } from '../core';
import { fmt } from '../../../lib/math/format';
import {
  MAU_HAM_LOI,
  giaTriDayCung,
  giaTriTiepTuyen,
  kiemTraDayCung,
  kiemTraTiepTuyen,
  type Diem2,
} from './lib/toi-uu';

function DoanViPham({ cacDoan }: { cacDoan: Diem2[][] }) {
  const s = usePlot();
  return (
    <g class="tt-curve tt-xau">
      {cacDoan.map((pts, i) => (
        <polyline
          key={i}
          fill="none"
          stroke-width={3.5}
          points={pts.map(([x, y]) => `${s.px(x).toFixed(1)},${s.py(y).toFixed(1)}`).join(' ')}
        />
      ))}
    </g>
  );
}

export default function CatTuyenHamLoi({ preset = 'parabol' }: { preset?: string }) {
  const [id, setId] = useState(preset);
  const M = MAU_HAM_LOI.find((p) => p.id === id) ?? MAU_HAM_LOI[0]!;
  const [a, setA] = useState(M.a0);
  const [b, setB] = useState(M.b0);
  const [lam, setLam] = useState(0.5);
  const [x0, setX0] = useState(M.x0);
  const [hienTiepTuyen, setHienTiepTuyen] = useState(true);
  const [daChon, setDaChon] = useState(id);

  if (daChon !== id) {
    setDaChon(id);
    setA(M.a0);
    setB(M.b0);
    setLam(0.5);
    setX0(M.x0);
  }

  const day = useMemo(() => giaTriDayCung(M.f, a, b, lam), [M, a, b, lam]);
  const vpDay = useMemo(() => kiemTraDayCung(M.f, a, b), [M, a, b]);
  const vpTiep = useMemo(
    () => (hienTiepTuyen ? kiemTraTiepTuyen(M.f, M.df, x0, M.x) : []),
    [M, x0, hienTiepTuyen],
  );
  const hopLeDay = vpDay.length === 0 && day.chenhLech >= -1e-6;
  const hopLeTiep = vpTiep.length === 0;
  const yTiepTaiX0 = M.f(x0);
  const doDocX0 = M.df(x0);

  return (
    <Demo
      title="Dây cung nằm trên đồ thị và tiếp tuyến nằm dưới đồ thị"
      controls={
        <>
          <Select
            label="Hàm số"
            value={M.id}
            options={MAU_HAM_LOI.map((p) => ({ value: p.id, label: p.ten }))}
            onChange={setId}
          />
          <Slider label="λ" value={lam} min={0} max={1} step={0.01} onChange={setLam} format={(v) => fmt(v, 2)} />
          <Toggle label="Hiện tiếp tuyến tại x₀" checked={hienTiepTuyen} onChange={setHienTiepTuyen} />
          {hienTiepTuyen && (
            <Slider
              label="x₀"
              value={x0}
              min={M.x[0] + 0.2}
              max={M.x[1] - 0.2}
              step={0.05}
              onChange={setX0}
              format={(v) => fmt(v, 2)}
            />
          )}
        </>
      }
      readout={
        <>
          <p>
            Tại x_λ = (1 − λ)a + λb = {fmt(day.xLam, 2)}: dây cung = {fmt(day.yDayCung, 3)}, đồ thị f(x_λ) = {fmt(day.yHam, 3)}, hiệu (dây cung − đồ thị) ={' '}
            <strong class={day.chenhLech >= -1e-6 ? 'tt-ok' : 'tt-bad'}>{fmt(day.chenhLech, 3)}</strong>.
          </p>
          <p class={hopLeDay ? 'tt-ok' : 'tt-bad'}>
            {hopLeDay
              ? 'Dây cung [a; b] hợp lệ: dây cung nằm trên đồ thị.'
              : 'Vi phạm dây cung: có đoạn dây cung nằm dưới đồ thị (tô đỏ).'}
          </p>
          {hienTiepTuyen && (
            <p class={hopLeTiep ? 'tt-ok' : 'tt-bad'}>
              Tiếp tuyến tại x₀ = {fmt(x0, 2)} (hệ số góc {fmt(doDocX0, 2)}):{' '}
              {hopLeTiep
                ? 'hợp lệ — tiếp tuyến nằm dưới đồ thị trên toàn miền.'
                : 'vi phạm tiêu chuẩn bậc nhất — đồ thị tụt xuống dưới tiếp tuyến (đoạn tô đỏ).'}
            </p>
          )}
        </>
      }
      note={`Kéo hai đầu dây cung a, b trên đồ thị và trượt λ hoặc x₀. ${M.ghiChu}`}
    >
      <Plot x={M.x} y={M.y} width={520} height={340} label={`Dây cung và tiếp tuyến của ${M.ten}`}>
        <FunctionGraph f={M.f} />
        {hienTiepTuyen && <Line x0={x0} y0={yTiepTaiX0} m={doDocX0} tone="tot" dashed />}
        {hienTiepTuyen && <DoanViPham cacDoan={vpTiep} />}
        <Segment from={[a, M.f(a)]} to={[b, M.f(b)]} tone="phu" width={2} />
        <DoanViPham cacDoan={vpDay} />
        <Segment
          from={[day.xLam, day.yHam]}
          to={[day.xLam, day.yDayCung]}
          tone={day.chenhLech >= -1e-6 ? 'tot' : 'xau'}
          dashed
          width={2}
        />
        <Point x={day.xLam} y={day.yDayCung} r={4.5} tone="phu" />
        <Point x={day.xLam} y={day.yHam} r={4.5} tone={day.chenhLech >= -1e-6 ? 'tot' : 'xau'} />
        {hienTiepTuyen && <Point x={x0} y={giaTriTiepTuyen(M.f, M.df, x0, x0)} r={5} tone="tot" label="x₀" />}
        <DraggablePoint
          x={a}
          y={M.f(a)}
          label="Đầu mút a"
          constrain={(nx) => {
            const cx = clamp(nx, M.x[0] + 0.1, M.x[1] - 0.1);
            return [cx, M.f(cx)];
          }}
          onChange={(nx) => setA(nx)}
          tone="chinh"
        />
        <DraggablePoint
          x={b}
          y={M.f(b)}
          label="Đầu mút b"
          constrain={(nx) => {
            const cx = clamp(nx, M.x[0] + 0.1, M.x[1] - 0.1);
            return [cx, M.f(cx)];
          }}
          onChange={(nx) => setB(nx)}
          tone="nhan"
        />
      </Plot>
    </Demo>
  );
}
