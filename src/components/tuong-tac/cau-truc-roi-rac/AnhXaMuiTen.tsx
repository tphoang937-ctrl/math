import { useMemo, useState } from 'preact/hooks';
import { Demo, useIdTT } from '../core';
import { anhQuanHe, taoAnhQuanHe, xetTrenTapCon } from './lib/anh-xa';

export interface AnhXaMuiTenProps {
  X?: string[];
  Y?: string[];
  /** các mũi tên ban đầu [chỉ số trong X, chỉ số trong Y] */
  cap?: [number, number][];
  tieu_de?: string;
}

const tap = (ds: string[]) => (ds.length ? `{${ds.join(', ')}}` : '∅');
const tatCa = (n: number) => Array.from({ length: n }, () => true);

export default function AnhXaMuiTen({ X = ['1', '2', '3'], Y = ['a', 'b', 'c'], cap = [], tieu_de }: AnhXaMuiTenProps) {
  const mui = useIdTT('mui');
  const [ds, setDs] = useState<[number, number][]>(cap);
  const [chonX, setChonX] = useState<number | null>(null);
  const [S, setS] = useState<number[]>([]);
  const [T, setT] = useState<number[]>([]);
  // phần tử có mặt trong tập; mũi tên tới/từ phần tử tắt được giữ lại nhưng ẩn và không tính
  const [batX, setBatX] = useState<boolean[]>(() => tatCa(X.length));
  const [batY, setBatY] = useState<boolean[]>(() => tatCa(Y.length));

  const lat = (arr: number[], v: number) => (arr.includes(v) ? arr.filter((a) => a !== v) : [...arr, v].sort((a, b) => a - b));
  const bamX = (x: number) => {
    if (!batX[x]) return;
    setChonX(chonX === x ? null : x);
  };
  const bamY = (y: number) => {
    if (chonX === null || !batY[y]) return;
    const x = chonX;
    setDs((d) => (d.some(([a, b]) => a === x && b === y) ? d.filter(([a, b]) => !(a === x && b === y)) : [...d, [x, y]]));
    setChonX(null);
  };
  const datBatX = (i: number) => {
    const moi = batX.map((b, k) => (k === i ? !b : b));
    setBatX(moi);
    if (!moi[i]) {
      setS((s) => s.filter((x) => x !== i));
      if (chonX === i) setChonX(null);
    }
  };
  const datBatY = (j: number) => {
    const moi = batY.map((b, k) => (k === j ? !b : b));
    setBatY(moi);
    if (!moi[j]) setT((t) => t.filter((y) => y !== j));
  };

  const xBat = X.flatMap((_, i) => (batX[i] ? [i] : []));
  const yBat = Y.flatMap((_, j) => (batY[j] ? [j] : []));
  const kt = useMemo(() => xetTrenTapCon(ds, xBat, yBat), [ds, batX, batY]);
  const f = kt.f;
  const tenX = tap(xBat.map((i) => X[i]!));
  const tenY = tap(yBat.map((j) => Y[j]!));
  const dangXet = (
    <span data-testid="tap-dang-xet">
      Đang xét X = {tenX}, Y = {tenY}.{' '}
    </span>
  );

  let ketLuan;
  if (!kt.laAnhXa) {
    const ly = [...kt.thieu.map((x) => `${X[x]} chưa có ảnh`), ...kt.thua.map((x) => `${X[x]} có ${kt.cap.filter(([a]) => a === x).length} ảnh`)];
    ketLuan = (
      <p data-testid="ket-luan-anh-xa" class="tt-bad">
        {dangXet}Quan hệ này chưa là ánh xạ: {ly.join('; ')}. Mỗi phần tử của X phải có đúng một mũi tên đi ra.
      </p>
    );
  } else if (f) {
    const vc = kt.vaCham![0];
    const don = kt.donAnh
      ? xBat.length === 0
        ? 'đơn ánh (hiển nhiên: không có hai phần tử nào để so)'
        : 'đơn ánh'
      : `không đơn ánh (${X[vc![0]]} và ${X[vc![1]]} có cùng ảnh ${Y[f[vc![0]]!]})`;
    const toan = kt.toanAnh ? 'toàn ánh' : `không toàn ánh (${kt.khongCoTaoAnh!.map((y) => Y[y]).join(', ')} không có tạo ảnh)`;
    ketLuan = (
      <p data-testid="ket-luan-anh-xa" class="tt-ok">
        {dangXet}
        {xBat.length === 0 ? 'X = ∅ nên f là ánh xạ rỗng (không có phần tử nào cần ảnh)' : 'Đây là một ánh xạ f: X → Y'}; {don}; {toan}
        {kt.songAnh ? '; vậy f là song ánh (có ánh xạ ngược: đảo chiều mọi mũi tên).' : '; không phải song ánh.'}
      </p>
    );
  }

  const W = 360;
  const h = Math.max(X.length, Y.length, 1) * 46 + 30;
  const yX = (i: number) => 30 + i * ((h - 40) / Math.max(X.length - 1, 1)) * (X.length > 1 ? 1 : 0) + (X.length === 1 ? (h - 40) / 2 : 0);
  const yY = (j: number) => 30 + j * ((h - 40) / Math.max(Y.length - 1, 1)) * (Y.length > 1 ? 1 : 0) + (Y.length === 1 ? (h - 40) / 2 : 0);
  const fS = anhQuanHe(kt.cap, S);
  const fT = taoAnhQuanHe(kt.cap, T);
  const hienMui = (x: number, y: number) => !!batX[x] && !!batY[y];

  return (
    <Demo
      title={tieu_de ?? 'Ánh xạ bằng sơ đồ mũi tên'}
      controls={
        <>
          <div>
            <div class="ctrr-hang" role="group" aria-label="Phần tử có mặt trong X">
              <span>X gồm:</span>
              {X.map((t, i) => (
                <label key={i} class="tt-toggle">
                  <input type="checkbox" aria-label={`X có phần tử ${t}`} checked={!!batX[i]} onChange={() => datBatX(i)} />
                  {t}
                </label>
              ))}
            </div>
            <div class="ctrr-hang" role="group" aria-label="Phần tử có mặt trong Y">
              <span>Y gồm:</span>
              {Y.map((t, j) => (
                <label key={j} class="tt-toggle">
                  <input type="checkbox" aria-label={`Y có phần tử ${t}`} checked={!!batY[j]} onChange={() => datBatY(j)} />
                  {t}
                </label>
              ))}
            </div>
            <div class="ctrr-hang" role="group" aria-label="Chọn S ⊆ X">
              <span>S ⊆ X:</span>
              {X.map((t, i) => (
                <label key={i} class="tt-toggle">
                  <input type="checkbox" aria-label={`S chứa ${t}`} checked={S.includes(i)} disabled={!batX[i]} onChange={() => setS(lat(S, i))} />
                  {t}
                </label>
              ))}
            </div>
            <div class="ctrr-hang" role="group" aria-label="Chọn T ⊆ Y">
              <span>T ⊆ Y:</span>
              {Y.map((t, j) => (
                <label key={j} class="tt-toggle">
                  <input type="checkbox" aria-label={`T chứa ${t}`} checked={T.includes(j)} disabled={!batY[j]} onChange={() => setT(lat(T, j))} />
                  {t}
                </label>
              ))}
            </div>
          </div>
          <div class="tt-buttons">
            <button type="button" onClick={() => (setDs([]), setChonX(null))}>
              Xoá hết mũi tên
            </button>
            <button
              type="button"
              onClick={() => {
                setDs(cap);
                setChonX(null);
                setBatX(tatCa(X.length));
                setBatY(tatCa(Y.length));
              }}
            >
              Về ban đầu
            </button>
          </div>
        </>
      }
      readout={
        <>
          {ketLuan}
          <p>
            <span data-testid="anh">f(S) = {tap(fS.map((y) => Y[y]!))}</span>; <span data-testid="nghich-anh">f⁻¹(T) = {tap(fT.map((x) => X[x]!))}</span>
            {!f && (
              <span data-testid="ghi-chu-quan-he" class="ctrr-ghi-chu">
                {' '}
                (chưa là ánh xạ nên đây là ảnh và tạo ảnh của quan hệ: f(S) gồm mọi phần tử được nối từ S, f⁻¹(T) gồm mọi phần tử có mũi tên vào T)
              </span>
            )}
          </p>
        </>
      }
      note="Bấm một phần tử của X rồi bấm một phần tử của Y để thêm mũi tên (bấm lại cặp đó để xoá). Hàng “X gồm”, “Y gồm” bật/tắt phần tử của tập: phần tử tắt bị làm mờ, mũi tên nối với nó tạm ẩn và không được tính (bật lại thì hiện lại). Tích chọn S, T để xem ảnh và tạo ảnh."
    >
      <svg class="ctrr-svg ctrr-anh-xa" viewBox={`0 0 ${W} ${h}`} style={{ maxWidth: '420px', margin: '0 auto' }}>
        <defs>
          <marker id={mui} viewBox="0 0 10 10" refX="10" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" class="mui" />
          </marker>
        </defs>
        <ellipse cx="80" cy={h / 2} rx="55" ry={h / 2 - 4} class="khung-tap" />
        <ellipse cx="280" cy={h / 2} rx="55" ry={h / 2 - 4} class="khung-tap" />
        <text x="80" y="16" text-anchor="middle" class="ten-tap">
          X
        </text>
        <text x="280" y="16" text-anchor="middle" class="ten-tap">
          Y
        </text>
        {ds.map(
          ([x, y], i) => hienMui(x, y) && <line key={i} x1={92} y1={yX(x)} x2={266} y2={yY(y)} class={`mui-ten ${kt.thua.includes(x) ? 'loi' : ''}`} marker-end={`url(#${mui})`} />,
        )}
        {X.map((t, i) => (
          <g
            key={`x${i}`}
            role="button"
            tabIndex={0}
            aria-label={`Phần tử ${t} của X`}
            aria-pressed={chonX === i}
            aria-disabled={!batX[i]}
            class={`nut ${batX[i] ? '' : 'tat'} ${chonX === i ? 'chon' : ''} ${S.includes(i) ? 'trong-S' : ''} ${fT.includes(i) && T.length ? 'nghich' : ''} ${kt.thieu.includes(i) ? 'loi' : ''}`}
            onClick={() => bamX(i)}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && bamX(i)}
          >
            <circle cx={80} cy={yX(i)} r="12" />
            <text x={80} y={yX(i) + 5} text-anchor="middle">
              {t}
            </text>
          </g>
        ))}
        {Y.map((t, j) => (
          <g
            key={`y${j}`}
            role="button"
            tabIndex={0}
            aria-label={`Phần tử ${t} của Y`}
            aria-disabled={!batY[j]}
            class={`nut ${batY[j] ? '' : 'tat'} ${T.includes(j) ? 'trong-S' : ''} ${fS.includes(j) && S.length ? 'nghich' : ''}`}
            onClick={() => bamY(j)}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && bamY(j)}
          >
            <circle cx={280} cy={yY(j)} r="12" />
            <text x={280} y={yY(j) + 5} text-anchor="middle">
              {t}
            </text>
          </g>
        ))}
      </svg>
    </Demo>
  );
}
