import type { ComponentChildren } from 'preact';
import { useMemo, useRef, useState } from 'preact/hooks';
import { useIdTT } from '../core/useIdTT';
import { BanPhimKyHieu, BO_KY_HIEU, KY_HIEU, Demo, KetQuaCho, KhungCho, Toggle, useHopLeGanNhat } from '../core';
import { Tex } from '../core';
import { parseFormula, truthTable, classify, compare, toTex, LogicError, type Formula, type Env } from './lib/logic';
import './co-so-toan.css';

/** ký hiệu parseFormula nhận (không có ⊕); hội còn viết liền được */
const KY_HIEU_CONG_THUC = BO_KY_HIEU.logic.map((k) => (k === KY_HIEU.hoi ? { ...k, go_tat: '& hoặc viết liền pq' } : k));

/**
 * Bảng chân lí tự sinh.
 *  - Chỉ có cong_thuc: lập bảng với các cột trung gian (công thức con từ trong ra ngoài) và phân loại
 *    hằng đúng / hằng sai / thoả được.
 *  - Có thêm so_sanh: đặt hai công thức A, B cạnh nhau trên cùng các biến, tô các dòng hai cột khác nhau.
 */
export default function BangChanTri({
  cong_thuc = 'p → q',
  so_sanh,
  goi_y = [],
}: {
  cong_thuc?: string;
  so_sanh?: string;
  goi_y?: string[];
}) {
  const [a, setA] = useState(cong_thuc);
  const [b, setB] = useState(so_sanh ?? '');
  const [trungGian, setTrungGian] = useState(true);
  const oA = useRef<HTMLInputElement>(null);
  const oB = useRef<HTMLInputElement>(null);
  const compareMode = so_sanh !== undefined;

  const pa = useParsed(a);
  const pb = useParsed(b);
  // gõ dở: giữ (các) công thức hợp lệ gần nhất, bảng không mất, trang không nhảy
  const { giaTri: hl, dangCho } = useHopLeGanNhat(pa.f && (!compareMode || pb.f) ? { fa: pa.f, fb: pb.f } : null);
  const loi = (pa.error ?? (compareMode ? pb.error : undefined)) || null;
  const khung = (body: ComponentChildren, readout: ComponentChildren) => (
    <Demo
      title={header}
      controls={controls}
      readout={
        <KetQuaCho dang_cho={dangCho} loi={loi} co_hinh_cu={!!hl}>
          {readout}
        </KetQuaCho>
      }
    >
      <KhungCho dang_cho={dangCho} cuon cao_giu_cho="17rem">
        {body ?? <div class="tt-giu-cho" />}
      </KhungCho>
    </Demo>
  );

  const header = compareMode ? 'So sánh hai công thức bằng bảng chân lí' : 'Bảng chân lí tự sinh';
  const controls = (
    <>
      <div class="cst-hang">
        <FormulaInput label={compareMode ? 'Công thức A' : 'Công thức'} value={a} onInput={setA} oRef={oA} />
        {compareMode && <FormulaInput label="Công thức B" value={b} onInput={setB} oRef={oB} />}
      </div>
      <BanPhimKyHieu ky_hieu={KY_HIEU_CONG_THUC} o_nhap={[oA, oB]} nhac_go_tat />
      {goi_y.length > 0 && (
        <div class="cst-goi-y" aria-label="Công thức gợi ý">
          {goi_y.map((g) => (
            <button type="button" key={g} onClick={() => setA(g)}>
              {g}
            </button>
          ))}
        </div>
      )}
      {!compareMode && <Toggle label="Hiện các cột trung gian" checked={trungGian} onChange={setTrungGian} />}
    </>
  );

  if (compareMode) {
    let body = null;
    let readout = null;
    if (hl && hl.fb) {
      const c = compare(hl.fa, hl.fb);
      const diff = c.rows.filter((r) => r.a !== r.b).length;
      body = (
        <Table
          vars={c.vars}
          heads={[toTex(hl.fa), toTex(hl.fb)]}
          rows={c.rows.map((r) => ({ env: r.env, cells: [r.a, r.b], cls: r.a !== r.b ? 'cst-khac' : '' }))}
          kq={[0, 1]}
        />
      );
      readout = c.equivalent ? (
        <p>
          <span class="cst-tot">A ≡ B</span>: hai công thức tương đương (cùng giá trị trên cả {c.rows.length} dòng).
        </p>
      ) : (
        <p>
          <span class="cst-loi">A ≢ B</span>: khác nhau ở {diff} dòng (tô đỏ). Mỗi dòng đó là một phản ví dụ.
        </p>
      );
    }
    return khung(body, readout);
  }

  let body = null;
  let readout = null;
  if (hl) {
    const f = hl.fa;
    const t = truthTable(f);
    const k = classify(f);
    const nTrue = t.rows.filter((r) => r.value).length;
    const shown = trungGian ? t.columns.map((_, i) => i) : [t.columns.length - 1];
    const finalIsVar = t.columns.length === 0;
    body = (
      <Table
        vars={t.vars}
        heads={finalIsVar ? [toTex(f)] : shown.map((i) => t.columns[i].tex)}
        rows={t.rows.map((r) => ({
          env: r.env,
          cells: finalIsVar ? [r.value] : shown.map((i) => r.values[i]),
          cls: r.value ? '' : 'cst-sai',
        }))}
        kq={[finalIsVar ? 0 : shown.length - 1]}
      />
    );
    const ten = { 'hang-dung': 'hằng đúng', 'hang-sai': 'hằng sai', 'thoa-duoc': 'thoả được' }[k];
    readout = (
      <p>
        Công thức <Tex class="cst-tex" tex={toTex(f)} /> là <strong>{ten}</strong>: đúng ở {nTrue}/{t.rows.length} dòng.
        {k === 'hang-dung' && ' Đây là một luật lôgic.'}
        {k === 'thoa-duoc' && ' Các dòng có kết quả 0 được tô đỏ ở cột cuối.'}
      </p>
    );
  }
  return khung(body, readout);
}

function useParsed(src: string): { f?: Formula; error?: string } {
  return useMemo(() => {
    if (!src.trim()) return { error: 'Hãy gõ một công thức.' };
    try {
      return { f: parseFormula(src) };
    } catch (e) {
      if (e instanceof LogicError) return { error: e.message.charAt(0).toUpperCase() + e.message.slice(1) };
      throw e;
    }
  }, [src]);
}

function FormulaInput({ label, value, onInput, oRef }: { label: string; value: string; onInput: (v: string) => void; oRef: { current: HTMLInputElement | null } }) {
  const id = useIdTT('nhap');
  return (
    <div class="cst-nhap">
      <label for={id}>{label}</label>
      <input
        ref={oRef}
        id={id}
        type="text"
        spellcheck={false}
        autocomplete="off"
        value={value}
        onInput={(e) => onInput((e.target as HTMLInputElement).value)}
      />
    </div>
  );
}

function Table({
  vars,
  heads,
  rows,
  kq,
}: {
  vars: string[];
  heads: string[];
  rows: { env: Env; cells: boolean[]; cls: string }[];
  kq: number[];
}) {
  const v = (x: boolean) => (x ? '1' : '0');
  return (
    <div class="cst-cuon">
      <table class="cst-bang">
        <thead>
          <tr>
            {vars.map((x) => (
              <th key={x}>
                <Tex class="cst-tex" tex={x} />
              </th>
            ))}
            {heads.map((h, i) => (
              <th key={i} class={kq.includes(i) ? 'cst-kq' : ''}>
                <Tex class="cst-tex" tex={h} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, j) => (
            <tr key={j} class={r.cls}>
              {vars.map((x) => (
                <td key={x} class={r.env[x] ? '' : 'cst-0'}>
                  {v(r.env[x])}
                </td>
              ))}
              {r.cells.map((c, i) => (
                <td key={i} class={(kq.includes(i) ? 'cst-kq ' : '') + (c ? '' : 'cst-0')}>
                  {v(c)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
