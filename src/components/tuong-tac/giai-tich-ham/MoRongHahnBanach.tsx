/**
 * Định lý Hahn–Banach trong mặt phẳng: phiếm hàm f trên đường thẳng M (‖f‖ = 1) có nhiều mở rộng F lên R²;
 * mở rộng giữ chuẩn là mở rộng có đường mức F = 1 tựa vào hình cầu đơn vị.
 */
import { useState } from "preact/hooks";
import { Plot, usePlot, Segment, Point, Slider, Select, Demo } from "../core";
import { fmt } from "../../../lib/math/format";
import { chuanP, duongDonViP } from "./lib/chuan";
import { moRong, soMuLienHop, sToiUu, trungCanh } from "./lib/hahn-banach";

type KieuP = "1" | "2" | "inf";
const GIA_TRI_P: Record<KieuP, number> = { "1": 1, "2": 2, inf: Infinity };
type Diem = [number, number];

function HinhCau({ p }: { p: number }) {
  const s = usePlot();
  const ds: Diem[] =
    p === Infinity
      ? [
          [1, 1],
          [-1, 1],
          [-1, -1],
          [1, -1],
        ]
      : duongDonViP(p, p === 1 ? 4 : 240);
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
        stroke: "var(--chinh)",
        fill: "var(--chinh)",
        fillOpacity: 0.12,
      }}
      stroke-width={2}
    />
  );
}

/** Đường thẳng {x : ⟨w, x⟩ = c}. */
function DuongMuc({
  w,
  c,
  tone,
}: {
  w: Diem;
  c: number;
  tone: "xau" | "tot" | "nhat";
}) {
  const n2 = w[0] ** 2 + w[1] ** 2;
  const P: Diem = [(c * w[0]) / n2, (c * w[1]) / n2];
  const t: Diem = [-w[1] / Math.sqrt(n2), w[0] / Math.sqrt(n2)];
  return (
    <Segment
      from={[P[0] - 9 * t[0], P[1] - 9 * t[1]]}
      to={[P[0] + 9 * t[0], P[1] + 9 * t[1]]}
      tone={tone}
      width={2.5}
    />
  );
}

export default function MoRongHahnBanach({
  p = "2" as KieuP,
  goc = 30,
  s = 0.8,
}: {
  p?: KieuP;
  goc?: number;
  s?: number;
}) {
  const [kp, setKp] = useState<KieuP>(p);
  const [g, setG] = useState(goc);
  const [ss, setS] = useState(s);
  const pp = GIA_TRI_P[kp];
  const alpha = (g * Math.PI) / 180;
  const { u, w } = moRong(alpha, pp, ss);
  const nF = chuanP(w, soMuLienHop(pp));
  const giu = Math.abs(nF - 1) < 1e-3;
  const d: Diem = [Math.cos(alpha), Math.sin(alpha)];
  return (
    <Demo
      title="Mở rộng phiếm hàm giữ nguyên chuẩn (Hahn–Banach trong mặt phẳng)"
      controls={
        <>
          <Select<KieuP>
            label="Chuẩn trên R²"
            value={kp}
            options={[
              { value: "1", label: "p = 1 (hình thoi)" },
              { value: "2", label: "p = 2 (hình tròn)" },
              { value: "inf", label: "p = ∞ (hình vuông)" },
            ]}
            onChange={setKp}
          />
          <Slider
            label="góc của đường thẳng M (độ)"
            value={g}
            min={0}
            max={180}
            step={1}
            onChange={setG}
            format={(v) => `${Math.round(v)}°`}
          />
          <Slider
            label="tham số mở rộng s"
            value={ss}
            min={-2}
            max={2}
            step={0.01}
            onChange={setS}
            format={(v) => fmt(v, 2)}
          />
          <div class="tt-buttons">
            <button
              type="button"

              onClick={() => setS(Math.round(sToiUu(alpha, pp) * 1e6) / 1e6)}
            >
              Chọn mở rộng giữ chuẩn
            </button>
          </div>
        </>
      }
      readout={
        <>
          <p>
            Trên M: f(t·u) = t với u = ({fmt(u[0])}; {fmt(u[1])}), ‖u‖ = 1, nên
            ‖f‖ = 1.
          </p>
          <p>
            Mở rộng F(x) = {fmt(w[0])}·x₁ + {fmt(w[1])}·x₂ (vẫn bằng f trên M),
            ‖F‖ = {fmt(nF)}.
          </p>
          <p class={giu ? "tt-ok" : "tt-bad"}>
            {giu
              ? trungCanh(w, pp)
                ? "F giữ nguyên chuẩn: đường F = 1 tựa vào hình cầu đơn vị dọc cả một cạnh (chứa u), không cắt vào trong."
                : "F giữ nguyên chuẩn: đường F = 1 chỉ chạm hình cầu đơn vị tại u, không cắt vào trong."
              : "‖F‖ lớn hơn ‖f‖ = 1: đường F = 1 cắt vào trong hình cầu đơn vị, nên có x với ‖x‖ < 1 mà F(x) = 1."}
          </p>
        </>
      }
      note="Kéo s để đổi mở rộng (mọi F đều trùng f trên M), xoay M, đổi chuẩn. Với hình tròn chỉ có một mở rộng giữ chuẩn; với hình thoi hay hình vuông, khi u nằm ở đỉnh có cả một khoảng s giữ chuẩn."
    >
      <Plot
        x={[-2, 2]}
        y={[-1.6, 1.6]}
        width={520}
        height={416}
        label="Hình cầu đơn vị, đường thẳng M và đường mức F = 1"
      >
        <HinhCau p={pp} />
        <Segment
          from={[-5 * d[0], -5 * d[1]]}
          to={[5 * d[0], 5 * d[1]]}
          tone="nhat"
          dashed
          width={2}
        />
        <DuongMuc w={w} c={1} tone={giu ? "tot" : "xau"} />
        <DuongMuc w={w} c={-1} tone="nhat" />
        <Point x={u[0]} y={u[1]} label="u" tone="phu" />
      </Plot>
    </Demo>
  );
}
