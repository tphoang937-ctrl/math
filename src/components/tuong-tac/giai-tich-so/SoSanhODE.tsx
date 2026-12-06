import { useMemo, useState } from 'preact/hooks';
import { Plot, FunctionGraph, Point, Segment, Label, Select, Slider, Demo } from '../core';
import { fmt } from '../../../lib/math/format';
import { eulerHien, eulerCaiTien, rk4, bacHoiTuODE } from './lib/ptvp';
import { BangLap, NutBuoc } from './BangLap';

interface PresetODE {
  id: string;
  ten: string;
  f: (t: number, y: number) => number;
  exact: (t: number) => number;
  y0: number;
  tMax: number;
  vy: [number, number];
}

const PRESET: PresetODE[] = [
  {
    id: 'phan-thuc',
    ten: 'y′ = −2ty², y(0) = 1',
    f: (t, y) => -2 * t * y * y,
    exact: (t) => 1 / (1 + t * t),
    y0: 1,
    tMax: 2,
    vy: [0, 1.2],
  },
  {
    id: 'luong-giac',
    ten: 'y′ = cos t − y, y(0) = 0',
    f: (t, y) => Math.cos(t) - y,
    exact: (t) => 0.5 * (Math.sin(t) + Math.cos(t) - Math.exp(-t)),
    y0: 0,
    tMax: 3,
    vy: [-0.6, 0.9],
  },
  {
    id: 'logistic',
    ten: 'y′ = y(1 − y/2), y(0) = 0,2',
    f: (_t, y) => y * (1 - y / 2),
    exact: (t) => 2 / (1 + 9 * Math.exp(-t)),
    y0: 0.2,
    tMax: 4,
    vy: [0, 2.2],
  },
];

const HS = [0.2, 0.1, 0.05, 0.025];

/**
 * So sánh Euler, Heun (RK2) và Runge–Kutta bậc 4 từng bước, kèm đồ thị log–log sai số toàn cục theo h.
 */
export default function SoSanhODE({ preset = 'phan-thuc', buoc = 4 }: { preset?: string; buoc?: number }) {
  const [id, setId] = useState(preset);
  const P = PRESET.find((p) => p.id === id) ?? PRESET[0]!;
  const [h, setH] = useState(0.25);
  const [k, setK] = useState(buoc);

  const soBuoc = Math.max(1, Math.round(P.tMax / h));
  const kHien = Math.min(k, soBuoc);
  const dEu = useMemo(() => eulerHien(P.f, 0, P.y0, h, soBuoc), [P, h, soBuoc]);
  const dHn = useMemo(() => eulerCaiTien(P.f, 0, P.y0, h, soBuoc), [P, h, soBuoc]);
  const dRK4 = useMemo(() => rk4(P.f, 0, P.y0, h, soBuoc), [P, h, soBuoc]);

  const logData = useMemo(() => {
    const exactEnd = P.exact(P.tMax);
    const errEu = HS.map((hv) => Math.abs(eulerHien(P.f, 0, P.y0, hv, Math.round(P.tMax / hv)).at(-1)!.y - exactEnd));
    const errHn = HS.map((hv) => Math.abs(eulerCaiTien(P.f, 0, P.y0, hv, Math.round(P.tMax / hv)).at(-1)!.y - exactEnd));
    const errRK4 = HS.map((hv) => Math.abs(rk4(P.f, 0, P.y0, hv, Math.round(P.tMax / hv)).at(-1)!.y - exactEnd));
    return {
      errEu,
      errHn,
      errRK4,
      bacEu: bacHoiTuODE(HS, errEu),
      bacHn: bacHoiTuODE(HS, errHn),
      bacRK4: bacHoiTuODE(HS, errRK4),
    };
  }, [P]);

  const lg = (v: number) => Math.max(-12, Math.log10(Math.max(v, 1e-12)));
  const hienEu = dEu.slice(0, kHien + 1);
  const hienHn = dHn.slice(0, kHien + 1);
  const hienRK4 = dRK4.slice(0, kHien + 1);

  return (
    <Demo
      title="So sánh Euler, Heun (RK2) và Runge–Kutta bậc 4"
      controls={
        <>
          <Select
            label="Bài toán Cauchy"
            value={P.id}
            options={PRESET.map((p) => ({ value: p.id, label: p.ten }))}
            onChange={(v) => {
              setId(v);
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
          <NutBuoc k={kHien} setK={setK} max={soBuoc} />
        </>
      }
      readout={
        <>
          <p>
            Độ dốc thực nghiệm trên thang log (bậc chính xác p): Euler ≈{' '}
            <strong data-ket-qua="bac-euler">{fmt(logData.bacEu, 2)}</strong>, Heun ≈{' '}
            <strong data-ket-qua="bac-heun">{fmt(logData.bacHn, 2)}</strong>, RK4 ≈{' '}
            <strong data-ket-qua="bac-rk4">{fmt(logData.bacRK4, 2)}</strong>.
          </p>
          <BangLap
            cot={['n', 'tₙ', 'Euler', 'Heun (RK2)', 'RK4', 'Nghiệm đúng', '|eₙ| RK4']}
            hang={hienEu.map((b, i) => {
              const yDung = P.exact(b.t);
              const y4 = hienRK4[i]!.y;
              return [
                String(b.n),
                fmt(b.t, 2),
                fmt(b.y, 5),
                fmt(hienHn[i]!.y, 5),
                fmt(y4, 7),
                fmt(yDung, 7),
                fmt(Math.abs(y4 - yDung), 3),
              ];
            })}
          />
        </>
      }
      note="Hình trên: đường RK4 gần như trùng khít nghiệm đúng ngay cả với bước lưới thô. Hình dưới: khi giảm h một nửa, sai số Euler giảm 2 lần (dốc 1), Heun giảm 4 lần (dốc 2), RK4 giảm 16 lần (dốc 4)."
    >
      <div style={{ display: 'grid', gap: '12px' }}>
        <Plot x={[0, P.tMax]} y={P.vy} xLabel="t" yLabel="y" height={280} label={`Nghiệm gần đúng cho ${P.ten}`}>
          <FunctionGraph f={P.exact} tone="tot" width={2.4} />
          {hienEu.map((b, i) => (
            <g key={`e${i}`}>
              {i > 0 && <Segment from={[hienEu[i - 1]!.t, hienEu[i - 1]!.y]} to={[b.t, b.y]} tone="xau" width={1.7} />}
              <Point x={b.t} y={b.y} r={3} tone="xau" />
            </g>
          ))}
          {hienHn.map((b, i) => (
            <g key={`h${i}`}>
              {i > 0 && <Segment from={[hienHn[i - 1]!.t, hienHn[i - 1]!.y]} to={[b.t, b.y]} tone="phu" width={1.9} />}
              <Point x={b.t} y={b.y} r={3} tone="phu" />
            </g>
          ))}
          {hienRK4.map((b, i) => (
            <g key={`r${i}`}>
              {i > 0 && <Segment from={[hienRK4[i - 1]!.t, hienRK4[i - 1]!.y]} to={[b.t, b.y]} tone="chinh" width={2.2} />}
              <Point x={b.t} y={b.y} r={3.5} tone="chinh" />
            </g>
          ))}
        </Plot>
        <Plot
          x={[-1.7, -0.6]}
          y={[-10, 0]}
          xLabel="log₁₀ h"
          yLabel="log₁₀|e(T)|"
          height={240}
          label="Đồ thị log–log sai số toàn cục theo bước lưới h"
        >
          {(
            [
              { ten: 'Euler (dốc 1)', errs: logData.errEu, tone: 'xau' as const, ly: -0.9 },
              { ten: 'Heun (dốc 2)', errs: logData.errHn, tone: 'phu' as const, ly: -1.7 },
              { ten: 'RK4 (dốc 4)', errs: logData.errRK4, tone: 'chinh' as const, ly: -2.5 },
            ] as const
          ).map((s) => (
            <g key={s.ten}>
              {HS.map((hv, i) => (
                <g key={hv}>
                  {i > 0 && (
                    <Segment
                      from={[Math.log10(HS[i - 1]!), lg(s.errs[i - 1]!)]}
                      to={[Math.log10(hv), lg(s.errs[i]!)]}
                      tone={s.tone}
                      width={2}
                    />
                  )}
                  <Point x={Math.log10(hv)} y={lg(s.errs[i]!)} r={3.2} tone={s.tone} />
                </g>
              ))}
              <Label x={-1.65} y={s.ly} text={`● ${s.ten}`} tone={s.tone} />
            </g>
          ))}
        </Plot>
      </div>
    </Demo>
  );
}
