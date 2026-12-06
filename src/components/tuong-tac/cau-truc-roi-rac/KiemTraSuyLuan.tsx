import { useMemo, useRef, useState } from 'preact/hooks';
import { BanPhimKyHieu, BO_KY_HIEU, Demo, KetQuaCho, KhungCho, Toggle, useHopLeGanNhat } from '../core';
import { assignments, evaluate, format, parse, variables, type Expr } from './lib/logic';

export interface KiemTraSuyLuanProps {
  tien_de?: string[];
  ket_luan?: string;
  tieu_de?: string;
}

const MAX_VARS = 5;

export default function KiemTraSuyLuan({ tien_de = ['p → q', 'p'], ket_luan = 'q', tieu_de }: KiemTraSuyLuanProps) {
  const [src, setSrc] = useState(tien_de.join('\n'));
  const [kl, setKl] = useState(ket_luan);
  const [chiHien, setChiHien] = useState(false);
  const oTienDe = useRef<HTMLTextAreaElement>(null);
  const oKetLuan = useRef<HTMLInputElement>(null);

  const res = useMemo(() => {
    try {
      const prem: Expr[] = src
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => parse(s));
      if (prem.length === 0) return { err: 'Cần ít nhất một tiền đề.' };
      const c = parse(kl);
      const vars = [...new Set([...prem.flatMap(variables), ...variables(c)])].sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
      if (vars.length > MAX_VARS) return { err: 'Tối đa 5 biến (32 dòng).' };
      const rows = assignments(vars).map((env) => {
        const p = prem.map((e) => evaluate(e, env));
        const k = evaluate(c, env);
        const all = p.every(Boolean);
        return { env, p, k, all, phan: all && !k };
      });
      return { prem, c, vars, rows };
    } catch (e) {
      return { err: (e as Error).message };
    }
  }, [src, kl]);
  // gõ dở: giữ bảng của suy luận hợp lệ gần nhất
  const { giaTri: hl, dangCho } = useHopLeGanNhat('err' in res ? null : res);

  const b = (x: boolean) => (x ? '1' : '0');
  /** in biểu thức, thêm ngoặc khi nó không phải biến, hằng hay phủ định của biến */
  const boc = (e: Expr) => (e.k === 'var' || e.k === 'const' || (e.k === 'not' && e.a.k === 'var') ? format(e) : `(${format(e)})`);
  let readout = null;
  if (hl) {
    const res = hl;
    const pv = res.rows.filter((r) => r.phan);
    readout = !res.rows.some((r) => r.all) ? (
      <p class="tt-ok" data-testid="ket-qua-suy-luan">
        Suy luận hợp lệ (hiển nhiên): không có dòng nào mà các tiền đề cùng đúng, tức các tiền đề mâu thuẫn nhau, nên không thể có phản ví dụ. Tức là {res.prem.map(boc).join(' ∧ ')} là hằng sai.
      </p>
    ) :
      pv.length === 0 ? (
        <p class="tt-ok" data-testid="ket-qua-suy-luan">
          Suy luận hợp lệ: ở mọi dòng (tô xanh) mà các tiền đề cùng đúng, kết luận cũng đúng. Tức là {res.prem.map(boc).join(' ∧ ')} → {boc(res.c)} là hằng đúng.
        </p>
      ) : (
        <p class="tt-bad" data-testid="ket-qua-suy-luan">
          Suy luận không hợp lệ: có {pv.length} dòng (tô đỏ) các tiền đề cùng đúng nhưng kết luận sai, chẳng hạn {res.vars.map((v) => `${v} = ${b(pv[0]!.env[v]!)}`).join(', ')}.
        </p>
      );
  }

  return (
    <Demo
      title={tieu_de ?? 'Kiểm tra một suy luận bằng bảng chân trị'}
      controls={
        <>
          <label class="ctrr-input">
            <span>Tiền đề (mỗi dòng một tiền đề)</span>
            <textarea ref={oTienDe} rows={4} value={src} spellcheck={false} onInput={(e) => setSrc((e.target as HTMLTextAreaElement).value)} />
          </label>
          <div>
            <label class="ctrr-input">
              <span>Kết luận</span>
              <input ref={oKetLuan} value={kl} spellcheck={false} autocomplete="off" onInput={(e) => setKl((e.target as HTMLInputElement).value)} />
            </label>
            <Toggle label="Chỉ hiện các dòng mọi tiền đề cùng đúng" checked={chiHien} onChange={setChiHien} />
          </div>
          <BanPhimKyHieu ky_hieu={BO_KY_HIEU.logic} o_nhap={[oTienDe, oKetLuan]} nhan="Chèn ký hiệu vào ô đang chọn" nhac_go_tat />
        </>
      }
      readout={
        <KetQuaCho dang_cho={dangCho} loi={'err' in res ? res.err : null} co_hinh_cu={!!hl}>
          {readout}
        </KetQuaCho>
      }
      note="Suy luận đúng đắn khi không có dòng nào tiền đề đều đúng mà kết luận sai."
    >
      <KhungCho dang_cho={dangCho} cuon cao_giu_cho="17rem">
      {!hl ? (
        <div class="tt-giu-cho" />
      ) : (
        <div class="ctrr-scroll">
          <table class="ctrr-bang">
            <thead>
              <tr>
                {hl.vars.map((v) => (
                  <th key={v} class="bien">{v}</th>
                ))}
                {hl.prem.map((e, i) => (
                  <th key={i}>{format(e)}</th>
                ))}
                <th class="ket-qua">∴ {format(hl.c)}</th>
              </tr>
            </thead>
            <tbody>
              {hl.rows
                .filter((r) => !chiHien || r.all)
                .map((r, i) => (
                  <tr key={i} class={r.phan ? 'khac' : r.all ? 'chon' : undefined}>
                    {hl.vars.map((v) => (
                      <td key={v} class="bien">{b(r.env[v]!)}</td>
                    ))}
                    {r.p.map((x, j) => (
                      <td key={j} class={x ? 'dung' : 'sai'}>{b(x)}</td>
                    ))}
                    <td class={`ket-qua ${r.k ? 'dung' : 'sai'}`}>{b(r.k)}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
      </KhungCho>
    </Demo>
  );
}
