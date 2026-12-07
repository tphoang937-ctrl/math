import { useMemo, useRef, useState } from "preact/hooks";
import { useIdTT } from "../core/useIdTT";
import {
  BanPhimKyHieu,
  Demo,
  KetQuaCho,
  KhungCho,
  KY_HIEU,
  Select,
  Tex,
  useHopLeGanNhat,
  type KyHieu,
} from "../core";
import { tang } from "../co-so-toan/lib/quan-he";
import {
  THU_TU,
  docPhanTu,
  hasse,
  phanTichThuTu,
  tenPhanTu,
  type PhanTu,
  type ThuTu,
} from "./lib/thu-tu-cap";

export interface HasseThuTuProps {
  /** id quan hệ: chia-het | tich | le-chia | tu-dien */
  thu_tu?: ThuTu["id"];
  /** tập A, ví dụ "4, 6, 8, 12" hoặc "(1, 2), (3, 4)" */
  phan_tu?: string;
}

const MAU: Record<ThuTu["id"], string> = {
  "chia-het": "4, 6, 8, 12",
  tich: "(3, 5), (6, 4), (9, 15), (12, 20)",
  "le-chia": "(1, 2), (3, 4), (2, 3), (2, 5), (4, 8), (3, 16)",
  "tu-dien": "(2, 1), (1, 9), (2, 0), (1, 3)",
};

/** ký hiệu cho tập các cặp (a, b); tập số chỉ gồm chữ số và dấu phẩy nên không cần nút */
const KY_HIEU_CAP: KyHieu[] = [
  KY_HIEU.moNgoac,
  KY_HIEU.dongNgoac,
  { nhan: ",", chen: ", ", ten: "Chèn dấu phẩy" },
  KY_HIEU.tru,
];

const ds = (A: PhanTu[], I: number[]) =>
  I.map((i) => tenPhanTu(A[i]!)).join(", ");

/** Biểu đồ Hasse của một tập hữu hạn A theo một quan hệ thứ tự quen thuộc; phần tử đặc biệt trong A, sup và inf trong tập nền. */
export default function HasseThuTu({
  thu_tu = "chia-het",
  phan_tu,
}: HasseThuTuProps) {
  const [id, setId] = useState<ThuTu["id"]>(thu_tu);
  const [src, setSrc] = useState(phan_tu ?? MAU[thu_tu]);
  const inputId = useIdTT("nhap");
  const t = THU_TU.find((x) => x.id === id)!;
  const doc = useMemo(() => docPhanTu(src, t.kieu, t.id), [src, t.kieu, t.id]);
  const oNhap = useRef<HTMLInputElement>(null);
  // gõ dở tập A: giữ tập hợp lệ gần nhất (biểu đồ không mất, trang không nhảy); tập đó phải hợp lệ cho đúng quan hệ đang chọn
  const giu = useHopLeGanNhat(doc.ds ? { ds: doc.ds, kieu: t.kieu, id: t.id } : null);
  const hl = giu.giaTri && giu.giaTri.kieu === t.kieu && giu.giaTri.id === t.id ? giu.giaTri.ds : null;
  const dangCho = giu.dangCho;

  const doiThuTu = (v: ThuTu["id"]) => {
    const moi = THU_TU.find((x) => x.id === v)!;
    if (moi.kieu !== t.kieu) setSrc(MAU[v]);
    setId(v);
  };

  const controls = (
    <>
      <div class="ctrr-hang">
        <Select
          label="Quan hệ"
          value={id}
          options={THU_TU.map((x) => ({
            value: x.id,
            label: `${x.id === "chia-het" ? "a | b trên ℕ*" : x.id === "tich" ? "(a ≤ c và b ≤ d) trên ℤ²" : x.id === "le-chia" ? "(a ≤ c và b | d) trên ℕ*²" : "từ điển trên ℤ²"}`,
          }))}
          onChange={doiThuTu}
        />
      </div>
      <div class="ctrr-input">
        <label for={inputId}>Tập A (cách nhau bằng dấu phẩy)</label>
        <input
          ref={oNhap}
          id={inputId}
          type="text"
          spellcheck={false}
          value={src}
          onInput={(e) => setSrc((e.target as HTMLInputElement).value)}
        />
      </div>
      {t.kieu === "cap" && <BanPhimKyHieu ky_hieu={KY_HIEU_CAP} o_nhap={oNhap} />}
    </>
  );

  if (!hl) {
    return (
      <Demo
        title="Biểu đồ Hasse, sup và inf"
        controls={controls}
        readout={<KetQuaCho dang_cho={dangCho} loi={doc.loi} />}
      >
        <KhungCho dang_cho={dangCho} cao_giu_cho="10rem">
          <div class="tt-giu-cho" />
        </KhungCho>
      </Demo>
    );
  }
  const A = hl;
  const P = {
    nhan: A.map(tenPhanTu),
    le: (i: number, j: number) => t.le(A[i]!, A[j]!),
  };
  const canh = hasse(id, A);
  const tg = tang(P);
  const soTang = Math.max(...tg) + 1;
  const theoTang: number[][] = Array.from({ length: soTang }, () => []);
  tg.forEach((k, i) => theoTang[k]!.push(i));
  const W = 360;
  const H = Math.max(140, soTang * 74 + 30);
  const pos = A.map((_, i) => {
    const hang = theoTang[tg[i]!]!;
    const vt = hang.indexOf(i);
    return { x: ((vt + 1) * W) / (hang.length + 1), y: H - 30 - tg[i]! * 74 };
  });
  const r = phanTichThuTu(id, A);
  const tenSup = tenPhanTu(r.sup);
  const tenInf = tenPhanTu(r.inf);
  const trongA = (x: PhanTu) => A.some((a) => a.join(",") === x.join(","));

  const readout = (
    <div data-testid="hasse-ket-qua">
      <p>
        Quan hệ: <Tex tex={t.tex} /> trên {t.nen}.
      </p>
      <ul>
        <li>
          {r.lonNhat !== undefined
            ? `Phần tử lớn nhất: ${tenPhanTu(A[r.lonNhat]!)}`
            : "A không có phần tử lớn nhất"}
        </li>
        <li>
          {r.nhoNhat !== undefined
            ? `Phần tử nhỏ nhất: ${tenPhanTu(A[r.nhoNhat]!)}`
            : "A không có phần tử nhỏ nhất"}
        </li>
        <li>Các phần tử tối đại: {ds(A, r.toiDai)}</li>
        <li>Các phần tử tối tiểu: {ds(A, r.toiTieu)}</li>
        <li>
          sup A = {tenSup}{" "}
          {trongA(r.sup)
            ? "(thuộc A, nên cũng là phần tử lớn nhất của A)"
            : `(không thuộc A; ${t.cachTinh})`}
        </li>
        <li>
          inf A = {tenInf}{" "}
          {trongA(r.inf)
            ? "(thuộc A, nên cũng là phần tử nhỏ nhất của A)"
            : "(không thuộc A)"}
        </li>
      </ul>
      <p>
        {r.toanPhan
          ? "Mọi cặp phần tử của A đều so sánh được: A là một xích (thứ tự hạn chế trên A là toàn phần)."
          : `Có cặp không so sánh được, ví dụ ${tenPhanTu(A[r.khongSoSanh[0]![0]]!)} và ${tenPhanTu(A[r.khongSoSanh[0]![1]]!)}: thứ tự này không toàn phần.`}
      </p>
    </div>
  );

  return (
    <Demo
      title="Biểu đồ Hasse, sup và inf"
      controls={controls}
      readout={
        <KetQuaCho dang_cho={dangCho} loi={doc.loi} co_hinh_cu>
          {readout}
        </KetQuaCho>
      }
      note="Phần tử nhỏ hơn nằm thấp hơn; chỉ vẽ cạnh giữa hai phần tử kề nhau (không có phần tử nào ở giữa), bỏ khuyên và cạnh suy ra được nhờ bắc cầu. Viền đậm: tối đại; nền tô: tối tiểu."
    >
      <KhungCho dang_cho={dangCho} cao_giu_cho="10rem">
      <svg
        class="ctrr-svg ctrr-hasse"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="Biểu đồ Hasse của A"
      >
        {canh.map(([i, j]) => (
          <line
            key={`${i}-${j}`}
            data-canh=""
            x1={pos[i]!.x}
            y1={pos[i]!.y}
            x2={pos[j]!.x}
            y2={pos[j]!.y}
            class="canh"
          />
        ))}
        {A.map((x, i) => {
          const w = tenPhanTu(x).length * 8 + 16;
          return (
            <g
              key={i}
              data-nut=""
              class={`nut${r.toiDai.includes(i) ? " toi-dai" : ""}${r.toiTieu.includes(i) ? " toi-tieu" : ""}`}
            >
              <rect
                x={pos[i]!.x - w / 2}
                y={pos[i]!.y - 13}
                width={w}
                height={26}
                rx={13}
              />
              <text x={pos[i]!.x} y={pos[i]!.y + 5} text-anchor="middle">
                {tenPhanTu(x)}
              </text>
            </g>
          );
        })}
      </svg>
      </KhungCho>
    </Demo>
  );
}
