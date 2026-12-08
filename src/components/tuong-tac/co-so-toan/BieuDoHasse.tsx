import { useMemo, useState } from 'preact/hooks';
import { useIdTT } from '../core/useIdTT';
import { Demo, KetQuaCho, KhungCho, NumberInput, Select, useHopLeGanNhat } from '../core';
import { dacBiet, phuTrum, posetChiaHet, posetTapCon, posetUoc, tang, type Poset } from './lib/quan-he';
import './co-so-toan.css';

export interface BieuDoHasseProps {
  /** "uoc": ước của n với quan hệ chia hết; "tap-con": P({1, …, k}) với bao hàm; "tu-nhap": tập số nguyên dương với quan hệ chia hết */
  tap?: 'uoc' | 'tap-con' | 'tu-nhap';
  n?: number;
  k?: number;
  ds?: number[];
}


function docDs(s: string): number[] | null {
  const xs = s
    .split(/[,;\s]+/)
    .filter(Boolean)
    .map(Number);
  if (!xs.length || xs.some((x) => !Number.isInteger(x) || x < 1 || x > 10000)) return null;
  return [...new Set(xs)].sort((a, b) => a - b).slice(0, 16);
}

/** Biểu đồ Hasse của một tập sắp thứ tự hữu hạn; chọn tập con A để thấy phần tử lớn nhất, nhỏ nhất, tối đại, tối tiểu, chặn trên, chặn dưới, sup, inf. */
export default function BieuDoHasse({ tap: tap0 = 'uoc', n: n0 = 12, k: k0 = 3, ds = [2, 3, 4, 6, 8, 9, 12] }: BieuDoHasseProps) {
  const [tap, setTap] = useState(tap0);
  const [n, setN] = useState(n0);
  const [k, setK] = useState(k0);
  const [src, setSrc] = useState(ds.join(', '));
  const [A, setA] = useState<number[]>([]);
  const inputId = useIdTT('nhap');

  const Pmoi = useMemo((): Poset | null => {
    if (tap === 'tap-con') return posetTapCon([...Array(k).keys()].map((i) => String(i + 1)));
    if (tap === 'tu-nhap') {
      const xs = docDs(src);
      return xs ? posetChiaHet(xs) : null;
    }
    return posetUoc(n);
  }, [tap, n, k, src]);
  // gõ dở danh sách: giữ biểu đồ của tập hợp lệ gần nhất (không mất hình, trang không nhảy)
  const { giaTri: P, dangCho } = useHopLeGanNhat(Pmoi);
  const loi = Pmoi ? null : 'Nhập các số nguyên dương, cách nhau bởi dấu phẩy (tối đa 16 số).';
  const doi = (f: () => void) => {
    f();
    setA([]);
  };

  const controls = (
    <>
      <div class="cst-hang">
        <Select
          label="Tập sắp thứ tự"
          value={tap}
          options={[
            { value: 'uoc', label: 'Ước của n, quan hệ chia hết' },
            { value: 'tap-con', label: 'P(X), quan hệ bao hàm' },
            { value: 'tu-nhap', label: 'Tập số tự nhập, quan hệ chia hết' },
          ]}
          onChange={(v) => doi(() => setTap(v))}
        />
        {tap === 'uoc' && <NumberInput label="n" value={n} step={1} onChange={(v) => doi(() => setN(Math.max(1, Math.min(360, Math.round(v)))))} />}
        {tap === 'tap-con' && <NumberInput label="|X|" value={k} step={1} onChange={(v) => doi(() => setK(Math.max(1, Math.min(4, Math.round(v)))))} />}
      </div>
      {tap === 'tu-nhap' && (
        <div class="cst-nhap">
          <label for={inputId}>X =</label>
          <input id={inputId} type="text" spellcheck={false} value={src} onInput={(e) => doi(() => setSrc((e.target as HTMLInputElement).value))} />
        </div>
      )}
      <div class="cst-goi-y">
        <button type="button" onClick={() => setA([])}>
          Bỏ chọn A
        </button>
      </div>
    </>
  );
  if (!P)
    return (
      <Demo title="Biểu đồ Hasse" controls={controls} readout={<KetQuaCho dang_cho={dangCho} loi={loi} />}>
        <KhungCho dang_cho={dangCho} cao_giu_cho="14rem">
          <div class="tt-giu-cho" />
        </KhungCho>
      </Demo>
    );

  const N = P.nhan.length;
  const t = tang(P);
  const soTang = Math.max(...t) + 1;
  const H = 40 + soTang * 62;
  const rong = P.nhan.reduce((a, s) => Math.max(a, s.length), 1) * 7 + 14;
  const nhieuNhat = Math.max(...[...Array(soTang).keys()].map((l) => t.filter((x) => x === l).length));
  const W = Math.max(340, nhieuNhat * (rong + 10) + 20);
  const xy = P.nhan.map((_, i) => {
    const cung = P.nhan.map((__, j) => j).filter((j) => t[j] === t[i]);
    const vt = cung.indexOf(i);
    return { x: (W * (vt + 1)) / (cung.length + 1), y: H - 30 - t[i]! * 62 };
  });
  const canh = phuTrum(P);
  const tatCa = [...Array(N).keys()];
  const d = dacBiet(P, A.length ? A : tatCa);
  const ten = (xs: number[]) => (xs.length ? xs.map((i) => P.nhan[i]).join(', ') : 'không có');
  const mot = (i?: number) => (i === undefined ? 'không có' : P.nhan[i]!);
  const chanTren = new Set(A.length ? d.chanTren : []);
  const chanDuoi = new Set(A.length ? d.chanDuoi : []);

  return (
    <Demo
      title="Biểu đồ Hasse"
      controls={controls}
      readout={
        <KetQuaCho dang_cho={dangCho} loi={loi} co_hinh_cu>
        {A.length ? (
          <ul class="cst-tinh-chat">
            <li>A = {`{${A.map((i) => P.nhan[i]).join('; ')}}`}</li>
            <li>Phần tử lớn nhất: {mot(d.lonNhat)}. Phần tử nhỏ nhất: {mot(d.nhoNhat)}.</li>
            <li>
              Phần tử tối đại của A: {ten(d.toiDai)}. Phần tử tối tiểu của A: {ten(d.toiTieu)}.
            </li>
            <li>
              Chặn trên: {ten(d.chanTren)}. Chặn dưới: {ten(d.chanDuoi)}.
            </li>
            <li>
              Cận trên đúng: {mot(d.sup)}. Cận dưới đúng: {mot(d.inf)}.
            </li>
          </ul>
        ) : (
          <ul class="cst-tinh-chat">
            <li>
              Phần tử lớn nhất của X: {mot(d.lonNhat)}. Phần tử nhỏ nhất của X: {mot(d.nhoNhat)}.
            </li>
            <li>
              Phần tử tối đại của X: {ten(d.toiDai)}. Phần tử tối tiểu của X: {ten(d.toiTieu)}.
            </li>
            <li>Bấm các đỉnh để chọn một tập con A.</li>
          </ul>
        )}
        </KetQuaCho>
      }
      note="Đọc biểu đồ: x ≤ y khi đi được từ x lên y theo các cạnh, luôn hướng lên. Đỉnh tô đậm thuộc A; viền xanh là chặn trên, viền cam là chặn dưới của A."
    >
      <KhungCho dang_cho={dangCho} cao_giu_cho="14rem">
      <div class="cst-cuon">
        <svg class="cst-hasse" viewBox={`0 0 ${W} ${H}`} style={{ minWidth: `${Math.min(W, 560) * 0.85}px` }} role="group" aria-label="Biểu đồ Hasse">
          {canh.map(([i, j]) => (
            <line key={`${i}-${j}`} class="cst-canh" x1={xy[i]!.x} y1={xy[i]!.y} x2={xy[j]!.x} y2={xy[j]!.y} />
          ))}
          {P.nhan.map((s, i) => {
            const lop = ['cst-dinh', A.includes(i) ? 'cst-chon' : '', chanTren.has(i) ? 'cst-chan-tren' : '', chanDuoi.has(i) ? 'cst-chan-duoi' : ''].join(' ');
            return (
              <g
                key={s}
                class={lop}
                role="button"
                tabIndex={0}
                aria-label={s}
                aria-pressed={A.includes(i)}
                onClick={() => setA((B) => (B.includes(i) ? B.filter((x) => x !== i) : [...B, i].sort((a, b) => a - b)))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setA((B) => (B.includes(i) ? B.filter((x) => x !== i) : [...B, i].sort((a, b) => a - b)));
                  }
                }}
              >
                <rect x={xy[i]!.x - rong / 2} y={xy[i]!.y - 12} width={rong} height="24" rx="12" />
                <text x={xy[i]!.x} y={xy[i]!.y + 4}>
                  {s}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      </KhungCho>
    </Demo>
  );
}
