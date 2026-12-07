import { useState } from 'preact/hooks';
import { useIdTT } from '../core/useIdTT';
import { Demo } from '../core';
import { phanLoai } from '../cau-truc-roi-rac/lib/anh-xa';
import { daoChieu, datAnh, duongDi, hop, nhanPhanLoai, nhanXetHop } from './lib/anh-xa';
import './so-do-anh-xa.css';

export interface SoDoAnhXaProps {
  /** "hop": X → Y → Z, ánh xạ hợp g ∘ f; "nguoc": X → Y, đảo chiều mũi tên để tìm f⁻¹. */
  che_do?: 'hop' | 'nguoc';
  X?: string[];
  Y?: string[];
  Z?: string[];
  /** f[i] = chỉ số ảnh của X[i] trong Y */
  f?: number[];
  /** g[j] = chỉ số ảnh của Y[j] trong Z (chế độ "hop") */
  g?: number[];
  tieu_de?: string;
}

type Chon = { cot: number; i: number } | null;

const lietKe = (ds: string[]) => (ds.length <= 1 ? ds.join('') : `${ds.slice(0, -1).join(', ')} và ${ds[ds.length - 1]}`);

/** toạ độ dọc của phần tử thứ i trong cột có k phần tử, khung cao h */
const viTri = (i: number, k: number, h: number) => (k === 1 ? h / 2 + 8 : 40 + (i * (h - 64)) / (k - 1));

export default function SoDoAnhXa({
  che_do = 'hop',
  X = ['1', '2', '3'],
  Y = ['a', 'b', 'c'],
  Z = ['p', 'q', 'r'],
  f: f0 = [0, 1, 1],
  g: g0 = [0, 0, 2],
  tieu_de,
}: SoDoAnhXaProps) {
  const hopMode = che_do === 'hop';
  const cot = hopMode ? [X, Y, Z] : [X, Y];
  const tenCot = hopMode ? ['X', 'Y', 'Z'] : ['X', 'Y'];
  const [f, setF] = useState(f0);
  const [g, setG] = useState(g0);
  const [chon, setChon] = useState<Chon>(null);
  const [dao, setDao] = useState(false);
  const id = useIdTT('mui');

  const bamNut = (c: number, i: number) => {
    if (chon && chon.cot === c - 1) {
      if (c === 1) setF((a) => datAnh(a, chon.i, i));
      else setG((a) => datAnh(a, chon.i, i));
      setChon(null);
    } else if (c < cot.length - 1) {
      setChon(chon && chon.cot === c && chon.i === i ? null : { cot: c, i });
    } else setChon(null);
  };

  const W = hopMode ? 440 : 360;
  const cx = hopMode ? [60, 220, 380] : [80, 280];
  const h = Math.max(...cot.map((c) => c.length)) * 46 + 40;
  const y = (c: number, i: number) => viTri(i, cot[c]!.length, h);

  // các mũi tên: [cột nguồn, chỉ số nguồn, chỉ số đích, lớp]
  const sangF = chon?.cot === 0 ? chon.i : null;
  const sangG = chon?.cot === 0 ? f[chon.i]! : chon?.cot === 1 ? chon.i : null;
  const dc = daoChieu(Y.length, f);
  const muiTen: { x1: number; y1: number; x2: number; y2: number; lop: string }[] = [];
  f.forEach((yy, x) => {
    const lop = `cst-mt cst-mt-f${sangF === x ? ' cst-sang' : ''}${dao ? ' cst-nguoc' : ''}${dao && dc.thua.includes(yy) ? ' cst-loi' : ''}`;
    const a = { x: cx[0]! + 15, y: y(0, x) };
    const b = { x: cx[1]! - 15, y: y(1, yy) };
    muiTen.push(dao ? { x1: b.x, y1: b.y, x2: a.x, y2: a.y, lop } : { x1: a.x, y1: a.y, x2: b.x, y2: b.y, lop });
  });
  if (hopMode)
    g.forEach((z, yy) => {
      muiTen.push({ x1: cx[1]! + 15, y1: y(1, yy), x2: cx[2]! - 15, y2: y(2, z), lop: `cst-mt cst-mt-g${sangG === yy ? ' cst-sang' : ''}` });
    });

  const loiNut = (c: number, i: number) => dao && c === 1 && (dc.thieu.includes(i) || dc.thua.includes(i));

  const svg = (
    <svg class="cst-so-do" viewBox={`0 0 ${W} ${h}`} role="img" aria-label={hopMode ? 'Sơ đồ mũi tên của f và g' : 'Sơ đồ mũi tên của f'}>
      <defs>
        <marker id={`${id}-m`} viewBox="0 0 10 10" refX="10" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" class="cst-dau-mt" />
        </marker>
      </defs>
      {cot.map((_, c) => (
        <g key={`k${c}`}>
          <ellipse cx={cx[c]} cy={h / 2 + 10} rx="44" ry={h / 2 - 14} class="cst-khung-tap" />
          <text x={cx[c]} y="16" text-anchor="middle" class="cst-ten-tap">
            {tenCot[c]}
          </text>
        </g>
      ))}
      {hopMode && (
        <>
          <text x={(cx[0]! + cx[1]!) / 2} y="16" text-anchor="middle" class="cst-ten-anh-xa">f</text>
          <text x={(cx[1]! + cx[2]!) / 2} y="16" text-anchor="middle" class="cst-ten-anh-xa">g</text>
        </>
      )}
      {!hopMode && (
        <text x={(cx[0]! + cx[1]!) / 2} y="16" text-anchor="middle" class="cst-ten-anh-xa">
          {dao ? '← đảo chiều' : 'f →'}
        </text>
      )}
      {muiTen.map((m, k) => (
        <line key={k} x1={m.x1} y1={m.y1} x2={m.x2} y2={m.y2} class={m.lop} marker-end={`url(#${id}-m)`} />
      ))}
      {cot.map((ds, c) =>
        ds.map((t, i) => {
          const dangChon = chon?.cot === c && chon.i === i;
          const tenNut = `Phần tử ${t} của ${tenCot[c]}`;
          return (
            <g
              key={`${c}-${i}`}
              role="button"
              tabIndex={0}
              aria-label={tenNut}
              aria-pressed={dangChon}
              class={`cst-nut-tap${dangChon ? ' cst-chon' : ''}${loiNut(c, i) ? ' cst-loi' : ''}`}
              onClick={() => bamNut(c, i)}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), bamNut(c, i))}
            >
              <circle cx={cx[c]} cy={y(c, i)} r="14" />
              <text x={cx[c]} y={y(c, i) + 5} text-anchor="middle">
                {t}
              </text>
            </g>
          );
        }),
      )}
    </svg>
  );

  const veBanDau = () => (setF(f0), setG(g0), setChon(null));

  if (hopMode) {
    const h_ = hop(f, g);
    const nx = nhanXetHop(X.length, Y.length, Z.length, f, g);
    const dd = chon?.cot === 0 ? duongDi(f, g, chon.i) : null;
    return (
      <Demo
        title={tieu_de ?? 'Ánh xạ hợp g ∘ f'}
        controls={
          <div class="tt-buttons">
            <button type="button" onClick={veBanDau}>
              Về ban đầu
            </button>
          </div>
        }
        readout={
          <>
            {dd && (
              <p class="cst-tot">
                Đường đi: {X[dd[0]]} → {Y[dd[1]]} → {Z[dd[2]]}, tức (g ∘ f)({X[dd[0]]}) = {Z[dd[2]]}.
              </p>
            )}
            <ul class="cst-ds-gon">
              {h_.map((z, x) => (
                <li key={x}>
                  (g ∘ f)({X[x]}) = g({Y[f[x]!]}) = {Z[z]}
                </li>
              ))}
            </ul>
            <p>
              f: {nhanPhanLoai(X.length, Y.length, f)}; g: {nhanPhanLoai(Y.length, Z.length, g)}; g ∘ f: {nhanPhanLoai(X.length, Z.length, h_)}.
            </p>
            {nx.length > 0 && (
              <ul class="cst-ds-gon">
                {nx.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            )}
          </>
        }
        note="Bấm một phần tử của X rồi một phần tử của Y để đổi ảnh qua f; bấm một phần tử của Y rồi của Z để đổi ảnh qua g. Bấm một phần tử của X để thấy đường đi của nó qua hai mũi tên."
      >
        {svg}
      </Demo>
    );
  }

  const pl = phanLoai(X.length, Y.length, f);
  const lyDo = [
    ...pl.vaCham.map(([a, b]) => `${X[a]} và ${X[b]} có cùng ảnh ${Y[f[a]!]}`),
    ...pl.khongCoTaoAnh.map((yy) => `${Y[yy]} không có tạo ảnh`),
  ];
  return (
    <Demo
      title={tieu_de ?? 'Ánh xạ ngược: đảo chiều mũi tên'}
      controls={
        <div class="tt-buttons">
          <button type="button" aria-pressed={dao} onClick={() => setDao((d) => !d)}>
            Đảo chiều mũi tên
          </button>
          <button type="button" onClick={() => (veBanDau(), setDao(false))}>
            Về ban đầu
          </button>
        </div>
      }
      readout={
        <>
          <p>
            f là {nhanPhanLoai(X.length, Y.length, f)}
            {lyDo.length ? ` (${lyDo.join('; ')})` : ''}.
          </p>
          {dao &&
            (dc.laAnhXa ? (
              <>
                <p class="cst-tot">Đảo chiều mọi mũi tên được một ánh xạ, đó là ánh xạ ngược f⁻¹: Y → X:</p>
                <ul class="cst-ds-gon">
                  {dc.nguoc!.map((x, yy) => (
                    <li key={yy}>
                      f⁻¹({Y[yy]}) = {X[x]}
                    </li>
                  ))}
                </ul>
                <p>Đi một vòng X → Y → X hay Y → X → Y đều về chỗ cũ: f⁻¹ ∘ f = id_X, f ∘ f⁻¹ = id_Y.</p>
              </>
            ) : (
              <>
                <p class="cst-loi">Đảo chiều được một quan hệ từ Y tới X, nhưng không phải ánh xạ:</p>
                <ul class="cst-ds-gon">
                  {dc.thua.map((yy) => (
                    <li key={`t${yy}`}>
                      từ {Y[yy]} đi ra {dc.taoAnh[yy]!.length} mũi tên (tới {lietKe(dc.taoAnh[yy]!.map((x) => X[x]!))}): {Y[yy]} có nhiều hơn một "ảnh", vì f không đơn ánh;
                    </li>
                  ))}
                  {dc.thieu.map((yy) => (
                    <li key={`k${yy}`}>
                      {Y[yy]} không có mũi tên nào đi ra: {Y[yy]} không có "ảnh", vì f không toàn ánh;
                    </li>
                  ))}
                </ul>
              </>
            ))}
        </>
      }
      note="Bấm một phần tử của X rồi một phần tử của Y để đổi ảnh. Bật “Đảo chiều mũi tên”: chiều ngược là ánh xạ đúng khi f là song ánh; chỗ hỏng được tô đỏ."
    >
      {svg}
    </Demo>
  );
}
