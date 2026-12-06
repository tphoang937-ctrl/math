import { useMemo, useState } from 'preact/hooks';
import { Demo } from '../core';
import { anh, kiemTraAnhXa, nghichAnh, phanLoai } from './lib/anh-xa';

export interface AnhXaMuiTenProps {
  X?: string[];
  Y?: string[];
  /** các mũi tên ban đầu [chỉ số trong X, chỉ số trong Y] */
  cap?: [number, number][];
  tieu_de?: string;
}

const tap = (ds: string[]) => (ds.length ? `{${ds.join(', ')}}` : '∅');

export default function AnhXaMuiTen({ X = ['1', '2', '3'], Y = ['a', 'b', 'c'], cap = [], tieu_de }: AnhXaMuiTenProps) {
  const [ds, setDs] = useState<[number, number][]>(cap);
  const [chonX, setChonX] = useState<number | null>(null);
  const [S, setS] = useState<number[]>([]);
  const [T, setT] = useState<number[]>([]);

  const bamY = (y: number) => {
    if (chonX === null) return;
    const x = chonX;
    setDs((d) => (d.some(([a, b]) => a === x && b === y) ? d.filter(([a, b]) => !(a === x && b === y)) : [...d, [x, y]]));
    setChonX(null);
  };
  const lat = (arr: number[], v: number) => (arr.includes(v) ? arr.filter((a) => a !== v) : [...arr, v].sort((a, b) => a - b));

  const kt = useMemo(() => kiemTraAnhXa(X.length, ds), [X.length, ds]);
  const f = useMemo(() => {
    if (!kt.laAnhXa) return null;
    const out = Array(X.length).fill(0) as number[];
    for (const [x, y] of ds) out[x] = y;
    return out;
  }, [kt, ds, X.length]);
  const pl = f ? phanLoai(X.length, Y.length, f) : null;

  let ketLuan;
  if (!kt.laAnhXa) {
    const ly = [...kt.thieu.map((x) => `${X[x]} chưa có ảnh`), ...kt.thua.map((x) => `${X[x]} có ${ds.filter(([a]) => a === x).length} ảnh`)];
    ketLuan = (
      <p data-testid="ket-luan-anh-xa" class="tt-bad">
        Quan hệ này chưa là ánh xạ: {ly.join('; ')}. Mỗi phần tử của X phải có đúng một mũi tên đi ra.
      </p>
    );
  } else if (pl) {
    const don = pl.donAnh ? 'đơn ánh' : `không đơn ánh (${X[pl.vaCham[0]![0]]} và ${X[pl.vaCham[0]![1]]} có cùng ảnh ${Y[f![pl.vaCham[0]![0]]!]})`;
    const toan = pl.toanAnh ? 'toàn ánh' : `không toàn ánh (${pl.khongCoTaoAnh.map((y) => Y[y]).join(', ')} không có tạo ảnh)`;
    ketLuan = (
      <p data-testid="ket-luan-anh-xa" class="tt-ok">
        Đây là một ánh xạ f: X → Y; {don}; {toan}
        {pl.songAnh ? '; vậy f là song ánh (có ánh xạ ngược: đảo chiều mọi mũi tên).' : '; không phải song ánh.'}
      </p>
    );
  }

  const W = 360;
  const h = Math.max(X.length, Y.length) * 46 + 30;
  const yX = (i: number) => 30 + i * ((h - 40) / Math.max(X.length - 1, 1)) * (X.length > 1 ? 1 : 0) + (X.length === 1 ? (h - 40) / 2 : 0);
  const yY = (j: number) => 30 + j * ((h - 40) / Math.max(Y.length - 1, 1)) * (Y.length > 1 ? 1 : 0) + (Y.length === 1 ? (h - 40) / 2 : 0);
  const fS = f ? anh(f, S) : [];
  const fT = f ? nghichAnh(f, T) : [];

  return (
    <Demo
      title={tieu_de ?? 'Ánh xạ bằng sơ đồ mũi tên'}
      controls={
        <>
          <div>
            <div class="ctrr-hang" role="group" aria-label="Chọn S ⊆ X">
              <span>S ⊆ X:</span>
              {X.map((t, i) => (
                <label key={i} class="tt-toggle">
                  <input type="checkbox" aria-label={`S chứa ${t}`} checked={S.includes(i)} onChange={() => setS(lat(S, i))} />
                  {t}
                </label>
              ))}
            </div>
            <div class="ctrr-hang" role="group" aria-label="Chọn T ⊆ Y">
              <span>T ⊆ Y:</span>
              {Y.map((t, j) => (
                <label key={j} class="tt-toggle">
                  <input type="checkbox" aria-label={`T chứa ${t}`} checked={T.includes(j)} onChange={() => setT(lat(T, j))} />
                  {t}
                </label>
              ))}
            </div>
          </div>
          <div class="tt-buttons">
            <button type="button" onClick={() => (setDs([]), setChonX(null))}>
              Xoá hết mũi tên
            </button>
            <button type="button" onClick={() => (setDs(cap), setChonX(null))}>
              Về ban đầu
            </button>
          </div>
        </>
      }
      readout={
        <>
          {ketLuan}
          {f && (
            <p>
              <span data-testid="anh">f(S) = {tap(fS.map((y) => Y[y]!))}</span>; <span data-testid="nghich-anh">f⁻¹(T) = {tap(fT.map((x) => X[x]!))}</span>
            </p>
          )}
        </>
      }
      note="Bấm một phần tử của X rồi bấm một phần tử của Y để thêm mũi tên (bấm lại cặp đó để xoá). Tích chọn S, T để xem ảnh và nghịch ảnh."
    >
      <svg class="ctrr-svg ctrr-anh-xa" viewBox={`0 0 ${W} ${h}`} style={{ maxWidth: '420px', margin: '0 auto' }}>
        <defs>
          <marker id="ctrr-mui" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" class="mui" />
          </marker>
        </defs>
        <ellipse cx="80" cy={h / 2} rx="55" ry={h / 2 - 4} class="khung-tap" />
        <ellipse cx="280" cy={h / 2} rx="55" ry={h / 2 - 4} class="khung-tap" />
        <text x="80" y="16" text-anchor="middle" class="ten-tap">X</text>
        <text x="280" y="16" text-anchor="middle" class="ten-tap">Y</text>
        {ds.map(([x, y], i) => (
          <line key={i} x1={92} y1={yX(x)} x2={266} y2={yY(y)} class={`mui-ten ${kt.thua.includes(x) ? 'loi' : ''}`} marker-end="url(#ctrr-mui)" />
        ))}
        {X.map((t, i) => (
          <g
            key={`x${i}`}
            role="button"
            tabIndex={0}
            aria-label={`Phần tử ${t} của X`}
            aria-pressed={chonX === i}
            class={`nut ${chonX === i ? 'chon' : ''} ${S.includes(i) ? 'trong-S' : ''} ${fT.includes(i) && T.length ? 'nghich' : ''} ${kt.thieu.includes(i) ? 'loi' : ''}`}
            onClick={() => setChonX(chonX === i ? null : i)}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setChonX(chonX === i ? null : i)}
          >
            <circle cx={80} cy={yX(i)} r="12" />
            <text x={80} y={yX(i) + 5} text-anchor="middle">{t}</text>
          </g>
        ))}
        {Y.map((t, j) => (
          <g
            key={`y${j}`}
            role="button"
            tabIndex={0}
            aria-label={`Phần tử ${t} của Y`}
            class={`nut ${T.includes(j) ? 'trong-S' : ''} ${fS.includes(j) && S.length ? 'nghich' : ''}`}
            onClick={() => bamY(j)}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && bamY(j)}
          >
            <circle cx={280} cy={yY(j)} r="12" />
            <text x={280} y={yY(j) + 5} text-anchor="middle">{t}</text>
          </g>
        ))}
      </svg>
    </Demo>
  );
}
