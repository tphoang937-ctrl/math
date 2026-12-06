/**
 * Minh hoạ tập lồi và tổ hợp lồi (1 − λ)x + λy:
 * kéo hai điểm x, y trong tập C và thanh trượt λ ∈ [0; 1]; phần đoạn thẳng đi ra ngoài C tô đỏ.
 */
import { useMemo, useState } from 'preact/hooks';
import { Demo, DraggablePoint, Plot, Point, Segment, Select, Slider, usePlot } from '../core';
import { fmt } from '../../../lib/math/format';
import { MAU_TAP, diemNoi, doanTrongTap, type Diem2, type MauTap } from './lib/toi-uu';

function VungTap({ mau }: { mau: MauTap }) {
  const s = usePlot();
  const { ngoai, lo } = useMemo(() => mau.duongBien(), [mau]);
  const toPath = (pts: Diem2[]) =>
    pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${s.px(x).toFixed(1)},${s.py(y).toFixed(1)}`).join(' ') + ' Z';
  const d = lo ? `${toPath(ngoai)} ${toPath([...lo].reverse())}` : toPath(ngoai);
  return <path d={d} class="ml-tu-tap" fill-rule="evenodd" />;
}

function timDiemTrongTap(trong: (x: number, y: number) => boolean, tu: Diem2, den: Diem2): Diem2 {
  if (trong(den[0], den[1])) return den;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 20; i++) {
    const mid = (lo + hi) / 2;
    const p = diemNoi(tu, den, mid);
    if (trong(p[0], p[1])) lo = mid;
    else hi = mid;
  }
  return diemNoi(tu, den, lo);
}

export default function TapLoi({ preset = 'dia-tron' }: { preset?: string }) {
  const [id, setId] = useState(preset);
  const M = MAU_TAP.find((t) => t.id === id) ?? MAU_TAP[0]!;
  const [x, setX] = useState<Diem2>(M.macDinh[0]);
  const [y, setY] = useState<Diem2>(M.macDinh[1]);
  const [lam, setLam] = useState(0.5);
  const [daChon, setDaChon] = useState(id);

  if (daChon !== id) {
    setDaChon(id);
    setX(M.macDinh[0]);
    setY(M.macDinh[1]);
    setLam(0.5);
  }

  const kq = useMemo(() => doanTrongTap(M.trong, x, y, 120), [M, x[0], x[1], y[0], y[1]]);
  const z = diemNoi(x, y, lam);
  const zTrong = M.trong(z[0], z[1]);

  return (
    <Demo
      title="Kiểm tra tập lồi bằng đoạn thẳng nối hai điểm"
      controls={
        <>
          <Select
            label="Tập hợp C"
            value={M.id}
            options={MAU_TAP.map((t) => ({ value: t.id, label: t.ten }))}
            onChange={setId}
          />
          <Slider label="λ" value={lam} min={0} max={1} step={0.01} onChange={setLam} format={(v) => fmt(v, 2)} />
        </>
      }
      readout={
        <>
          <p>
            Điểm tổ hợp lồi z = (1 − λ)x + λy = ({fmt(z[0], 2)}; {fmt(z[1], 2)}):{' '}
            <strong class={zTrong ? 'tt-ok' : 'tt-bad'}>{zTrong ? 'thuộc C' : 'nằm ngoài C'}</strong>.
          </p>
          <p class={kq.hopLe ? 'tt-ok' : 'tt-bad'}>
            {kq.hopLe
              ? 'Toàn bộ đoạn nối [x, y] nằm trọn trong tập C.'
              : 'Đoạn nối [x, y] đi ra ngoài tập C (phần tô đỏ) → chứng tỏ C không lồi.'}
          </p>
        </>
      }
      note={`Kéo hai điểm x, y bên trong miền C và trượt λ để kiểm tra (1 − λ)x + λy. ${M.ghiChu}`}
    >
      <Plot x={M.khung[0]} y={M.khung[1]} width={420} height={360} label={`Kiểm tra tập lồi trên ${M.ten}`}>
        <VungTap mau={M} />
        <Segment from={x} to={y} tone={kq.hopLe ? 'tot' : 'phu'} width={2} />
        {kq.viPham.map((p, i) => (
          <Point key={i} x={p[0]} y={p[1]} r={2.8} tone="xau" />
        ))}
        <Point x={z[0]} y={z[1]} r={5.5} tone={zTrong ? 'tot' : 'xau'} label="z" />
        <DraggablePoint
          x={x[0]}
          y={x[1]}
          label="Điểm x"
          constrain={(nx, ny) => timDiemTrongTap(M.trong, x, [nx, ny])}
          onChange={(nx, ny) => setX([nx, ny])}
          tone="chinh"
        />
        <DraggablePoint
          x={y[0]}
          y={y[1]}
          label="Điểm y"
          constrain={(nx, ny) => timDiemTrongTap(M.trong, y, [nx, ny])}
          onChange={(nx, ny) => setY([nx, ny])}
          tone="nhan"
        />
      </Plot>
    </Demo>
  );
}
