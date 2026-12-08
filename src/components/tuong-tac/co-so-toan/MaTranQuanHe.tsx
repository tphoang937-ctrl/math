import { useMemo, useRef, useState } from 'preact/hooks';
import { useIdTT } from '../core/useIdTT';
import { BanPhimKyHieu, BO_KY_HIEU, Demo, KetQuaCho, KhungCho, NumberInput, Select, useHopLeGanNhat } from '../core';
import { QUY_TAC, compileQuanHe, kiemTra, tuQuyTac, type KetQua, type MaTran } from './lib/quan-he';
import './co-so-toan.css';

export interface MaTranQuanHeProps {
  /** số phần tử của X = {1, …, n} (2 … 6) */
  n?: number;
  /** id quy tắc có sẵn (xem QUY_TAC), "trong" (bắt đầu từ quan hệ rỗng) hoặc "tu-nhap" */
  quy_tac?: string;
  m?: number;
  bieu_thuc?: string;
}

const TEN_TC: { id: 'phanXa' | 'doiXung' | 'phanXung' | 'bacCau'; ten: string }[] = [
  { id: 'phanXa', ten: 'Phản xạ' },
  { id: 'doiXung', ten: 'Đối xứng' },
  { id: 'phanXung', ten: 'Phản xứng' },
  { id: 'bacCau', ten: 'Bắc cầu' },
];

function lyDo(id: string, vd: number[], X: number[]): string {
  const [a, b, c] = vd.map((i) => X[i]);
  switch (id) {
    case 'phanXa':
      return `không có ${a} R ${a}`;
    case 'doiXung':
      return `có ${a} R ${b} nhưng không có ${b} R ${a}`;
    case 'phanXung':
      return `có ${a} R ${b} và ${b} R ${a} mà ${a} ≠ ${b}`;
    default:
      return `có ${a} R ${b} và ${b} R ${c} nhưng không có ${a} R ${c}`;
  }
}

/** Các ô (i, j) liên quan tới phản ví dụ của một tính chất. */
function oViPham(id: string, vd: number[]): [number, number][] {
  const [i, j, k] = vd as [number, number, number];
  if (id === 'phanXa') return [[i, i]];
  if (id === 'doiXung') return [[i, j], [j, i]];
  if (id === 'phanXung') return [[i, j], [j, i]];
  return [[i, j], [j, k], [i, k]];
}

function DoThi({ X, M }: { X: number[]; M: MaTran }) {
  const n = X.length;
  const R = 78;
  const C = 110;
  const pos = X.map((_, i) => {
    const t = -Math.PI / 2 + (2 * Math.PI * i) / n;
    return { x: C + R * Math.cos(t), y: C + R * Math.sin(t), t };
  });
  const id = useIdTT('mui');
  return (
    <svg class="cst-do-thi-qh" viewBox="-14 -14 248 248" role="img" aria-label="Đồ thị có hướng của quan hệ">
      <defs>
        <marker id={`${id}-mt`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" class="cst-dau-mui" />
        </marker>
      </defs>
      {M.flatMap((hang, i) =>
        hang.map((co, j) => {
          if (!co) return null;
          const p = pos[i]!;
          if (i === j) {
            const ox = Math.cos(p.t) * 22;
            const oy = Math.sin(p.t) * 22;
            return <circle key={`${i}-${j}`} cx={p.x + ox} cy={p.y + oy} r="11" class="cst-cung" />;
          }
          const q = pos[j]!;
          const dx = q.x - p.x;
          const dy = q.y - p.y;
          const d = Math.hypot(dx, dy);
          const ux = dx / d;
          const uy = dy / d;
          // cong nhẹ để hai chiều a→b, b→a không chồng nhau
          const mx = (p.x + q.x) / 2 - uy * 12;
          const my = (p.y + q.y) / 2 + ux * 12;
          return (
            <path
              key={`${i}-${j}`}
              d={`M${p.x + ux * 14},${p.y + uy * 14} Q${mx},${my} ${q.x - ux * 15},${q.y - uy * 15}`}
              class="cst-cung"
              marker-end={`url(#${id}-mt)`}
            />
          );
        }),
      )}
      {pos.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r="13" class="cst-nut-do-thi" />
          <text x={p.x} y={p.y + 4} class="cst-chu-nut">
            {X[i]}
          </text>
        </g>
      ))}
    </svg>
  );
}

/** Quan hệ hai ngôi trên {1, …, n}: ma trận bật/tắt từng cặp, đồ thị có hướng, bốn tính chất kèm phản ví dụ. */
export default function MaTranQuanHe({ n: n0 = 4, quy_tac = 'nho-hon-bang', m: m0 = 2, bieu_thuc = 'a + b == 5' }: MaTranQuanHeProps) {
  const [n, setN] = useState(Math.min(6, Math.max(2, n0)));
  const [qt, setQt] = useState(quy_tac);
  const [m, setM] = useState(m0);
  const [src, setSrc] = useState(bieu_thuc);
  const [sua, setSua] = useState<{ key: string; M: MaTran } | null>(null);
  const inputId = useIdTT('nhap');
  const oNhap = useRef<HTMLInputElement>(null);
  const X = useMemo(() => [...Array(n).keys()].map((i) => i + 1), [n]);

  const quyTac = useMemo((): { f?: (a: number, b: number) => boolean; loi?: string } => {
    if (qt === 'trong') return { f: () => false };
    if (qt === 'tu-nhap') {
      try {
        return { f: compileQuanHe(src) };
      } catch (e) {
        return { loi: `Không đọc được quy tắc: ${(e as Error).message}` };
      }
    }
    const q = QUY_TAC.find((x) => x.id === qt) ?? QUY_TAC[0]!;
    return { f: (a, b) => q.test(a, b, Math.max(1, Math.round(m))) };
  }, [qt, src, m]);
  // gõ dở quy tắc: giữ quy tắc hợp lệ gần nhất (ma trận không mất, trang không nhảy); giữ hàm nên đổi n vẫn đúng cỡ
  const { giaTri: fGan, dangCho } = useHopLeGanNhat(quyTac.f ?? null);
  const goc = useMemo((): { M?: MaTran } => (fGan ? { M: tuQuyTac(X, fGan) } : {}), [fGan, X]);
  const key = `${qt}|${src}|${m}|${n}`;
  const M = sua && sua.key === key ? sua.M : goc.M;

  const lat = (i: number, j: number) => {
    if (!M) return;
    setSua({ key, M: M.map((h, a) => h.map((v, b) => (a === i && b === j ? !v : v))) });
  };

  const opts = [
    ...QUY_TAC.map((q) => ({ value: q.id, label: q.nhan })),
    { value: 'trong', label: 'Tự bật từng cặp (bắt đầu rỗng)' },
    { value: 'tu-nhap', label: 'Tự nhập…' },
  ];
  const controls = (
    <>
      <div class="cst-hang">
        <Select label="Quy tắc" value={qt} options={opts} onChange={setQt} />
        <NumberInput label="Số phần tử n" value={n} step={1} onChange={(v) => setN(Math.min(6, Math.max(2, Math.round(v))))} />
        {qt === 'dong-du' && <NumberInput label="m" value={m} step={1} onChange={(v) => setM(Math.max(1, Math.round(v)))} />}
      </div>
      {qt === 'tu-nhap' && (
        <div class="cst-nhap">
          <label for={inputId}>a R b khi</label>
          <input ref={oNhap} id={inputId} type="text" spellcheck={false} value={src} onInput={(e) => setSrc((e.target as HTMLInputElement).value)} />
          <BanPhimKyHieu ky_hieu={BO_KY_HIEU.dieuKien} o_nhap={oNhap} />
        </div>
      )}
    </>
  );

  if (!M)
    return (
      <Demo title="Quan hệ hai ngôi và bốn tính chất" controls={controls} readout={<KetQuaCho dang_cho={dangCho} loi={quyTac.loi} />}>
        <KhungCho dang_cho={dangCho}>
          <div class="tt-giu-cho" />
        </KhungCho>
      </Demo>
    );

  const k = kiemTra(M);
  const viPham = new Set<string>();
  for (const t of TEN_TC) {
    const r: KetQua = k[t.id];
    if (!r.ok) for (const [i, j] of oViPham(t.id, r.vd!)) viPham.add(`${i},${j}`);
  }
  const tuongDuong = k.phanXa.ok && k.doiXung.ok && k.bacCau.ok;
  const thuTu = k.phanXa.ok && k.phanXung.ok && k.bacCau.ok;
  const soCap = M.flat().filter(Boolean).length;

  return (
    <Demo
      title="Quan hệ hai ngôi và bốn tính chất"
      controls={controls}
      readout={
        <KetQuaCho dang_cho={dangCho} loi={quyTac.loi} co_hinh_cu>
          <ul class="cst-tinh-chat">
            {TEN_TC.map((t) => {
              const r = k[t.id];
              return (
                <li key={t.id} data-tinh-chat={t.id} data-ok={String(r.ok)} class={r.ok ? 'cst-tot' : 'cst-loi'}>
                  {r.ok ? '✓' : '✗'} {t.ten}
                  {!r.ok && <span class="cst-ly-do">: {lyDo(t.id, r.vd!, X)}</span>}
                </li>
              );
            })}
          </ul>
          <p>
            R có {soCap} cặp trên X = {`{${X.join(', ')}}`}.{' '}
            {tuongDuong && thuTu
              ? 'R vừa là quan hệ tương đương vừa là quan hệ thứ tự (chỉ xảy ra với quan hệ bằng nhau).'
              : tuongDuong
                ? 'R là quan hệ tương đương (phản xạ, đối xứng, bắc cầu).'
                : thuTu
                  ? 'R là quan hệ thứ tự (phản xạ, phản xứng, bắc cầu).'
                  : 'R không là quan hệ tương đương, cũng không là quan hệ thứ tự.'}
          </p>
        </KetQuaCho>
      }
      note="Bấm một ô để thêm hoặc bỏ cặp (a, b): hàng là a, cột là b. Ô viền đỏ là các cặp làm nên phản ví dụ của tính chất bị vi phạm."
    >
      <KhungCho dang_cho={dangCho}>
      <div class="cst-qh-khung">
        <table class="cst-luoi cst-ma-tran-qh">
          <thead>
            <tr>
              <th>a \ b</th>
              {X.map((b) => (
                <th key={b}>{b}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {X.map((a, i) => (
              <tr key={a}>
                <th>{a}</th>
                {X.map((b, j) => (
                  <td key={b}>
                    <button
                      type="button"
                      aria-label={`(${a}, ${b})`}
                      aria-pressed={M[i]![j]}
                      class={`cst-o-qh${M[i]![j] ? ' cst-dung' : ''}${viPham.has(`${i},${j}`) ? ' cst-vi-pham' : ''}`}
                      onClick={() => lat(i, j)}
                    >
                      {M[i]![j] ? '1' : '0'}
                    </button>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <DoThi X={X} M={M} />
      </div>
      </KhungCho>
    </Demo>
  );
}
