import { useMemo, useState } from 'preact/hooks';
import { Plot, FunctionGraph, Point, Segment, DraggablePoint, Select, Slider, Toggle, Demo, clamp } from '../core';
import { fmt } from '../../../lib/math/format';
import { eulerHien, eulerCaiTien } from './lib/ptvp';
import { BangLap, NutBuoc } from './BangLap';

interface PresetEuler {
  id: string;
  ten: string;
  f: (t: number, y: number) => number;
  exact: (t: number, y0: number) => number;
  y0MacDinh: number;
  tMax: number;
  vy: [number, number];
}

const PRESET: PresetEuler[] = [
  {
    id: 'exp',
    ten: 'y′ = y (tăng trưởng mũ)',
    f: (_t, y) => y,
    exact: (t, y0) => y0 * Math.exp(t),
    y0MacDinh: 1,
    tMax: 2,
    vy: [-0.5, 8],
  },
  {
    id: 'tuyen-tinh',
    ten: 'y′ = t − y (hội tụ về tiệm cận t − 1)',
    f: (t, y) => t - y,
    exact: (t, y0) => t - 1 + (y0 + 1) * Math.exp(-t),
    y0MacDinh: 1,
    tMax: 2.5,
    vy: [-0.5, 2.5],
  },
  {
    id: 'phan-thuc',
    ten: 'y′ = −2ty² (phi tuyến, nghiệm 1/(1 + t²))',
    f: (t, y) => -2 * t * y * y,
    exact: (t, y0) => y0 / (1 + y0 * t * t),
    y0MacDinh: 1,
    tMax: 2,
    vy: [-0.2, 1.5],
  },
];

/**
 * Minh hoạ trực quan trường hướng, phương pháp Euler hiện và Euler cải tiến (Heun) từng bước.
 */
export default function EulerTruongHuong({ preset = 'exp', buoc = 4 }: { preset?: string; buoc?: number }) {
  const [id, setId] = useState(preset);
  const P = PRESET.find((p) => p.id === id) ?? PRESET[0]!;
  const [y0, setY0] = useState(P.y0MacDinh);
  const [h, setH] = useState(0.25);
  const [hienHeun, setHienHeun] = useState(true);
  const [k, setK] = useState(buoc);

  const soBuoc = Math.max(1, Math.round(P.tMax / h));
  const buocEuler = useMemo(() => eulerHien(P.f, 0, y0, h, soBuoc), [P, y0, h, soBuoc]);
  const buocHeun = useMemo(() => eulerCaiTien(P.f, 0, y0, h, soBuoc), [P, y0, h, soBuoc]);
  const kHien = Math.min(k, buocEuler.length - 1);
  const hienEu = buocEuler.slice(0, kHien + 1);
  const hienHn = buocHeun.slice(0, kHien + 1);

  const [yMin, yMax] = P.vy;
  const tyLe = P.tMax / (yMax - yMin);
  const truongHuong = useMemo(() => {
    const segs: { x1: number; y1: number; x2: number; y2: number }[] = [];
    const nx = 12;
    const ny = 9;
    const len = 0.038 * P.tMax;
    for (let ix = 0; ix <= nx; ix++) {
      const t = (ix / nx) * P.tMax;
      for (let iy = 0; iy <= ny; iy++) {
        const y = yMin + (iy / ny) * (yMax - yMin);
        const m = P.f(t, y);
        const norm = Math.hypot(1, m * tyLe);
        const dx = len / norm;
        const dy = (m * len) / norm;
        segs.push({ x1: t - dx, y1: y - dy, x2: t + dx, y2: y + dy });
      }
    }
    return segs;
  }, [P, yMin, yMax, tyLe]);

  const cuoiEu = hienEu.at(-1)!;
  const cuoiHn = hienHn.at(-1)!;
  const dungCuoi = P.exact(cuoiEu.t, y0);
  const errEu = Math.abs(cuoiEu.y - dungCuoi);
  const errHn = Math.abs(cuoiHn.y - dungCuoi);

  return (
    <Demo
      title="Trường hướng, phương pháp Euler và Euler cải tiến (Heun)"
      controls={
        <>
          <Select
            label="Phương trình"
            value={P.id}
            options={PRESET.map((p) => ({ value: p.id, label: p.ten }))}
            onChange={(v) => {
              const pMoi = PRESET.find((x) => x.id === v)!;
              setId(v);
              setY0(pMoi.y0MacDinh);
              setK(4);
            }}
          />
          <Slider
            label="Bước lưới h"
            value={h}
            min={0.1}
            max={0.5}
            step={0.05}
            onChange={(v) => {
              const hv = Number(v.toFixed(2));
              setH(hv);
              setK((prev) => Math.min(prev, Math.round(P.tMax / hv)));
            }}
          />
          <Toggle label="Hiện Euler cải tiến (Heun)" checked={hienHeun} onChange={setHienHeun} />
          <NutBuoc k={kHien} setK={setK} max={soBuoc} />
        </>
      }
      readout={
        <>
          <p>
            Tại t = {fmt(cuoiEu.t, 2)}: sai số Euler = <strong data-ket-qua="sai-so-euler">{fmt(errEu, 5)}</strong>
            {hienHeun && (
              <>
                , sai số Heun = <strong data-ket-qua="sai-so-heun">{fmt(errHn, 5)}</strong>
              </>
            )}
            . Kéo điểm y₀ trên trục tung để đổi điều kiện đầu.
          </p>
          <BangLap
            cot={['n', 'tₙ', 'Euler yₙ', 'Heun yₙ', 'Nghiệm đúng', '|eₙ| Euler', '|eₙ| Heun']}
            hang={hienEu.map((b, i) => {
              const bh = hienHn[i]!;
              const yDung = P.exact(b.t, y0);
              return [
                String(b.n),
                fmt(b.t, 2),
                fmt(b.y, 5),
                fmt(bh.y, 5),
                fmt(yDung, 5),
                fmt(Math.abs(b.y - yDung), 5),
                fmt(Math.abs(bh.y - yDung), 5),
              ];
            })}
          />
        </>
      }
      note="Các vạch xám là trường hướng (t, y) ↦ f(t, y). Euler hiện đi dọc theo tiếp tuyến ở đầu trái nên tích luỹ sai số O(h); Euler cải tiến lấy trung bình độ dốc hai đầu bước nên bám sát đường cong nghiệm đúng hơn (bậc O(h²))."
    >
      <Plot x={[0, P.tMax]} y={P.vy} xLabel="t" yLabel="y" label={`Trường hướng và nghiệm gần đúng cho ${P.ten}`}>
        {truongHuong.map((s, i) => (
          <Segment key={i} from={[s.x1, s.y1]} to={[s.x2, s.y2]} tone="nhat" width={1.1} />
        ))}
        <FunctionGraph f={(t) => P.exact(t, y0)} tone="tot" width={2.4} />
        {hienEu.map((b, i) => (
          <g key={`eu${i}`}>
            {i > 0 && <Segment from={[hienEu[i - 1]!.t, hienEu[i - 1]!.y]} to={[b.t, b.y]} tone="xau" width={2} />}
            <Point x={b.t} y={b.y} r={3.5} tone="xau" />
          </g>
        ))}
        {hienHeun &&
          hienHn.map((b, i) => (
            <g key={`hn${i}`}>
              {i > 0 && (
                <>
                  <Segment
                    from={[hienHn[i - 1]!.t, hienHn[i - 1]!.y]}
                    to={[b.t, hienHn[i - 1]!.yDuDoan]}
                    tone="chinh"
                    dashed
                    width={1.2}
                  />
                  <Segment from={[hienHn[i - 1]!.t, hienHn[i - 1]!.y]} to={[b.t, b.y]} tone="chinh" width={2.2} />
                </>
              )}
              <Point x={b.t} y={b.y} r={3.5} tone="chinh" />
            </g>
          ))}
        <DraggablePoint
          x={0}
          y={y0}
          label="y₀"
          constrain={(_x, y) => [0, clamp(y, yMin + 0.2, yMax - 0.2)]}
          onChange={(_x, y) => setY0(Number(y.toFixed(2)))}
        />
      </Plot>
    </Demo>
  );
}
