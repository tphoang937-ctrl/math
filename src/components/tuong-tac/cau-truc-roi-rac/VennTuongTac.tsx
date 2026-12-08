import { useMemo, useRef, useState } from 'preact/hooks';
import { useIdTT } from '../core/useIdTT';
import { BanPhimKyHieu, BO_KY_HIEU, Demo, KetQuaCho, KhungCho, useHopLeGanNhat } from '../core';
import { bangPhan, parseTapHop, tenMien } from './lib/tap-hop';

export interface VennTuongTacProps {
  bieu_thuc?: string;
  /** có thì bật chế độ so sánh với biểu thức thứ hai */
  so_sanh?: string;
  so_tap?: 2 | 3;
  goi_y?: string[];
  tieu_de?: string;
}

const TEN = ['A', 'B', 'C'];
const HINH: Record<2 | 3, { x: number; y: number; r: number; lx: number; ly: number }[]> = {
  2: [
    { x: 125, y: 120, r: 72, lx: 70, ly: 52 },
    { x: 195, y: 120, r: 72, lx: 250, ly: 52 },
  ],
  3: [
    { x: 128, y: 98, r: 62, lx: 62, ly: 42 },
    { x: 192, y: 98, r: 62, lx: 258, ly: 42 },
    { x: 160, y: 152, r: 62, lx: 238, ly: 218 },
  ],
};

function thu(s: string) {
  try {
    return { ok: true as const, e: parseTapHop(s) };
  } catch (err) {
    return { ok: false as const, msg: (err as Error).message };
  }
}

function SoDo({ phan, n, nhan }: { phan: boolean[]; n: 2 | 3; nhan: string }) {
  const id = useIdTT('venn');
  const c = HINH[n];
  return (
    <svg class="ctrr-svg ctrr-venn" viewBox="0 0 320 240" role="img" aria-label={`Biểu đồ Venn của ${nhan}`}>
      <defs>
        {c.map((o, i) => (
          <clipPath id={`${id}-c${i}`} key={i}>
            <circle cx={o.x} cy={o.y} r={o.r} />
          </clipPath>
        ))}
        {phan.map((_, k) => (
          <mask id={`${id}-m${k}`} key={k}>
            <rect x="0" y="0" width="320" height="240" fill="white" />
            {c.map((o, i) => (((k >> (n - 1 - i)) & 1) === 0 ? <circle key={i} cx={o.x} cy={o.y} r={o.r} fill="black" /> : null))}
          </mask>
        ))}
      </defs>
      <rect x="6" y="6" width="308" height="228" rx="6" class="vu-tru" />
      {phan.map((to, k) => {
        let g = <rect x="6" y="6" width="308" height="228" mask={`url(#${id}-m${k})`} />;
        c.forEach((_, i) => {
          if (((k >> (n - 1 - i)) & 1) === 1) g = <g clip-path={`url(#${id}-c${i})`}>{g}</g>;
        });
        return (
          <g key={k} data-mien={k} class={to ? 'to' : ''}>
            <title>{tenMien(k, n)}</title>
            {g}
          </g>
        );
      })}
      {c.map((o, i) => (
        <circle key={`v${i}`} cx={o.x} cy={o.y} r={o.r} class="vien" />
      ))}
      {c.map((o, i) => (
        <text key={`t${i}`} x={o.lx} y={o.ly} class="ten-tap">
          {TEN[i]}
        </text>
      ))}
      <text x="292" y="28" class="ten-tap">
        U
      </text>
    </svg>
  );
}

export default function VennTuongTac({ bieu_thuc = 'A ∩ B', so_sanh, so_tap = 3, goi_y = [], tieu_de }: VennTuongTacProps) {
  const [s1, setS1] = useState(bieu_thuc);
  const [s2, setS2] = useState(so_sanh ?? '');
  const o1 = useRef<HTMLInputElement>(null);
  const o2 = useRef<HTMLInputElement>(null);
  const ss = so_sanh !== undefined;
  const n = so_tap;
  const p1 = useMemo(() => thu(s1), [s1]);
  const p2 = useMemo(() => (ss ? thu(s2) : null), [s2, ss]);
  // gõ dở: giữ biểu thức hợp lệ gần nhất của từng ô (hình không mất, trang không nhảy)
  const h1 = useHopLeGanNhat(p1.ok ? p1.e : null);
  const h2 = useHopLeGanNhat(p2 ? (p2.ok ? p2.e : null) : true);
  const rong = new Array<boolean>(1 << n).fill(false);
  const b1 = h1.giaTri ? bangPhan(h1.giaTri, n) : null;
  const b2 = ss && h2.giaTri && h2.giaTri !== true ? bangPhan(h2.giaTri, n) : null;
  const loi = !p1.ok ? p1.msg : p2 && !p2.ok ? p2.msg : null;
  const dangCho = h1.dangCho || h2.dangCho;

  let ketLuan = null;
  if (b1 && !ss) {
    const vung = b1.flatMap((t, k) => (t ? [tenMien(k, n)] : []));
    ketLuan = <p data-testid="ket-luan-venn">{vung.length ? `Gồm ${vung.length} vùng: ${vung.join('; ')}.` : 'Tập rỗng: không vùng nào được tô.'}</p>;
  } else if (b1 && b2) {
    const khac = b1.flatMap((t, k) => (t !== b2[k] ? [tenMien(k, n)] : []));
    ketLuan = (
      <p data-testid="ket-luan-venn" class={khac.length ? 'tt-bad' : 'tt-ok'}>
        {khac.length ? `Hai tập khác nhau ở vùng: ${khac.join('; ')}.` : 'Hai tập bằng nhau: tô đúng cùng các vùng.'}
      </p>
    );
  }

  return (
    <Demo
      title={tieu_de ?? (ss ? 'So sánh hai biểu thức tập hợp' : 'Biểu đồ Venn tự tô')}
      controls={
        <>
          <label class="ctrr-input">
            <span>{ss ? 'Biểu thức thứ nhất' : 'Biểu thức'}</span>
            <input ref={o1} value={s1} spellcheck={false} autocomplete="off" onInput={(e) => setS1((e.target as HTMLInputElement).value)} />
          </label>
          {ss && (
            <label class="ctrr-input">
              <span>Biểu thức thứ hai</span>
              <input ref={o2} value={s2} spellcheck={false} autocomplete="off" onInput={(e) => setS2((e.target as HTMLInputElement).value)} />
            </label>
          )}
          <BanPhimKyHieu ky_hieu={BO_KY_HIEU.tapHop} o_nhap={[o1, o2]} nhac_go_tat />
          {goi_y.length > 0 && (
            <div class="tt-buttons" aria-label="Gợi ý">
              {goi_y.map((g) => (
                <button type="button" key={g} onClick={() => setS1(g)}>
                  {g}
                </button>
              ))}
            </div>
          )}
        </>
      }
      readout={
        <KetQuaCho dang_cho={dangCho} loi={loi} co_hinh_cu={!!b1 && (!ss || !!b2)}>
          {ketLuan}
        </KetQuaCho>
      }
      note="U là tập vũ trụ; phần bù cũng viết được ¬A. Rê chuột lên một vùng để xem tên vùng."
    >
      <div class={ss ? 'ctrr-venn-doi' : ''}>
        <KhungCho dang_cho={h1.dangCho}>
          <SoDo phan={b1 ?? rong} n={n} nhan={s1} />
        </KhungCho>
        {ss && (
          <KhungCho dang_cho={h2.dangCho}>
            <SoDo phan={b2 ?? rong} n={n} nhan={s2} />
          </KhungCho>
        )}
      </div>
    </Demo>
  );
}
