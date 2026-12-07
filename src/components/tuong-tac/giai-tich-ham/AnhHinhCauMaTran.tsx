/**
 * Ảnh của hình cầu đơn vị (theo chuẩn p = 1, 2, ∞) qua ma trận 2×2. Chuẩn toán tử ‖A‖_p là bán kính
 * của hình cầu (cùng chuẩn) nhỏ nhất chứa ảnh; kéo góc của x để xem tỉ số khuếch đại ‖Ax‖/‖x‖.
 */
import { useState } from "preact/hooks";
import { Plot, usePlot, Arrow, Slider, Select, Demo } from "../core";
import { fmt } from "../../../lib/math/format";
import { chuanP, duongDonViP } from "./lib/chuan";
import { chuanMaTran, soDieuKien, nhan, type M2 } from "./lib/toan-tu";

type Diem = [number, number];
type KieuP = "1" | "2" | "inf";
const GIA_TRI_P: Record<KieuP, number> = { "1": 1, "2": 2, inf: Infinity };
const KY_HIEU: Record<KieuP, string> = { "1": "₁", "2": "₂", inf: "∞" };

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
        fillOpacity: to ? 0.15 : undefined,
      }}
      stroke-width={rong}
      stroke-dasharray={dut ? "5 4" : undefined}
    />
  );
}

const hinhCau = (p: number, r = 1): Diem[] =>
  (p === Infinity
    ? ([
        [1, 1],
        [-1, 1],
        [-1, -1],
        [1, -1],
      ] as Diem[])
    : duongDonViP(p, p === 1 ? 4 : 240)
  ).map(([a, b]) => [r * a, r * b]);

export default function AnhHinhCauMaTran({
  matran = [
    [1, 2],
    [3, 4],
  ] as M2,
  p = "2" as KieuP,
}: {
  matran?: M2;
  p?: KieuP;
}) {
  const [A, setA] = useState<M2>(matran);
  const [kp, setKp] = useState<KieuP>(p);
  const [goc, setGoc] = useState(30);
  const pp = GIA_TRI_P[kp];
  const k = KY_HIEU[kp];
  const nA = chuanMaTran(A, pp);
  const kappa = soDieuKien(A, pp);
  const th = (goc * Math.PI) / 180;
  const huong: Diem = [Math.cos(th), Math.sin(th)];
  const r = chuanP(huong, pp);
  const x: Diem = [huong[0] / r, huong[1] / r];
  const Ax = nhan(A, x);
  const anh = hinhCau(pp).map((q) => nhan(A, q));
  const R = Math.max(
    1.6,
    nA * (pp === 1 ? 1.15 : pp === Infinity ? 1.15 : 1.1),
    ...anh.map((q) => Math.max(Math.abs(q[0]), Math.abs(q[1])) * 1.1),
  );
  const dat = (i: 0 | 1, j: 0 | 1) => (v: number) => {
    const B: M2 = [[...A[0]], [...A[1]]] as M2;
    B[i][j] = v;
    setA(B);
  };

  return (
    <Demo
      title="Ảnh của hình cầu đơn vị qua ma trận và chuẩn toán tử"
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
            label="a₁₁"
            value={A[0][0]}
            min={-3}
            max={3}
            step={0.1}
            onChange={dat(0, 0)}
          />
          <Slider
            label="a₁₂"
            value={A[0][1]}
            min={-3}
            max={3}
            step={0.1}
            onChange={dat(0, 1)}
          />
          <Slider
            label="a₂₁"
            value={A[1][0]}
            min={-3}
            max={3}
            step={0.1}
            onChange={dat(1, 0)}
          />
          <Slider
            label="a₂₂"
            value={A[1][1]}
            min={-3}
            max={3}
            step={0.1}
            onChange={dat(1, 1)}
          />
          <Slider
            label="góc của x (độ)"
            value={goc}
            min={0}
            max={360}
            step={1}
            onChange={setGoc}
            format={(v) => `${Math.round(v)}°`}
          />
        </>
      }
      readout={
        <>
          <p>
            ‖A‖{k} = {fmt(nA)}: bán kính hình cầu nhỏ nhất (theo chuẩn{" "}
            {k === "∞" ? "∞" : kp}) chứa ảnh của hình cầu đơn vị.
          </p>
          <p>
            x = ({fmt(x[0])}; {fmt(x[1])}), Ax = ({fmt(Ax[0])}; {fmt(Ax[1])}),
            ‖Ax‖ / ‖x‖ = {fmt(chuanP(Ax, pp))} ≤ ‖A‖{k}.
          </p>
          <p>
            {kappa === Infinity && A.flat().every((v) => v === 0)
              ? "A = 0: ảnh của hình cầu đơn vị thu về một điểm (gốc toạ độ), không có A⁻¹, số điều kiện κ = ∞."
              : kappa === Infinity
                ? "A suy biến: ảnh bị ép dẹt thành một đoạn thẳng, không có A⁻¹, số điều kiện κ = ∞."
                : `Số điều kiện κ${k}(A) = ‖A‖‖A⁻¹‖ = ${fmt(kappa)}: sai số tương đối của b có thể bị khuếch đại tới chừng ấy lần trong nghiệm của Ax = b.`}
          </p>
        </>
      }
      note="Chọn chuẩn, chỉnh các phần tử của A, xoay x quanh mặt cầu đơn vị. Vùng tô là ảnh A(B); đường đứt đỏ là hình cầu bán kính ‖A‖ chạm ảnh tại điểm x được khuếch đại nhiều nhất."
    >
      <Plot
        x={[-R, R]}
        y={[-R, R]}
        width={480}
        height={480}
        label={`Ảnh của hình cầu đơn vị theo chuẩn ${k} qua ma trận A`}
      >
        <DuongKhep ds={hinhCau(pp)} mau="var(--nhat)" rong={1.5} dut />
        <DuongKhep ds={anh} mau="var(--chinh)" rong={2.5} to />
        <DuongKhep ds={hinhCau(pp, nA)} mau="var(--xau)" rong={1.5} dut />
        <Arrow to={x} tone="phu" width={2.5} />
        <Arrow to={Ax} tone="nhan" width={2.5} />
      </Plot>
    </Demo>
  );
}
