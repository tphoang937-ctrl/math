import { useMemo, useRef, useState } from 'preact/hooks';
import { useIdTT } from '../core/useIdTT';
import { BanPhimKyHieu, BO_KY_HIEU, Demo, KetQuaCho, KhungCho, Select, Toggle, NumberInput, useHopLeGanNhat } from '../core';
import { Tex } from '../core';
import {
  range,
  truthSet,
  quantify,
  nested,
  compilePredicate,
  MENH_DE_MOT_BIEN,
  MENH_DE_HAI_BIEN,
  type Pred1,
  type Quant,
} from './lib/luong-tu';
import './co-so-toan.css';

const so = (x: number) => (x < 0 ? `−${-x}` : String(x));
const KY_HIEU: Record<Quant, string> = { forall: '\\forall', exists: '\\exists' };
const DOI: Record<Quant, Quant> = { forall: 'exists', exists: 'forall' };
const QUANT_OPTS: { value: Quant; label: string }[] = [
  { value: 'forall', label: '∀ (với mọi)' },
  { value: 'exists', label: '∃ (tồn tại)' },
];
const MAX_DIEM = 61;

/**
 * Miền đúng của hàm mệnh đề trên một đoạn số nguyên và giá trị chân lí của mệnh đề có lượng từ.
 *  - che_do "mot-bien": các điểm của miền đúng sáng lên; ∀/∃ kèm phản ví dụ / nhân chứng; lấy phủ định.
 *  - che_do "hai-bien": lưới (x, y); lượng từ lồng nhau, đổi thứ tự lượng từ.
 */
export default function MienDung({
  che_do = 'mot-bien',
  menh_de,
  bieu_thuc = 'x^2 - 3*x + 2 == 0',
  tu = -5,
  den = 5,
  luong_tu = 'forall',
}: {
  che_do?: 'mot-bien' | 'hai-bien';
  menh_de?: string;
  bieu_thuc?: string;
  tu?: number;
  den?: number;
  luong_tu?: Quant;
}) {
  return che_do === 'hai-bien' ? (
    <HaiBien menh_de={menh_de ?? 'tong-bang-0'} tu={tu} den={den} />
  ) : (
    <MotBien menh_de={menh_de ?? 'binh-phuong-nho'} bieu_thuc={bieu_thuc} tu={tu} den={den} luong_tu={luong_tu} />
  );
}

function MienSo({ a, b, setA, setB }: { a: number; b: number; setA: (v: number) => void; setB: (v: number) => void }) {
  return (
    <>
      <NumberInput label="Miền: từ" value={a} step={1} onChange={(v) => setA(Math.round(Math.min(v, b)))} />
      <NumberInput label="đến" value={b} step={1} onChange={(v) => setB(Math.round(Math.max(v, a)))} />
    </>
  );
}

function MotBien(props: { menh_de: string; bieu_thuc: string; tu: number; den: number; luong_tu: Quant }) {
  const [id, setId] = useState(props.menh_de);
  const [src, setSrc] = useState(props.bieu_thuc);
  const [a, setA] = useState(props.tu);
  const [b, setB] = useState(props.den);
  const [q, setQ] = useState<Quant>(props.luong_tu);
  const [neg, setNeg] = useState(false);
  const inputId = useIdTT('nhap');
  const oNhap = useRef<HTMLInputElement>(null);

  const custom = id === 'tu-nhap';
  const parsed = useMemo((): { p?: Pred1; tex?: string; error?: string } => {
    if (!custom) {
      const m = MENH_DE_MOT_BIEN.find((x) => x.id === id) ?? MENH_DE_MOT_BIEN[0];
      return { p: m.test, tex: m.tex };
    }
    try {
      return { p: compilePredicate(src), tex: `\\text{“${src.replace(/[{}\\]/g, '')}”}` };
    } catch (e) {
      return { error: `Không đọc được biểu thức: ${(e as Error).message}` };
    }
  }, [id, src, custom]);

  const hi = Math.min(b, a + MAX_DIEM - 1);
  const D = range(a, hi);
  const options = [...MENH_DE_MOT_BIEN.map((m) => ({ value: m.id, label: texToLabel(m.tex) })), { value: 'tu-nhap', label: 'Tự nhập…' }];

  const controls = (
    <>
      <div class="cst-hang">
        <Select label="Hàm mệnh đề P(x)" value={id} options={options} onChange={setId} />
        {custom && (
          <div class="cst-nhap">
            <label for={inputId}>P(x) =</label>
            <input ref={oNhap} id={inputId} type="text" spellcheck={false} value={src} onInput={(e) => setSrc((e.target as HTMLInputElement).value)} />
          </div>
        )}
      </div>
      {custom && <BanPhimKyHieu ky_hieu={BO_KY_HIEU.dieuKien} o_nhap={oNhap} />}
      <div class="cst-hang">
        <MienSo a={a} b={b} setA={setA} setB={setB} />
        <Select<Quant> label="Lượng từ" value={q} options={QUANT_OPTS} onChange={setQ} />
        <Toggle label="Lấy phủ định" checked={neg} onChange={setNeg} />
      </div>
      {custom && <p class="tt-note">Viết phép nhân bằng *; mod(x, m) là số dư.</p>}
    </>
  );

  // gõ dở P(x): giữ hàm mệnh đề hợp lệ gần nhất (miền đúng không mất, trang không nhảy)
  const { giaTri: hl, dangCho } = useHopLeGanNhat(parsed.p ? { p: parsed.p, tex: parsed.tex ?? '' } : null);
  const p0 = hl?.p ?? (() => false);
  const P = neg ? (x: number) => !p0(x) : p0;
  const qq = neg ? DOI[q] : q;
  const r = quantify(qq, P, D);
  const E = new Set(truthSet(P, D));
  const Ptex = neg ? `\\overline{P(x)}` : 'P(x)';
  const dom = `x \\in \\{${so(a).replace('−', '-')}, \\ldots, ${so(hi).replace('−', '-')}\\}`;
  const stmt = `${KY_HIEU[qq]} ${dom}: ${Ptex}`;

  let why: string;
  if (qq === 'forall') why = r.value ? 'mọi điểm của miền đều thuộc miền đúng' : `phản ví dụ x = ${so(r.at!)}`;
  else why = r.value ? `nhân chứng x = ${so(r.at!)}` : 'miền đúng rỗng';

  return (
    <Demo
      title="Miền đúng và lượng từ"
      controls={controls}
      readout={
        <KetQuaCho dang_cho={dangCho} loi={parsed.error} co_hinh_cu={!!hl}>
          <p>
            <Tex class="cst-tex" tex={`P(x):\\ ${hl?.tex ?? ''}`} />
            {neg && (
              <>
                {' '}— phủ định của <Tex class="cst-tex" tex={`${KY_HIEU[q]} x, P(x)`} /> là <Tex class="cst-tex" tex={`${KY_HIEU[qq]} x, \\overline{P(x)}`} />
              </>
            )}
          </p>
          <p>
            Miền đúng của <Tex class="cst-tex" tex={Ptex} /> có {E.size}/{D.length} phần tử. Mệnh đề <Tex class="cst-tex" tex={stmt} /> là{' '}
            <strong class={r.value ? 'cst-tot' : 'cst-loi'}>{r.value ? 'ĐÚNG' : 'SAI'}</strong>: {why}.
          </p>
          {b > hi && <p class="tt-note">Chỉ vẽ {MAX_DIEM} điểm đầu của miền.</p>}
        </KetQuaCho>
      }
    >
      <KhungCho dang_cho={dangCho}>
      <div class="cst-truc" role="img" aria-label="Các điểm của miền, điểm thuộc miền đúng được tô">
        {D.map((x) => (
          <span key={x} class={`cst-diem${E.has(x) ? ' cst-dung' : ''}${r.at === x ? ' cst-nhan' : ''}`} title={`x = ${so(x)}`}>
            {so(x)}
          </span>
        ))}
      </div>
      </KhungCho>
    </Demo>
  );
}

function HaiBien(props: { menh_de: string; tu: number; den: number }) {
  const [id, setId] = useState(props.menh_de);
  const [a, setA] = useState(props.tu);
  const [b, setB] = useState(props.den);
  const [qx, setQx] = useState<Quant>('forall');
  const [qy, setQy] = useState<Quant>('exists');
  const [swap, setSwap] = useState(false);

  const m = MENH_DE_HAI_BIEN.find((x) => x.id === id) ?? MENH_DE_HAI_BIEN[0];
  const hi = Math.min(b, a + 12);
  const D = range(a, hi);
  const r = swap ? nested((y, x) => m.test(x, y), D, D, qy, qx) : nested(m.test, D, D, qx, qy);
  const outerName = swap ? 'y' : 'x';
  const innerName = swap ? 'x' : 'y';
  const rowOf = new Map(r.rows.map((row) => [row.x, row]));
  const stmt = swap
    ? `${KY_HIEU[qy]} y\\, ${KY_HIEU[qx]} x:\\ ${m.tex}`
    : `${KY_HIEU[qx]} x\\, ${KY_HIEU[qy]} y:\\ ${m.tex}`;
  const ys = [...D].reverse();

  let why: string;
  const qOuter = swap ? qy : qx;
  if (qOuter === 'forall')
    why = r.value ? `với mỗi ${outerName}, mệnh đề bên trong đều đúng` : `với ${outerName} = ${so(r.at!)} mệnh đề bên trong sai`;
  else why = r.value ? `chọn ${outerName} = ${so(r.at!)} thì mệnh đề bên trong đúng` : `không ${outerName} nào làm mệnh đề bên trong đúng`;

  const mark = (v: number) => {
    const row = rowOf.get(v)!;
    return <span class={row.value ? 'cst-tot' : 'cst-loi'}>{row.value ? '✓' : '✗'}</span>;
  };

  return (
    <Demo
      title="Lượng từ lồng nhau trên lưới (x, y)"
      controls={
        <>
          <div class="cst-hang">
            <Select
              label="P(x, y)"
              value={id}
              options={MENH_DE_HAI_BIEN.map((x) => ({ value: x.id, label: texToLabel(x.tex) }))}
              onChange={setId}
            />
            <MienSo a={a} b={b} setA={setA} setB={setB} />
          </div>
          <div class="cst-hang">
            <Select<Quant> label="Lượng từ theo x" value={qx} options={QUANT_OPTS} onChange={setQx} />
            <Select<Quant> label="Lượng từ theo y" value={qy} options={QUANT_OPTS} onChange={setQy} />
            <Toggle label="Đổi thứ tự: lượng từ theo y đứng trước" checked={swap} onChange={setSwap} />
          </div>
        </>
      }
      readout={
        <p>
          Mệnh đề <Tex class="cst-tex" tex={stmt} /> là <strong class={r.value ? 'cst-tot' : 'cst-loi'}>{r.value ? 'ĐÚNG' : 'SAI'}</strong>: {why}. Dấu ✓/✗
          cạnh mỗi {outerName} cho biết mệnh đề theo {innerName} (với {outerName} cố định) đúng hay sai.
        </p>
      }
    >
      <div class="cst-cuon">
        <table class="cst-luoi">
          <tbody>
            {ys.map((y) => (
              <tr key={y}>
                <th scope="row">y = {so(y)}</th>
                {D.map((x) => (
                  <td key={x} class={`cst-o${m.test(x, y) ? ' cst-dung' : ''}`} title={`(${so(x)}, ${so(y)})`} />
                ))}
                {swap && <td class="cst-dau">{mark(y)}</td>}
              </tr>
            ))}
            <tr>
              <th />
              {D.map((x) => (
                <th key={x} scope="col">
                  {so(x)}
                </th>
              ))}
            </tr>
            {!swap && (
              <tr>
                <th />
                {D.map((x) => (
                  <td key={x} class="cst-dau">
                    {mark(x)}
                  </td>
                ))}
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Demo>
  );
}

/** Nhãn chữ thường cho ô chọn (không render KaTeX trong <option>). */
function texToLabel(tex: string): string {
  return tex
    .replace(/\\text\{([^}]*)\}/g, '$1')
    .replace(/\\le/g, '≤')
    .replace(/\\ge/g, '≥')
    .replace(/\\mid/g, '|')
    .replace(/\^2/g, '²')
    .replace(/\s+/g, ' ')
    .trim();
}
