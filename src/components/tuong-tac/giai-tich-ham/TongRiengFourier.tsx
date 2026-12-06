/**
 * Tổng riêng Fourier Sₙ của một hàm trên [−π, π]: hình chiếu trực giao lên span{1, cos kx, sin kx : k ≤ N}.
 * Đọc sai số L² và bất đẳng thức Bessel.
 */
import { useMemo, useState } from "preact/hooks";
import { Plot, FunctionGraph, Slider, Select, Demo } from "../core";
import { fmt } from "../../../lib/math/format";
import {
  HAM_MAU,
  heSoFourier,
  tongRiengFourier,
  tongBessel,
  chuanL2,
  saiSoL2,
} from "./lib/hilbert";

const CHI_SO = "₀₁₂₃₄₅₆₇₈₉";
const chiSo = (k: number) =>
  String(k).replace(/\d/g, (d) => CHI_SO[Number(d)]!);

export default function TongRiengFourier({
  ham = "vuong",
  N = 3,
}: {
  ham?: string;
  N?: number;
}) {
  const [id, setId] = useState(ham in HAM_MAU ? ham : "vuong");
  const [nn, setN] = useState(N);
  const f = HAM_MAU[id]!.f;
  const h = useMemo(() => heSoFourier(f, nn), [id, nn]);
  const S = useMemo(() => tongRiengFourier(h), [h]);
  const nf2 = chuanL2(f, -Math.PI, Math.PI) ** 2;
  const bessel = tongBessel(h);
  const e = saiSoL2(f, S, -Math.PI, Math.PI);
  const dau = [1, 2, 3].filter((k) => k <= nn);
  return (
    <Demo
      title="Tổng riêng Fourier là hình chiếu trực giao"
      controls={
        <>
          <Select
            label="Hàm f"
            value={id}
            options={Object.entries(HAM_MAU).map(([k, v]) => ({
              value: k,
              label: v.ten,
            }))}
            onChange={setId}
          />
          <Slider
            label="số hạng N"
            value={nn}
            min={1}
            max={40}
            step={1}
            onChange={(v) => setN(Math.round(v))}
            format={(v) => String(Math.round(v))}
          />
        </>
      }
      readout={
        <>
          <p>
            {dau
              .map(
                (k) =>
                  `a${chiSo(k)} = ${fmt(h.a[k]!)}, b${chiSo(k)} = ${fmt(h.b[k]!)}`,
              )
              .join("; ")}
            ; a₀ = {fmt(h.a[0]!)}.
          </p>
          <p>‖f − S_N‖ = {fmt(e)} (chuẩn L² trên [−π, π]).</p>
          <p>
            Bessel: π(a₀²/2 + Σ(aₖ² + bₖ²)) = {fmt(bessel)} ≤ ‖f‖² = {fmt(nf2)};
            phần thiếu {fmt(nf2 - bessel)} đúng bằng ‖f − S_N‖² = {fmt(e * e)}.
          </p>
        </>
      }
      note="Kéo N. Sai số L² giảm về 0 (hệ lượng giác đầy đủ), nhưng với sóng vuông và răng cưa, đỉnh nhọn gần chỗ nhảy không thấp xuống (hiện tượng Gibbs): hội tụ theo chuẩn L² không phải hội tụ đều."
    >
      <Plot
        x={[-Math.PI, Math.PI]}
        y={
          id === "parabol"
            ? [-1.5, 11]
            : id === "tam-giac"
              ? [-0.8, 4]
              : [-3.8, 3.8]
        }
        width={520}
        height={340}
        label={`Hàm f và tổng riêng Fourier với N = ${nn}`}
      >
        <FunctionGraph f={f} tone="chinh" samples={800} />
        <FunctionGraph f={S} tone="nhan" width={2} samples={800} />
      </Plot>
    </Demo>
  );
}
