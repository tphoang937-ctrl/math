import { useMemo, useRef, useState } from 'preact/hooks';
import { useIdTT } from '../core/useIdTT';
import { BanPhimKyHieu, BO_KY_HIEU, Demo, KetQuaCho, KhungCho, Tex, useHopLeGanNhat } from '../core';
import { bu, docTap, giao, hieu, hop, texTap, vietTap, type TapSo } from './lib/khoang';
import './co-so-toan.css';

export type PhepKhoang = 'hop' | 'giao' | 'hieu' | 'hieu-ba' | 'bu-a';

export interface TrucSoKhoangProps {
  /** bất phương trình theo x ("x^2 - 7*x < 0", "|x| <= 3") hoặc tập viết bằng khoảng ("[−3, 0] ∪ (2, +∞)") */
  a?: string;
  b?: string;
  phep?: PhepKhoang;
  /** cặp tập gợi ý, bấm để nạp */
  vi_du?: { a: string; b: string }[];
}

const PHEP: { id: PhepKhoang; nhan: string; tex: string; tinh: (A: TapSo, B: TapSo) => TapSo }[] = [
  { id: 'hop', nhan: 'A ∪ B', tex: 'A \\cup B', tinh: hop },
  { id: 'giao', nhan: 'A ∩ B', tex: 'A \\cap B', tinh: giao },
  { id: 'hieu', nhan: 'A \\ B', tex: 'A \\setminus B', tinh: hieu },
  { id: 'hieu-ba', nhan: 'B \\ A', tex: 'B \\setminus A', tinh: (A, B) => hieu(B, A) },
  { id: 'bu-a', nhan: 'Phần bù của A', tex: 'C_{\\mathbb R} A', tinh: (A) => bu(A) },
];

function thu(s: string): { S: TapSo } | { loi: string } {
  try {
    return { S: docTap(s) };
  } catch (e) {
    return { loi: (e as Error).message };
  }
}

const W = 340;
const X0 = 22;
const X1 = W - 14;
const HANG = 48;

function HangTruc({ S, ten, y, sx, kq }: { S: TapSo; ten: string; y: number; sx: (v: number) => number; kq?: boolean }) {
  const toaDo = (v: number) => (v === -Infinity ? X0 - 6 : v === Infinity ? X1 + 6 : sx(v));
  return (
    <g data-hang={kq ? 'kq' : ten} data-tap={vietTap(S)} class={kq ? 'cst-truc-kq' : ''}>
      <text x={X0 - 10} y={y - 11} class="cst-ten-hang">
        {ten}
      </text>
      <line x1={X0 - 8} x2={X1 + 8} y1={y} y2={y} class="cst-truc-nen" />
      {S.map((k, i) => {
        const xa = toaDo(k.a.v);
        const xb = toaDo(k.b.v);
        return (
          <g key={i}>
            {k.a.v !== k.b.v && <line x1={xa} x2={xb} y1={y} y2={y} class="cst-doan" />}
            {k.a.v === -Infinity && <path d={`M${X0 - 10},${y} l8,-5 v10 z`} class="cst-mui" />}
            {k.b.v === Infinity && <path d={`M${X1 + 10},${y} l-8,-5 v10 z`} class="cst-mui" />}
            {Number.isFinite(k.a.v) && <circle cx={xa} cy={y} r="5" class={`cst-mut ${k.dongA ? 'cst-dong' : 'cst-mo'}`} />}
            {Number.isFinite(k.b.v) && k.b.v !== k.a.v && <circle cx={xb} cy={y} r="5" class={`cst-mut ${k.dongB ? 'cst-dong' : 'cst-mo'}`} />}
          </g>
        );
      })}
    </g>
  );
}

/** Tập nghiệm bất phương trình (hoặc tập viết bằng khoảng) trên trục số và các phép toán hợp, giao, hiệu, phần bù. */
export default function TrucSoKhoang({ a = 'x^2 - 1 < 0', b = 'x^2 - 2*x <= 0', phep = 'giao', vi_du = [] }: TrucSoKhoangProps) {
  const [sa, setSa] = useState(a);
  const [sb, setSb] = useState(b);
  const [p, setP] = useState<PhepKhoang>(phep);
  const idA = useIdTT('tap-a');
  const idB = useIdTT('tap-b');
  const oA = useRef<HTMLInputElement>(null);
  const oB = useRef<HTMLInputElement>(null);
  const ra = useMemo(() => thu(sa), [sa]);
  const rb = useMemo(() => thu(sb), [sb]);
  const ph = PHEP.find((x) => x.id === p)!;
  const loi = 'loi' in ra ? `Tập A: ${ra.loi}` : 'loi' in rb ? `Tập B: ${rb.loi}` : null;
  // gõ dở: giữ tập hợp lệ gần nhất của từng ô (trục số không mất, trang không nhảy)
  const hA = useHopLeGanNhat('S' in ra ? ra.S : null);
  const hB = useHopLeGanNhat('S' in rb ? rb.S : null);
  const dangCho = hA.dangCho || hB.dangCho;

  const controls = (
    <>
      <div class="cst-hang">
        <div class="cst-nhap">
          <label for={idA}>Tập A</label>
          <input ref={oA} id={idA} type="text" spellcheck={false} autocomplete="off" value={sa} onInput={(e) => setSa((e.target as HTMLInputElement).value)} />
        </div>
        <div class="cst-nhap">
          <label for={idB}>Tập B</label>
          <input ref={oB} id={idB} type="text" spellcheck={false} autocomplete="off" value={sb} onInput={(e) => setSb((e.target as HTMLInputElement).value)} />
        </div>
      </div>
      <BanPhimKyHieu ky_hieu={BO_KY_HIEU.khoang} o_nhap={[oA, oB]} nhan="Chèn ký hiệu vào ô đang chọn" />
      <div class="cst-goi-y" role="group" aria-label="Phép toán">
        {PHEP.map((x) => (
          <button type="button" key={x.id} class="cst-nut" aria-pressed={x.id === p} onClick={() => setP(x.id)}>
            {x.nhan}
          </button>
        ))}
      </div>
      {vi_du.length > 0 && (
        <div class="cst-goi-y" role="group" aria-label="Ví dụ">
          {vi_du.map((v) => (
            <button
              type="button"
              key={v.a + v.b}
              onClick={() => {
                setSa(v.a);
                setSb(v.b);
              }}
            >
              A: {v.a}; B: {v.b}
            </button>
          ))}
        </div>
      )}
    </>
  );

  const A = hA.giaTri ?? [];
  const B = hB.giaTri ?? [];
  const K = ph.tinh(A, B);
  const huuHan = [...A, ...B].flatMap((k) => [k.a.v, k.b.v]).filter(Number.isFinite);
  let lo = huuHan.length ? Math.min(...huuHan) : -5;
  let hi = huuHan.length ? Math.max(...huuHan) : 5;
  if (hi - lo < 2) {
    lo -= 1;
    hi += 1;
  }
  const pad = (hi - lo) * 0.14;
  const sx = (v: number) => X0 + ((v - (lo - pad)) / (hi - lo + 2 * pad)) * (X1 - X0);
  // nhãn các đầu mút hữu hạn, bỏ nhãn chồng nhau
  const mocs = new Map<number, string>();
  for (const k of [...A, ...B]) for (const m of [k.a, k.b]) if (Number.isFinite(m.v) && !mocs.has(m.v)) mocs.set(m.v, m.chu);
  const nhan: { v: number; chu: string }[] = [];
  for (const [v, chu] of [...mocs].sort((x, y) => x[0] - y[0])) {
    const last = nhan[nhan.length - 1];
    if (!last || sx(v) - sx(last.v) >= 22) nhan.push({ v, chu });
  }
  const H = 3 * HANG + 34;

  return (
    <Demo
      title="Tập số trên trục số"
      controls={controls}
      readout={
        <KetQuaCho dang_cho={dangCho} loi={loi} co_hinh_cu={!!hA.giaTri && !!hB.giaTri}>
          <p>
            <Tex class="cst-tex" tex={`A = ${texTap(A)}`} />, <Tex class="cst-tex" tex={`B = ${texTap(B)}`} />
          </p>
          <p data-ket-qua={vietTap(K)}>
            <Tex class="cst-tex" tex={`${ph.tex} = ${texTap(K)}`} />
          </p>
        </KetQuaCho>
      }
      note="Nhập bất phương trình theo x (x^2 - 7*x < 0, |x - 1| >= 2, dùng * cho phép nhân) hoặc tập viết bằng khoảng ([−3, 0] ∪ (2, +∞), {1}, R). Chấm đặc: đầu mút thuộc tập; chấm rỗng: không thuộc."
    >
      <KhungCho dang_cho={dangCho}>
      <div class="cst-cuon">
        <svg class="cst-truc-so" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`A = ${vietTap(A)}, B = ${vietTap(B)}, ${ph.nhan} = ${vietTap(K)}`}>
          {nhan.map((m) => (
            <g key={m.v}>
              <line x1={sx(m.v)} x2={sx(m.v)} y1={10} y2={3 * HANG + 6} class="cst-gioi" />
              <text x={sx(m.v)} y={3 * HANG + 22} class="cst-nhan-moc">
                {m.chu}
              </text>
            </g>
          ))}
          <HangTruc S={A} ten="A" y={HANG - 18} sx={sx} />
          <HangTruc S={B} ten="B" y={2 * HANG - 18} sx={sx} />
          <HangTruc S={K} ten={ph.nhan} y={3 * HANG - 18} sx={sx} kq />
        </svg>
      </div>
      </KhungCho>
    </Demo>
  );
}
