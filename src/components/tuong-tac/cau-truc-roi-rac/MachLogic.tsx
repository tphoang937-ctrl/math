import { useMemo, useRef, useState } from 'preact/hooks';
import { BanPhimKyHieu, BO_KY_HIEU, Demo, KetQuaCho, KhungCho, Toggle, useHopLeGanNhat } from '../core';
import { ParseError, parse, variables, type Env } from './lib/logic';
import { dungMach, tinhMach, type Mach } from './lib/bool';

export interface MachLogicProps {
  /** biểu thức Boole của mạch, ví dụ "x'y + xy" (dùng +, nhân ngầm, ', ⊕) */
  bieu_thuc?: string;
  /** các biểu thức gợi ý: [nhãn, biểu thức] */
  goi_y?: [string, string][];
  tieu_de?: string;
}

const GOI_Y: [string, string][] = [
  ['XOR bằng AND/OR/NOT', "x'y + xy'"],
  ['Hàm đa số', 'xy + yz + xz'],
  ['Cộng một bit: tổng', 'x ⊕ y ⊕ z'],
];

function dungTu(s: string): { mach: Mach; bien: string[] } | { loi: string } {
  try {
    const e = parse(s);
    return { mach: dungMach(e), bien: variables(e) };
  } catch (err) {
    return { loi: err instanceof ParseError ? err.message : err instanceof Error ? err.message : String(err) };
  }
}

/** Hình cổng vẽ tại (x, y) là điểm giữa cạnh trái; rộng 40. */
function HinhCong({ loai, x, y, h }: { loai: string; x: number; y: number; h: number }) {
  const t = y - h / 2;
  const b = y + h / 2;
  if (loai === 'not')
    return (
      <g class="cong">
        <path d={`M${x} ${y - 12} L${x + 28} ${y} L${x} ${y + 12} Z`} />
        <circle cx={x + 32} cy={y} r="4" />
      </g>
    );
  if (loai === 'and') return <path class="cong" d={`M${x} ${t} H${x + 20} A${h / 2} ${h / 2} 0 0 1 ${x + 20} ${b} H${x} Z`} />;
  const or = `M${x} ${t} Q${x + 26} ${t} ${x + 40} ${y} Q${x + 26} ${b} ${x} ${b} Q${x + 10} ${y} ${x} ${t} Z`;
  return (
    <g class="cong">
      <path d={or} />
      {loai === 'xor' && <path d={`M${x - 6} ${t} Q${x + 4} ${y} ${x - 6} ${b}`} fill="none" />}
    </g>
  );
}

const TEN_CONG: Record<string, string> = { not: 'NOT', and: 'AND', or: 'OR', xor: 'XOR' };

export default function MachLogic({ bieu_thuc = "x'y + xy", goi_y = GOI_Y, tieu_de }: MachLogicProps) {
  const [bt, setBt] = useState(bieu_thuc);
  const [env, setEnv] = useState<Env>({});
  const o = useRef<HTMLInputElement>(null);
  const kq = useMemo(() => dungTu(bt), [bt]);
  // biểu thức đang gõ dở (lỗi cú pháp) thì giữ mạch hợp lệ gần nhất
  const giu = useHopLeGanNhat('mach' in kq ? kq : null);
  const { mach, bien } = giu.giaTri ?? (dungTu('x') as { mach: Mach; bien: string[] });
  const loi = 'loi' in kq ? kq.loi : null;
  const gt = tinhMach(mach, env);

  // bố cục: lá (đầu vào) bên trái theo thứ tự duyệt, cổng theo độ sâu, đầu ra bên phải
  const cong = mach.nut.filter((n) => n.loai !== 'vao' && n.loai !== 'hang');
  const sauMax = cong.reduce((m, n) => Math.max(m, n.sau), -1);
  const la = mach.nut.filter((n) => n.loai === 'vao' || n.loai === 'hang');
  const dong = 34;
  const H = Math.max(la.length * dong + 20, 80);
  const cot = 78;
  const xLa = 46;
  const W = xLa + 40 + (sauMax + 1) * cot + 50;
  const pos = new Map<number, { x: number; y: number; ra: number; h: number }>();
  la.forEach((n, i) => pos.set(n.id, { x: xLa, y: 20 + i * dong + dong / 2, ra: xLa + 8, h: 0 }));
  const dat = (id: number): number => {
    const n = mach.nut[id]!;
    if (pos.has(id)) return pos.get(id)!.y;
    const ys = n.vao.map(dat);
    const y = ys.reduce((a, b) => a + b, 0) / ys.length;
    const x = xLa + 40 + (sauMax - n.sau) * cot;
    const h = n.loai === 'not' ? 24 : Math.max(30, n.vao.length * 14);
    pos.set(id, { x, y, ra: x + (n.loai === 'not' ? 36 : 40), h });
    return y;
  };
  dat(mach.ra);
  const goc = pos.get(mach.ra)!;
  const tatCa = Array.from({ length: 2 ** bien.length }, (_, i) => {
    const e: Env = {};
    bien.forEach((b, k) => (e[b] = ((i >> (bien.length - 1 - k)) & 1) === 1));
    return tinhMach(mach, e)[mach.ra] ? 1 : 0;
  });

  const day: preact.JSX.Element[] = [];
  for (const n of mach.nut) {
    if (!n.vao.length) continue;
    const p = pos.get(n.id)!;
    n.vao.forEach((c, j) => {
      const q = pos.get(c)!;
      const iy = n.loai === 'not' ? p.y : p.y - p.h / 2 + ((j + 1) * p.h) / (n.vao.length + 1);
      const mx = p.x - 14 - j * 3;
      day.push(<polyline key={`${n.id}-${c}`} points={`${q.ra},${q.y} ${mx},${q.y} ${mx},${iy} ${p.x},${iy}`} class={`day ${gt[c] ? 'mot' : 'khong'}`} />);
    });
  }

  return (
    <Demo
      title={tieu_de ?? 'Mạch logic: bật tắt đầu vào, theo dõi tín hiệu'}
      controls={
        <>
          <label class="ctrr-input">
            <span>Biểu thức của mạch</span>
            <input ref={o} type="text" value={bt} onInput={(e) => setBt((e.target as HTMLInputElement).value)} spellcheck={false} autocomplete="off" />
          </label>
          <BanPhimKyHieu ky_hieu={BO_KY_HIEU.boole} o_nhap={o} nhac_go_tat />
          <div class="tt-buttons">
            {goi_y.map(([nhan, b]) => (
              <button key={nhan} type="button" onClick={() => setBt(b)}>
                {nhan}
              </button>
            ))}
          </div>
          <div class="ctrr-hang" role="group" aria-label="Đầu vào">
            {bien.map((b) => (
              <Toggle key={b} label={b} checked={!!env[b]} onChange={(v) => setEnv({ ...env, [b]: v })} />
            ))}
          </div>
        </>
      }
      readout={
        <KetQuaCho dang_cho={giu.dangCho} loi={loi} co_hinh_cu={giu.giaTri !== null}>
          <p data-testid="dau-ra">
            Với {bien.map((b) => `${b} = ${env[b] ? 1 : 0}`).join(', ')}: đầu ra f = {gt[mach.ra] ? 1 : 0}
          </p>
          <p data-testid="so-cong">Mạch có {cong.length} cổng ({cong.map((c) => TEN_CONG[c.loai]).join(', ') || 'không cổng nào, đầu ra nối thẳng đầu vào'}).</p>
          <p data-testid="bang-mach">
            Giá trị f lần lượt tại ({bien.join(', ')}) = {Array.from({ length: 2 ** bien.length }, (_, i) => i.toString(2).padStart(bien.length, '0')).join(', ')}:{' '}
            <strong>{tatCa.join(' ')}</strong>
          </p>
        </KetQuaCho>
      }
      note="Dây sáng màu mang tín hiệu 1, dây nhạt mang tín hiệu 0. Phép toán cùng loại lồng nhau (như xyz) được vẽ thành một cổng nhiều đầu vào."
    >
      <KhungCho dang_cho={giu.dangCho}>
        <svg class="ctrr-svg bool-mach" viewBox={`0 0 ${W} ${H}`} style={{ maxWidth: `${Math.min(560, W * 1.2)}px`, margin: '0 auto' }}>
          {day}
          {cong.map((n) => {
            const p = pos.get(n.id)!;
            return (
              <g key={n.id} data-cong={n.loai} class={gt[n.id] ? 'mot' : 'khong'}>
                <HinhCong loai={n.loai} x={p.x} y={p.y} h={p.h} />
              </g>
            );
          })}
          {la.map((n) => {
            const p = pos.get(n.id)!;
            const v = gt[n.id];
            return (
              <g key={n.id} class={`dau-vao ${v ? 'mot' : 'khong'}`}>
                <text x={p.x - 6} y={p.y + 5} text-anchor="end">
                  {n.loai === 'vao' ? `${n.ten}=${v ? 1 : 0}` : n.ten}
                </text>
                <circle cx={p.x + 4} cy={p.y} r="4" />
              </g>
            );
          })}
          <line x1={goc.ra} y1={goc.y} x2={W - 26} y2={goc.y} class={`day ${gt[mach.ra] ? 'mot' : 'khong'}`} />
          <text x={W - 22} y={goc.y + 5} class={`dau-ra ${gt[mach.ra] ? 'mot' : 'khong'}`}>
            f={gt[mach.ra] ? 1 : 0}
          </text>
        </svg>
      </KhungCho>
    </Demo>
  );
}
