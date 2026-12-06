/** Thuật toán Dijkstra chạy từng bước: bảng nhãn (khoảng cách, đỉnh trước), đỉnh cố định, cây đường đi ngắn nhất; sửa trọng số để thử. */
import { useMemo, useState } from 'preact/hooks';
import { Demo } from '../core';
import KhungDoThi, { tenCanh } from './KhungDoThi';
import { taoDoThi, type CanhNhap, type DoThi } from './lib/do-thi';
import { dijkstra, duongDi } from './lib/do-thi-trong-so';
import { viTriVong, type Diem } from './lib/ve-do-thi';

export interface DijkstraTungBuocProps {
  dinh: string[];
  canh: CanhNhap[];
  vi_tri?: Diem[];
  co_huong?: boolean;
  /** nhãn đỉnh nguồn; mặc định đỉnh đầu tiên */
  nguon?: string;
  tieu_de?: string;
}

const W = 360;
const H = 260;
const so = (x: number) => (x === Infinity ? '∞' : String(x));

export default function DijkstraTungBuoc({ dinh, canh, vi_tri, co_huong = false, nguon, tieu_de }: DijkstraTungBuocProps) {
  const goc = useMemo(() => taoDoThi(dinh, canh, co_huong), [dinh, canh, co_huong]);
  const pos = vi_tri ?? viTriVong(dinh.length, W, H, 95);
  const [trongSo, setTrongSo] = useState<number[]>(() => goc.canh.map((c) => c.w));
  const [s, setS] = useState(Math.max(0, nguon ? dinh.indexOf(nguon) : 0));
  const [k, setK] = useState(0); // số bước đã chạy
  const [chonCanh, setChonCanh] = useState<number | null>(null);
  const [loi, setLoi] = useState('');

  const g: DoThi = useMemo(() => ({ ...goc, canh: goc.canh.map((c, i) => ({ ...c, w: trongSo[i]! })) }), [goc, trongSo]);
  const kq = useMemo(() => dijkstra(g, s), [g, s]);
  const n = dinh.length;
  const buoc = kq.buoc.slice(0, k);
  const cuoi = buoc[buoc.length - 1];
  const d = cuoi?.d ?? dinh.map((_, i) => (i === s ? 0 : Infinity));
  const truoc = cuoi?.truoc ?? dinh.map(() => null);
  const coDinh = new Set(cuoi?.daCoDinh ?? []);
  const xong = k >= kq.buoc.length;
  const ten = (v: number) => dinh[v]!;

  // cạnh "đang xét": cạnh đi ra từ đỉnh vừa cố định tới đỉnh chưa cố định
  const xet = new Set<number>();
  if (cuoi && !xong)
    g.canh.forEach((c, i) => {
      const u = cuoi.chon;
      if ((c.u === u && !coDinh.has(c.v)) || (!g.coHuong && c.v === u && !coDinh.has(c.u))) xet.add(i);
    });
  // cạnh cây: cạnh nhẹ nhất nối truoc[v] với v
  const cay = new Set<number>();
  for (let v = 0; v < n; v++) {
    const u = truoc[v];
    if (u === null || u === undefined) continue;
    let tot = -1;
    g.canh.forEach((c, i) => {
      const khop = (c.u === u && c.v === v) || (!g.coHuong && c.u === v && c.v === u);
      if (khop && (tot < 0 || c.w < g.canh[tot]!.w)) tot = i;
    });
    if (tot >= 0) cay.add(tot);
  }

  const doiTrongSo = (i: number, v: number) => {
    if (!Number.isFinite(v)) return;
    if (v < 0) return setLoi('Dijkstra chỉ dùng cho trọng số không âm.');
    setLoi('');
    setTrongSo((t) => t.map((x, j) => (j === i ? v : x)));
    setK(0);
  };

  return (
    <Demo
      title={tieu_de ?? 'Thuật toán Dijkstra từng bước'}
      controls={
        <>
          <div class="ctrr-hang">
            <label class="tt-select">
              Đỉnh nguồn{' '}
              <select value={s} onChange={(e) => (setS(Number((e.target as HTMLSelectElement).value)), setK(0))}>
                {dinh.map((t, i) => (
                  <option key={i} value={i}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
            {chonCanh !== null && (
              <label class="tt-number">
                <span>Trọng số {tenCanh(g, chonCanh)}</span>
                <input type="number" min={0} step={1} value={trongSo[chonCanh]} onInput={(e) => doiTrongSo(chonCanh, Number((e.target as HTMLInputElement).value))} />
              </label>
            )}
          </div>
          <div class="tt-buttons">
            <button type="button" onClick={() => setK((x) => Math.max(0, x - 1))} disabled={k === 0} aria-label="Bước trước">
              ◀ Bước trước
            </button>
            <button type="button" onClick={() => setK((x) => Math.min(kq.buoc.length, x + 1))} disabled={xong} aria-label="Bước sau">
              Bước sau ▶
            </button>
            <button type="button" onClick={() => setK(kq.buoc.length)} aria-label="Chạy hết">
              Chạy hết ▶▶
            </button>
            <button type="button" onClick={() => setK(0)}>
              ↺ Về đầu
            </button>
            <button type="button" onClick={() => (setTrongSo(goc.canh.map((c) => c.w)), setK(0), setChonCanh(null), setLoi(''))}>
              Trọng số ban đầu
            </button>
          </div>
        </>
      }
      readout={
        <>
          {loi && <p role="alert">{loi}</p>}
          <p>
            {k === 0
              ? `Khởi tạo: d(${ten(s)}) = 0, mọi đỉnh khác ∞. Bấm Bước sau để cố định đỉnh có nhãn nhỏ nhất.`
              : xong
                ? 'Đã cố định mọi đỉnh tới được: nhãn bây giờ là khoảng cách ngắn nhất.'
                : `Bước ${k}: cố định ${ten(cuoi!.chon)} (nhãn ${so(cuoi!.d[cuoi!.chon]!)} nhỏ nhất trong các đỉnh chưa cố định), rồi cập nhật các đỉnh kề${cuoi!.capNhat.length ? `: ${cuoi!.capNhat.map((v) => `${ten(v)} → ${so(cuoi!.d[v]!)}`).join(', ')}` : ' (không nhãn nào giảm)'}.`}
          </p>
          <p>
            Đã cố định: <span data-testid="co-dinh">{(cuoi?.daCoDinh ?? []).length ? kq.buoc.slice(0, k).map((b) => ten(b.chon)).join(', ') : '∅'}</span>
          </p>
          <div class="ctrr-scroll">
            <table class="ctrr-bang ctrr-bang-dijkstra" aria-label="Bảng nhãn Dijkstra">
              <thead>
                <tr>
                  <th>Bước</th>
                  <th>Cố định</th>
                  {dinh.map((t, i) => (
                    <th key={i}>{t}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {buoc.map((b, j) => {
                  const daTruoc = new Set(kq.buoc.slice(0, j).map((x) => x.chon));
                  return (
                    <tr key={j} data-testid="dong-buoc">
                      <td>{j + 1}</td>
                      <td>{ten(b.chon)}</td>
                      {dinh.map((_, v) => (
                        <td key={v} class={daTruoc.has(v) ? 'mo' : b.capNhat.includes(v) ? 'giam' : v === b.chon ? 'chon' : ''}>
                          {daTruoc.has(v) ? '—' : b.d[v] === Infinity ? '∞' : `(${so(b.d[v]!)}, ${b.truoc[v] === null ? '–' : ten(b.truoc[v]!)})${v === b.chon ? '*' : ''}`}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p class="ctrr-chu-thich">Ô ghi (khoảng cách tạm thời, đỉnh trước); * là đỉnh được cố định ở bước đó; ô tô màu là nhãn vừa giảm; — là đỉnh đã cố định từ trước.</p>
          {xong && (
            <p data-testid="ket-qua">
              Khoảng cách từ {ten(s)}:{' '}
              {dinh
                .map((t, v) => {
                  if (v === s) return null;
                  const p = duongDi(kq.truoc, s, v);
                  return `${t}: ${so(kq.d[v]!)}${p ? ` (${p.map(ten).join(' → ')})` : ''}`;
                })
                .filter(Boolean)
                .join('; ')}
              .
            </p>
          )}
        </>
      }
      note="Bấm Bước sau để chạy. Số cạnh đỉnh là nhãn hiện tại; đỉnh tô đậm đã cố định; cạnh tô màu thuộc cây đường đi ngắn nhất, cạnh màu thứ hai là các cạnh vừa được xét. Bấm một cạnh để sửa trọng số của nó."
    >
      <KhungDoThi
        g={g}
        pos={pos}
        W={W}
        H={H}
        hienTrongSo
        phuDe={(v) => so(d[v]!)}
        lopDinh={(v) => [coDinh.has(v) ? 'xong' : '', cuoi?.chon === v && !xong ? 'hien-tai' : '', v === s ? 'xuat-phat' : ''].join(' ')}
        lopCanh={(i) => [cay.has(i) ? 'cay' : '', xet.has(i) && !cay.has(i) ? 'xet' : ''].join(' ')}
        onBamCanh={(i) => setChonCanh(i)}
        moTa="Đồ thị có trọng số cho thuật toán Dijkstra"
      />
    </Demo>
  );
}
