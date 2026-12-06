import { useMemo, useRef, useState } from 'preact/hooks';
import { BanPhimKyHieu, BO_KY_HIEU, KY_HIEU, Demo, KetQuaCho, KhungCho, useHopLeGanNhat } from '../core';
import {
  parse,
  variables,
  evaluate,
  assignments,
  subexpressions,
  format,
  classify,
  canonicalDNF,
  canonicalCNF,
  type Expr,
  type Style,
} from './lib/logic';

const MAX_VARS = 5;

export interface BangChanTriProps {
  /** biểu thức ban đầu */
  bieu_thuc?: string;
  /** có thì bật chế độ so sánh với biểu thức thứ hai */
  so_sanh?: string;
  /** 'logic' (∧ ∨ ¬, dòng 11…1 trước) hoặc 'boole' (xy, x + y, x', dòng 00…0 trước) */
  kieu?: 'logic' | 'boole';
  /** hiện cột trung gian (mặc định có) */
  cot_trung_gian?: boolean;
  /** hiện dạng tuyển/hội chính tắc */
  chinh_tac?: boolean;
  /** các biểu thức gợi ý (nút bấm điền sẵn) */
  goi_y?: string[];
  tieu_de?: string;
}

type Parsed = { ok: true; e: Expr } | { ok: false; msg: string };
function tryParse(s: string): Parsed {
  try {
    const e = parse(s);
    if (variables(e).length > MAX_VARS) return { ok: false, msg: `Tối đa 5 biến (bảng có tối đa 32 dòng).` };
    return { ok: true, e };
  } catch (err) {
    return { ok: false, msg: (err as Error).message };
  }
}

const KY_HIEU_LOGIC = [...BO_KY_HIEU.logic.slice(0, 5), KY_HIEU.tuyenLoaiTru, ...BO_KY_HIEU.logic.slice(5)];

const LOAI: Record<string, string> = { 'hang-dung': 'hằng đúng', 'hang-sai': 'hằng sai', 'thoa-duoc': 'thoả được (không hằng đúng, không hằng sai)' };

export default function BangChanTri({ bieu_thuc = 'p → q', so_sanh, kieu = 'logic', cot_trung_gian = true, chinh_tac = false, goi_y = [], tieu_de }: BangChanTriProps) {
  const [src1, setSrc1] = useState(bieu_thuc);
  const [src2, setSrc2] = useState(so_sanh ?? '');
  const o1 = useRef<HTMLInputElement>(null);
  const o2 = useRef<HTMLInputElement>(null);
  const compare = so_sanh !== undefined;
  const style: Style = kieu === 'boole' ? 'boole' : 'logic';
  const order = kieu === 'boole' ? 'tang' : 'giam';

  const p1 = useMemo(() => tryParse(src1), [src1]);
  const p2 = useMemo(() => (compare ? tryParse(src2) : null), [src2, compare]);

  const tongBien = p1.ok && p2 && p2.ok ? new Set([...variables(p1.e), ...variables(p2.e)]).size : 0;
  // gõ dở: giữ cặp biểu thức hợp lệ gần nhất (bảng không mất, trang không nhảy)
  const { giaTri: hopLe, dangCho } = useHopLeGanNhat(
    p1.ok && (!p2 || p2.ok) && tongBien <= MAX_VARS ? [p1.e, ...(p2 && p2.ok ? [p2.e] : [])] : null,
  );

  const table = useMemo(() => {
    if (!hopLe) return null;
    const exprs = hopLe;
    const vars = [...new Set(exprs.flatMap(variables))].sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
    if (vars.length > MAX_VARS) return null;
    const cols: Expr[] = [];
    if (cot_trung_gian && !compare) cols.push(...subexpressions(exprs[0]!).slice(0, -1));
    const results = exprs;
    const rows = assignments(vars, order).map((env) => ({
      env,
      vals: vars.map((v) => env[v]!),
      mid: cols.map((c) => evaluate(c, env)),
      res: results.map((r) => evaluate(r, env)),
    }));
    return { vars, cols, results, rows };
  }, [hopLe, cot_trung_gian, compare, order]);

  const err = !p1.ok
    ? p1.msg
    : p2 && !p2.ok
      ? p2.msg
      : tongBien > MAX_VARS
        ? `Hai biểu thức có tổng cộng ${tongBien} biến; tối đa 5 biến (bảng có tối đa 32 dòng).`
        : null;
  const b = (x: boolean) => (x ? '1' : '0');

  let readout = null;
  if (table) {
    if (compare) {
      const diff = table.rows.filter((r) => r.res[0] !== r.res[1]);
      readout = diff.length === 0 ? (
        <p class="tt-ok">Hai biểu thức tương đương logic: cột kết quả trùng nhau ở mọi dòng.</p>
      ) : (
        <p class="tt-bad">
          Không tương đương: khác nhau ở {diff.length} dòng, chẳng hạn khi{' '}
          {table.vars.map((v) => `${v} = ${b(diff[0]!.env[v]!)}`).join(', ')}.
        </p>
      );
    } else {
      const loai = classify(table.results[0]!);
      readout = (
        <>
          <p>
            Biểu thức là <strong class={loai === 'hang-dung' ? 'tt-ok' : loai === 'hang-sai' ? 'tt-bad' : ''}>{LOAI[loai]}</strong>.
          </p>
          {chinh_tac && (
            <>
              <p>
                Dạng tuyển chính tắc: <code>{canonicalDNF(table.results[0]!, table.vars).text}</code>
              </p>
              <p>
                Dạng hội chính tắc: <code>{canonicalCNF(table.results[0]!, table.vars).text}</code>
              </p>
            </>
          )}
        </>
      );
    }
  }

  return (
    <Demo
      title={tieu_de ?? (compare ? 'So sánh hai biểu thức bằng bảng chân trị' : 'Bảng chân trị tự sinh')}
      controls={
        <>
          <label class="ctrr-input">
            <span>{compare ? 'Biểu thức thứ nhất' : 'Biểu thức'}</span>
            <input ref={o1} value={src1} spellcheck={false} autocomplete="off" onInput={(e) => setSrc1((e.target as HTMLInputElement).value)} />
          </label>
          {compare && (
            <label class="ctrr-input">
              <span>Biểu thức thứ hai</span>
              <input ref={o2} value={src2} spellcheck={false} autocomplete="off" onInput={(e) => setSrc2((e.target as HTMLInputElement).value)} />
            </label>
          )}
          <BanPhimKyHieu ky_hieu={kieu === 'boole' ? BO_KY_HIEU.boole : KY_HIEU_LOGIC} o_nhap={[o1, o2]} nhac_go_tat />
          {goi_y.length > 0 && (
            <div class="tt-buttons" aria-label="Gợi ý">
              {goi_y.map((g) => (
                <button type="button" key={g} onClick={() => setSrc1(g)}>
                  {g}
                </button>
              ))}
            </div>
          )}
        </>
      }
      readout={
        <KetQuaCho dang_cho={dangCho} loi={err} co_hinh_cu={!!table}>
          {readout}
        </KetQuaCho>
      }
      note={kieu === 'boole' ? 'Dòng xếp theo thứ tự từ tối tiểu 0, 1, 2, …' : undefined}
    >
      <KhungCho dang_cho={dangCho} cuon cao_giu_cho="17rem">
      {table ? (
        <div class="ctrr-scroll">
          <table class="ctrr-bang">
            <thead>
              <tr>
                {table.vars.map((v) => (
                  <th key={v} class="bien">{v}</th>
                ))}
                {table.cols.map((c, i) => (
                  <th key={i}>{format(c, style)}</th>
                ))}
                {table.results.map((r, i) => (
                  <th key={`r${i}`} class="ket-qua">{format(r, style)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((r, i) => (
                <tr key={i} class={compare && r.res[0] !== r.res[1] ? 'khac' : undefined}>
                  {r.vals.map((v, j) => (
                    <td key={j} class="bien">{b(v)}</td>
                  ))}
                  {r.mid.map((v, j) => (
                    <td key={`m${j}`} class={v ? 'dung' : 'sai'}>{b(v)}</td>
                  ))}
                  {r.res.map((v, j) => (
                    <td key={`r${j}`} class={`ket-qua ${v ? 'dung' : 'sai'}`}>{b(v)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div class="tt-giu-cho" />
      )}
      </KhungCho>
    </Demo>
  );
}
