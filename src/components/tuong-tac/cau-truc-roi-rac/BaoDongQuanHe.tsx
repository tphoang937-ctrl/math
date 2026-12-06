import { useMemo, useState } from "preact/hooks";
import { Demo, NumberInput, Select, Slider } from "../core";
import {
  baoDongDoiXung,
  baoDongPhanXa,
  baoDongTuongDuong,
  lopTuMaTran,
  nghichDao,
  nhanBoole,
  thanhCap,
  tuCap,
  warshall,
  type MaTranBool,
} from "./lib/quan-he-ma-tran";

type Phep =
  "nguoc" | "hop" | "phan-xa" | "doi-xung" | "bac-cau" | "tuong-duong";

export interface BaoDongQuanHeProps {
  /** số phần tử của X = {1, …, n} (2 … 6) */
  n?: number;
  /** các cặp ban đầu (nhãn 1..n) */
  cap?: [number, number][];
  phep?: Phep;
}

const PHEP: { value: Phep; label: string; ten: string }[] = [
  { value: "nguoc", label: "Quan hệ ngược R⁻¹", ten: "R⁻¹" },
  { value: "hop", label: "Hợp thành R ∘ R = R²", ten: "R²" },
  { value: "phan-xa", label: "Bao đóng phản xạ", ten: "bao đóng phản xạ" },
  { value: "doi-xung", label: "Bao đóng đối xứng", ten: "bao đóng đối xứng" },
  { value: "bac-cau", label: "Bao đóng bắc cầu (Warshall)", ten: "W" },
  {
    value: "tuong-duong",
    label: "Bao đóng tương đương",
    ten: "bao đóng tương đương",
  },
];

const tapCap = (M: MaTranBool) => {
  const c = thanhCap(M);
  return c.length ? `{${c.map(([a, b]) => `(${a}, ${b})`).join(", ")}}` : "∅";
};

function BangMaTran({
  M,
  goc,
  bam,
  nhan,
}: {
  M: MaTranBool;
  goc?: MaTranBool;
  bam?: (i: number, j: number) => void;
  nhan: string;
}) {
  const X = M.map((_, i) => i + 1);
  return (
    <table class="ctrr-bang ctrr-ma-tran-qh" aria-label={nhan}>
      <caption>{nhan}</caption>
      <thead>
        <tr>
          <th scope="col">a \ b</th>
          {X.map((b) => (
            <th key={b} scope="col">
              {b}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {M.map((h, i) => (
          <tr key={i}>
            <th scope="row">{i + 1}</th>
            {h.map((v, j) => {
              const moi = goc && v && !goc[i]![j];
              const mat = goc && !v && goc[i]![j];
              return (
                <td
                  key={j}
                  class={`${v ? "bat" : ""}${moi ? " moi" : ""}${mat ? " mat" : ""}`}
                  data-co={String(v)}
                >
                  {bam ? (
                    <button
                      type="button"
                      class="o"
                      aria-label={`cặp (${i + 1}, ${j + 1})`}
                      aria-pressed={v}
                      onClick={() => bam(i, j)}
                    >
                      {v ? 1 : 0}
                    </button>
                  ) : v ? (
                    1
                  ) : (
                    0
                  )}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Ma trận Boole của quan hệ: bật/tắt cặp, xem quan hệ ngược, hợp thành, các bao đóng (Warshall từng bước), lớp tương đương. */
export default function BaoDongQuanHe({
  n: n0 = 4,
  cap = [
    [1, 2],
    [2, 3],
    [3, 3],
  ],
  phep: phep0 = "bac-cau",
}: BaoDongQuanHeProps) {
  const [n, setN] = useState(Math.min(6, Math.max(2, Math.round(n0))));
  const [R, setR] = useState<MaTranBool>(() =>
    tuCap(
      Math.min(6, Math.max(2, Math.round(n0))),
      cap.filter(([a, b]) => a <= n0 && b <= n0),
    ),
  );
  const [phep, setPhep] = useState<Phep>(phep0);
  const [k, setK] = useState(n);

  const doiN = (v: number) => {
    const m = Math.min(6, Math.max(2, Math.round(v) || 2));
    setN(m);
    setR((M) =>
      Array.from({ length: m }, (_, i) =>
        Array.from({ length: m }, (_, j) => M[i]?.[j] ?? false),
      ),
    );
    setK(m);
  };
  const lat = (i: number, j: number) =>
    setR((M) =>
      M.map((h, a) => h.map((v, b) => (a === i && b === j ? !v : v))),
    );

  const buoc = useMemo(() => warshall(R), [R]);
  const kk = Math.min(k, n);
  let KQ: MaTranBool;
  let goc: MaTranBool = R;
  let tenKQ = "";
  switch (phep) {
    case "nguoc":
      KQ = nghichDao(R);
      goc = KQ;
      tenKQ = "R⁻¹";
      break;
    case "hop":
      KQ = nhanBoole(R, R);
      goc = KQ;
      tenKQ = "R ∘ R";
      break;
    case "phan-xa":
      KQ = baoDongPhanXa(R);
      tenKQ = "R ∪ Δ";
      break;
    case "doi-xung":
      KQ = baoDongDoiXung(R);
      tenKQ = "R ∪ R⁻¹";
      break;
    case "bac-cau":
      KQ = buoc[kk]!.M;
      goc = buoc[Math.max(0, kk - 1)]!.M;
      tenKQ = `W${kk}`;
      break;
    default:
      KQ = baoDongTuongDuong(R);
      tenKQ = "bao đóng tương đương";
  }

  const moi = buoc[kk]?.moi ?? [];
  const controls = (
    <div class="ctrr-hang">
      <NumberInput label="Số phần tử n" value={n} step={1} onChange={doiN} />
      <Select
        label="Phép toán"
        value={phep}
        options={PHEP.map(({ value, label }) => ({ value, label }))}
        onChange={(v) => setPhep(v)}
      />
      {phep === "bac-cau" && (
        <Slider
          label="bước k"
          value={kk}
          min={0}
          max={n}
          step={1}
          onChange={(v) => setK(Math.round(v))}
          format={(v) => String(Math.round(v))}
        />
      )}
    </div>
  );

  const readout = (
    <>
      <p>
        R = <span class="ctrr-mono">{tapCap(R)}</span>
      </p>
      <p>
        {tenKQ} ={" "}
        <span class="ctrr-mono" data-testid="ket-qua-qh">
          {tapCap(KQ)}
        </span>
      </p>
      {phep === "bac-cau" && (
        <p data-testid="buoc-warshall">
          {kk === 0
            ? "W0 = R. Bước k cho phép đi qua đỉnh trung gian k: thêm (i, j) khi đã có i → k và k → j."
            : moi.length
              ? `Bước k = ${kk}: thêm ${moi.map(([i, j]) => `(${i}, ${j}) vì ${i} → ${kk} → ${j}`).join("; ")}.`
              : `Bước k = ${kk}: không thêm cặp nào.`}
          {kk === n &&
            ` Đây là bao đóng bắc cầu của R (${thanhCap(KQ).length} cặp).`}
        </p>
      )}
      {phep === "tuong-duong" && (
        <p data-testid="lop-qh">
          Các lớp tương đương:{" "}
          {lopTuMaTran(KQ)
            .map((L) => `{${L.join(", ")}}`)
            .join(", ")}
        </p>
      )}
    </>
  );

  return (
    <Demo
      title="Ma trận quan hệ: hợp thành và bao đóng"
      controls={controls}
      readout={readout}
      note="Bấm một ô của ma trận R để thêm hoặc bỏ cặp (a, b): hàng a, cột b. Ở ma trận kết quả, ô viền đậm là cặp mới được thêm."
    >
      <div class="ctrr-hai-ma-tran">
        <BangMaTran M={R} bam={lat} nhan="Ma trận của R" />
        <BangMaTran M={KQ} goc={goc} nhan={`Ma trận của ${tenKQ}`} />
      </div>
    </Demo>
  );
}
