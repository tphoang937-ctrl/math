/**
 * Hình cầu đơn vị theo chuẩn p trong R²: kéo p để hình thoi (p = 1) phồng thành hình tròn (p = 2)
 * rồi thành hình vuông (p = ∞); kéo điểm P để đọc ba chuẩn 1, 2, ∞ của nó.
 */
import { useState } from "preact/hooks";
import { Plot, usePlot, DraggablePoint, Slider, Toggle, Demo } from "../core";
import { fmt } from "../../../lib/math/format";
import { chuanP, duongDonViP, laChuan } from "./lib/chuan";

type Diem = [number, number];

function DuongKhep({
  ds,
  mau,
  rong = 2,
  dut,
  to,
}: {
  ds: Diem[];
  mau: string;
  rong?: number;
  dut?: boolean;
  to?: boolean;
}) {
  const s = usePlot();
  const d =
    ds
      .map(
        (q, i) =>
          `${i ? "L" : "M"}${s.px(q[0]).toFixed(1)},${s.py(q[1]).toFixed(1)}`,
      )
      .join(" ") + " Z";
  return (
    <path
      d={d}
      style={{
        stroke: mau,
        fill: to ? mau : "none",
        fillOpacity: to ? 0.12 : undefined,
      }}
      stroke-width={rong}
      stroke-dasharray={dut ? "5 4" : undefined}
    />
  );
}

const SO_P = (p: number) => (p === Infinity ? "∞" : fmt(p, 2));

export default function HinhCauChuanP({
  p = 2,
  diem = [0.8, 0.5],
}: {
  p?: number;
  diem?: Diem;
}) {
  const [pp, setP] = useState(p === Infinity ? 2 : p);
  const [vc, setVc] = useState(p === Infinity);
  const [P, setPt] = useState<Diem>(diem);
  const [soSanh, setSoSanh] = useState(true);
  const pHien = vc ? Infinity : pp;
  const n = chuanP(P, pHien);
  const viTri =
    Math.abs(n - 1) < 5e-3
      ? "nằm trên mặt cầu đơn vị"
      : n < 1
        ? "nằm trong hình cầu đơn vị"
        : "nằm ngoài hình cầu đơn vị";

  return (
    <Demo
      title="Hình cầu đơn vị theo chuẩn p"
      controls={
        <>
          <Slider
            label="số mũ p"
            value={pp}
            min={0.4}
            max={8}
            step={0.05}
            onChange={(v) => {
              setP(v);
              setVc(false);
            }}
            format={(v) => fmt(v, 2)}
          />
          <Toggle label="p = ∞ (chuẩn max)" checked={vc} onChange={setVc} />
          <Toggle
            label="So sánh với p = 1, 2, ∞"
            checked={soSanh}
            onChange={setSoSanh}
          />
        </>
      }
      readout={
        <>
          <p>
            ‖P‖₁ = {fmt(chuanP(P, 1))}; ‖P‖₂ = {fmt(chuanP(P, 2))}; ‖P‖∞ ={" "}
            {fmt(chuanP(P, Infinity))}.
          </p>
          <p>
            Với p = {SO_P(pHien)}: ‖P‖ = {fmt(n)}, điểm P {viTri}.
          </p>
          {!laChuan(pHien) && (
            <p class="tt-bad">
              p &lt; 1: công thức này không phải chuẩn. Hình cầu không lồi: đoạn
              nối (1; 0) với (0; 1) thò ra ngoài, tức bất đẳng thức tam giác
              sai.
            </p>
          )}
        </>
      }
      note="Kéo thanh p hoặc bật p = ∞; kéo điểm P. Luôn có ‖P‖∞ ≤ ‖P‖₂ ≤ ‖P‖₁: hình vuông chứa hình tròn, hình tròn chứa hình thoi."
    >
      <Plot
        x={[-1.8, 1.8]}
        y={[-1.4, 1.4]}
        width={520}
        height={404}
        label={`Hình cầu đơn vị theo chuẩn p = ${SO_P(pHien)}`}
      >
        {soSanh && (
          <>
            <DuongKhep
              ds={duongDonViP(1, 4)}
              mau="var(--nhat)"
              rong={1.5}
              dut
            />
            <DuongKhep
              ds={duongDonViP(2, 120)}
              mau="var(--nhat)"
              rong={1.5}
              dut
            />
            <DuongKhep
              ds={[
                [1, 1],
                [-1, 1],
                [-1, -1],
                [1, -1],
              ]}
              mau="var(--nhat)"
              rong={1.5}
              dut
            />
          </>
        )}
        <DuongKhep
          ds={
            pHien === Infinity
              ? [
                  [1, 1],
                  [-1, 1],
                  [-1, -1],
                  [1, -1],
                ]
              : duongDonViP(pHien, 360)
          }
          mau="var(--chinh)"
          rong={2.5}
          to
        />
        <DraggablePoint
          x={P[0]}
          y={P[1]}
          onChange={(a, b) => setPt([a, b])}
          label="Điểm P"
          step={0.05}
        />
      </Plot>
    </Demo>
  );
}
