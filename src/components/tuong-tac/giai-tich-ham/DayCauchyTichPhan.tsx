/**
 * Dãy Cauchy trong C[0, 1] theo chuẩn tích phân mà không hội tụ trong C[0, 1]:
 * hai hàm dốc fₙ, fₘ, phần tô là |fₙ − fₘ| (diện tích = khoảng cách theo chuẩn tích phân).
 */
import { useState } from "preact/hooks";
import {
  Plot,
  usePlot,
  FunctionGraph,
  Segment,
  Point,
  Slider,
  Toggle,
  Demo,
} from "../core";
import { fmt } from "../../../lib/math/format";
import { hamDoc, kc1, kcSup, kc1Buoc } from "./lib/day-cauchy";

function VungGiua({
  f,
  g,
}: {
  f: (t: number) => number;
  g: (t: number) => number;
}) {
  const s = usePlot();
  const N = 400;
  const tren: string[] = [];
  const duoi: string[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    tren.push(`${s.px(t).toFixed(1)},${s.py(f(t)).toFixed(1)}`);
    duoi.push(`${s.px(t).toFixed(1)},${s.py(g(t)).toFixed(1)}`);
  }
  return (
    <polygon
      points={[...tren, ...duoi.reverse()].join(" ")}
      style={{ fill: "var(--nhan)", fillOpacity: 0.35, stroke: "none" }}
    />
  );
}

export default function DayCauchyTichPhan({
  n = 3,
  m = 10,
}: {
  n?: number;
  m?: number;
}) {
  const [nn, setN] = useState(n);
  const [mm, setM] = useState(m);
  const [hienBuoc, setHienBuoc] = useState(false);
  const fn = hamDoc(nn);
  const fm = hamDoc(mm);
  return (
    <Demo
      title="Dãy Cauchy theo chuẩn tích phân không có giới hạn liên tục"
      controls={
        <>
          <Slider
            label="n"
            value={nn}
            min={1}
            max={200}
            step={1}
            onChange={(v) => setN(Math.round(v))}
            format={(v) => String(Math.round(v))}
          />
          <Slider
            label="m"
            value={mm}
            min={1}
            max={200}
            step={1}
            onChange={(v) => setM(Math.round(v))}
            format={(v) => String(Math.round(v))}
          />
          <Toggle
            label="Hiện hàm bậc thang (giới hạn từng điểm)"
            checked={hienBuoc}
            onChange={setHienBuoc}
          />
        </>
      }
      readout={
        <>
          <p>
            ‖fₙ − fₘ‖₁ = {fmt(kc1(nn, mm))} (diện tích phần tô); ‖fₙ − fₘ‖∞ ={" "}
            {fmt(kcSup(nn, mm))}.
          </p>
          <p>
            Cho n, m cùng lớn: diện tích tiến về 0 (dãy Cauchy theo chuẩn tích
            phân), còn khoảng cách sup tiến về 1/2 khi m lớn hơn n nhiều.
          </p>
          {hienBuoc && (
            <p>
              ‖fₙ − H‖₁ = {fmt(kc1Buoc(nn))} → 0 với H là hàm bậc thang, nhưng H
              không liên tục: giới hạn nằm ngoài C[0, 1].
            </p>
          )}
        </>
      }
      note="Kéo n và m. Đường đậm là fₙ, đường nhạt là fₘ; vùng tô giữa hai đồ thị có diện tích đúng bằng ‖fₙ − fₘ‖₁."
    >
      <Plot
        x={[0, 1]}
        y={[-0.15, 1.2]}
        width={520}
        height={340}
        label={`Hai hàm dốc f${nn} và f${mm} trên đoạn [0, 1]`}
      >
        <VungGiua f={fn} g={fm} />
        <FunctionGraph f={fn} tone="chinh" samples={800} />
        <FunctionGraph f={fm} tone="phu" width={2} samples={800} />
        {hienBuoc && (
          <>
            <Segment from={[0, 0]} to={[0.5, 0]} tone="xau" width={3} dashed />
            <Segment from={[0.5, 1]} to={[1, 1]} tone="xau" width={3} dashed />
            <Point x={0.5} y={0} hollow tone="xau" r={4} />
            <Point x={0.5} y={1} tone="xau" r={4} />
          </>
        )}
      </Plot>
    </Demo>
  );
}
