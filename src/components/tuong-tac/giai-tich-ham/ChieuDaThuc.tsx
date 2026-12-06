/**
 * Hình chiếu trực giao của một hàm lên không gian đa thức bậc ≤ n trong L²[−1, 1]:
 * đa thức xấp xỉ bình phương tối thiểu "liên tục", tính bằng hệ trực giao Legendre.
 */
import { useMemo, useState } from "preact/hooks";
import { Plot, FunctionGraph, Slider, Select, Demo } from "../core";
import { fmt } from "../../../lib/math/format";
import { HAM_DA_THUC, chieuLegendre, chuanL2, saiSoL2 } from "./lib/hilbert";

export default function ChieuDaThuc({
  ham = "tri-tuyet-doi",
  n = 2,
}: {
  ham?: string;
  n?: number;
}) {
  const [id, setId] = useState(ham in HAM_DA_THUC ? ham : "tri-tuyet-doi");
  const [bac, setBac] = useState(n);
  const f = HAM_DA_THUC[id]!.f;
  const p = useMemo(() => chieuLegendre(f, bac), [id, bac]);
  const nf = chuanL2(f, -1, 1);
  const np = chuanL2(p, -1, 1);
  const e = saiSoL2(f, p, -1, 1);
  return (
    <Demo
      title="Hình chiếu trực giao lên đa thức bậc ≤ n trong L²[−1, 1]"
      controls={
        <>
          <Select
            label="Hàm f"
            value={id}
            options={Object.entries(HAM_DA_THUC).map(([k, v]) => ({
              value: k,
              label: v.ten,
            }))}
            onChange={setId}
          />
          <Slider
            label="bậc n"
            value={bac}
            min={0}
            max={12}
            step={1}
            onChange={(v) => setBac(Math.round(v))}
            format={(v) => String(Math.round(v))}
          />
        </>
      }
      readout={
        <>
          <p>
            ‖f − p‖ = {fmt(e)} (khoảng cách L² từ f tới không gian đa thức bậc ≤{" "}
            {bac}).
          </p>
          <p>
            Pythagore: ‖f‖² = {fmt(nf * nf)} = ‖p‖² + ‖f − p‖² = {fmt(np * np)}{" "}
            + {fmt(e * e)}.
          </p>
          <p>
            Hệ số Legendre:{" "}
            {p.heSo.map((c, k) => `c${k} = ${fmt(c)}`).join("; ")}.
          </p>
        </>
      }
      note="Đổi hàm và kéo bậc n. Đường đậm là f, đường nhạt là hình chiếu p. Sai số L² luôn giảm khi n tăng (không gian con lớn dần), nhưng với hàm bậc thang, sai lệch tại điểm nhảy không biến mất."
    >
      <Plot
        x={[-1, 1]}
        y={[-1.4, 2.9]}
        width={520}
        height={340}
        label={`Hàm f và hình chiếu lên đa thức bậc ≤ ${bac}`}
      >
        <FunctionGraph f={f} tone="chinh" samples={800} />
        <FunctionGraph f={p} tone="nhan" width={2} samples={400} />
      </Plot>
    </Demo>
  );
}
