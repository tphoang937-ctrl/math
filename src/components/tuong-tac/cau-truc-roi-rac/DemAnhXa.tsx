import { useMemo, useState } from "preact/hooks";
import { Demo, NumberInput, Select } from "../core";
import { phanLoai } from "./lib/anh-xa";
import { lietKeAnhXa, soHangToanAnh, thongKeAnhXa } from "./lib/dem-anh-xa";

export interface DemAnhXaProps {
  /** số phần tử của X = {1, …, m} (1 … 4) */
  m?: number;
  /** số phần tử của Y = {a, b, …} (1 … 4) */
  n?: number;
  /** bộ lọc ban đầu */
  loc?: Loc;
}

type Loc = "tat-ca" | "don" | "toan" | "song";
const CHU_Y = ["a", "b", "c", "d"];
const kep = (v: number) => Math.min(4, Math.max(1, Math.round(v) || 1));

/** Liệt kê mọi ánh xạ giữa hai tập nhỏ, lọc đơn/toàn/song ánh, so số đếm với công thức. */
export default function DemAnhXa({
  m: m0 = 3,
  n: n0 = 3,
  loc: loc0 = "tat-ca",
}: DemAnhXaProps) {
  const [m, setM] = useState(kep(m0));
  const [n, setN] = useState(kep(n0));
  const [loc, setLoc] = useState<Loc>(loc0);
  const [chon, setChon] = useState<string | null>(null);

  const X = Array.from({ length: m }, (_, i) => String(i + 1));
  const Y = CHU_Y.slice(0, n);
  const ds = useMemo(
    () => lietKeAnhXa(m, n).map((f) => ({ f, p: phanLoai(m, n, f) })),
    [m, n],
  );
  const tk = useMemo(() => thongKeAnhXa(m, n), [m, n]);
  const hien = ds.filter(
    ({ p }) =>
      loc === "tat-ca" ||
      (loc === "don" && p.donAnh) ||
      (loc === "toan" && p.toanAnh) ||
      (loc === "song" && p.songAnh),
  );
  const fChon = ds.find(({ f }) => f.join(",") === chon);

  const soHang = soHangToanAnh(m, n);
  const ctToan = `${soHang.map((s, i) => (i === 0 ? String(s.giaTri) : `${s.i % 2 ? "−" : "+"} ${Math.abs(s.giaTri)}`)).join(" ")} = ${tk.toan}`;
  const giaiThua = (k: number): number => (k <= 1 ? 1 : k * giaiThua(k - 1));

  const controls = (
    <div class="ctrr-hang">
      <NumberInput
        label="m = |X|"
        value={m}
        step={1}
        onChange={(v) => {
          setM(kep(v));
          setChon(null);
        }}
      />
      <NumberInput
        label="n = |Y|"
        value={n}
        step={1}
        onChange={(v) => {
          setN(kep(v));
          setChon(null);
        }}
      />
      <Select
        label="Hiện"
        value={loc}
        options={[
          { value: "tat-ca", label: "mọi ánh xạ" },
          { value: "don", label: "chỉ đơn ánh" },
          { value: "toan", label: "chỉ toàn ánh" },
          { value: "song", label: "chỉ song ánh" },
        ]}
        onChange={(v) => setLoc(v)}
      />
    </div>
  );

  const readout = (
    <>
      <table class="ctrr-bang ctrr-trai">
        <tbody>
          <tr>
            <th>Ánh xạ</th>
            <td data-testid="dem-tong">
              {tk.tong} = n<sup>m</sup> = {n}
              <sup>{m}</sup>
            </td>
          </tr>
          <tr>
            <th>Đơn ánh</th>
            <td data-testid="dem-don">
              {tk.don}
              {m <= n
                ? ` = ${Array.from({ length: m }, (_, i) => n - i).join("·")} (chỉnh hợp chập m của n)`
                : " (m > n: không có đơn ánh)"}
            </td>
          </tr>
          <tr>
            <th>Toàn ánh</th>
            <td data-testid="dem-toan">
              {tk.toan}
              {m < n ? " (m < n: không có toàn ánh)" : ""}
              <div class="ctrr-ghi" data-testid="cong-thuc-toan-anh">
                bù trừ: {ctToan}
              </div>
            </td>
          </tr>
          <tr>
            <th>Song ánh</th>
            <td data-testid="dem-song">
              {m === n
                ? `${tk.song} = ${n}! = ${giaiThua(n)}`
                : `${tk.song} (m ≠ n)`}
            </td>
          </tr>
        </tbody>
      </table>
      {fChon && (
        <p data-testid="anh-xa-chon">
          {X.map((x, i) => `f(${x}) = ${Y[fChon.f[i]!]}`).join(", ")}.{" "}
          {fChon.p.donAnh
            ? "Đơn ánh"
            : `Không đơn ánh: ${X[fChon.p.vaCham[0]![0]]} và ${X[fChon.p.vaCham[0]![1]]} cùng ảnh ${Y[fChon.f[fChon.p.vaCham[0]![0]]!]}`}
          ;{" "}
          {fChon.p.toanAnh
            ? "toàn ánh"
            : `không toàn ánh: ${fChon.p.khongCoTaoAnh.map((y) => Y[y]).join(", ")} không có tạo ảnh`}
          {fChon.p.songAnh ? "; vậy là song ánh." : "."}
        </p>
      )}
    </>
  );

  return (
    <Demo
      title="Đếm ánh xạ, đơn ánh, toàn ánh, song ánh"
      controls={controls}
      readout={readout}
      note="Mỗi dòng là một ánh xạ, viết bằng dãy ảnh (f(1), f(2), …). Chọn m, n và bộ lọc, đếm số dòng rồi so với công thức; bấm một dòng để xem vì sao nó (không) là đơn ánh, toàn ánh."
    >
      <div class="ctrr-danh-sach-anh-xa">
        {hien.length === 0 && (
          <p data-testid="khong-co" class="ctrr-ghi">
            Không có ánh xạ nào thuộc loại này với m = {m}, n = {n}.
          </p>
        )}
        {hien.map(({ f, p }) => {
          const k = f.join(",");
          return (
            <button
              type="button"
              key={k}
              data-testid="hang-anh-xa"
              data-don={String(p.donAnh)}
              data-toan={String(p.toanAnh)}
              aria-pressed={chon === k}
              class={`ctrr-the-anh-xa${p.songAnh ? " song" : p.donAnh ? " don" : p.toanAnh ? " toan" : ""}`}
              onClick={() => setChon(chon === k ? null : k)}
            >
              ({f.map((y) => Y[y]).join(", ")})
            </button>
          );
        })}
      </div>
    </Demo>
  );
}
