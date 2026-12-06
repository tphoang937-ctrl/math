/** Chạy BFS / DFS từng bước (hàng đợi, ngăn xếp, cây duyệt); bỏ cạnh để xem thành phần liên thông và cầu thay đổi. */
import { useMemo, useState } from 'preact/hooks';
import { Demo } from '../core';
import KhungDoThi, { tenCanh } from './KhungDoThi';
import { cau, duyetBFS, duyetDFS, lienThongManh, taoDoThi, thanhPhanLienThong, type CanhNhap, type DoThi } from './lib/do-thi';
import { viTriVong, type Diem } from './lib/ve-do-thi';

export interface DuyetDoThiProps {
  dinh: string[];
  canh: CanhNhap[];
  vi_tri?: Diem[];
  co_huong?: boolean;
  thuat_toan?: 'bfs' | 'dfs';
  /** nhãn đỉnh xuất phát; mặc định đỉnh đầu tiên */
  bat_dau?: string;
  tieu_de?: string;
}

const W = 360;
const H = 260;

export default function DuyetDoThi({ dinh, canh, vi_tri, co_huong = false, thuat_toan = 'bfs', bat_dau, tieu_de }: DuyetDoThiProps) {
  const goc = useMemo(() => taoDoThi(dinh, canh, co_huong), [dinh, canh, co_huong]);
  const pos = vi_tri ?? viTriVong(dinh.length, W, H, 95);
  const [tt, setTt] = useState<'bfs' | 'dfs'>(thuat_toan);
  const [s, setS] = useState(Math.max(0, bat_dau ? dinh.indexOf(bat_dau) : 0));
  const [k, setK] = useState(0);
  const [bo, setBo] = useState<number[]>([]);
  const [toThanhPhan, setToThanhPhan] = useState(false);

  // đồ thị sau khi bỏ cạnh: giữ nguyên chỉ số cạnh để vẽ cạnh bị bỏ bằng nét đứt
  const g: DoThi = useMemo(() => ({ ...goc, canh: goc.canh.filter((_, i) => !bo.includes(i)) }), [goc, bo]);
  const chiSoGoc = useMemo(() => goc.canh.map((_, i) => i).filter((i) => !bo.includes(i)), [goc, bo]);
  const kq = useMemo(() => (tt === 'bfs' ? duyetBFS(g, s) : duyetDFS(g, s)), [g, s, tt]);
  const buoc = kq.buoc[Math.min(k, kq.buoc.length - 1)]!;
  const daTham = new Set(buoc.daTham);
  const xong = new Set(kq.buoc.slice(0, k + 1).filter((b) => b.loai === 'xong').map((b) => b.dinh));
  const tp = useMemo(() => thanhPhanLienThong(g), [g]);
  const manh = useMemo(() => (g.coHuong ? lienThongManh(g) : []), [g]);
  const cauHienTai = useMemo(() => (g.coHuong ? [] : cau(g).map((i) => chiSoGoc[i]!)), [g, chiSoGoc]);
  const thuocTp = (v: number) => tp.findIndex((t) => t.includes(v));

  // cạnh cây: cạnh gốc (chưa bỏ) nối cha[v] với v, với v đã được thăm tới bước hiện tại
  const canhCay = new Set<number>();
  for (const v of buoc.daTham) {
    const p = kq.cha[v];
    if (p === null || p === undefined) continue;
    const i = goc.canh.findIndex((c, j) => !bo.includes(j) && ((c.u === p && c.v === v) || (!goc.coHuong && c.u === v && c.v === p)));
    if (i >= 0) canhCay.add(i);
  }

  const doi = (f: () => void) => {
    f();
    setK(0);
  };
  const ten = (v: number) => goc.nhan[v]!;
  const conLai = kq.buoc.length - 1 - k;

  return (
    <Demo
      title={tieu_de ?? 'Duyệt đồ thị theo chiều rộng và chiều sâu'}
      controls={
        <>
          <div class="ctrr-hang" role="radiogroup" aria-label="Thuật toán">
            <label class="tt-toggle">
              <input type="radio" name="tt" checked={tt === 'bfs'} onChange={() => doi(() => setTt('bfs'))} />
              BFS (chiều rộng)
            </label>
            <label class="tt-toggle">
              <input type="radio" name="tt" checked={tt === 'dfs'} onChange={() => doi(() => setTt('dfs'))} />
              DFS (chiều sâu)
            </label>
            <label class="tt-select">
              Đỉnh xuất phát{' '}
              <select value={s} onChange={(e) => doi(() => setS(Number((e.target as HTMLSelectElement).value)))}>
                {goc.nhan.map((t, i) => (
                  <option key={i} value={i}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div class="tt-buttons">
            <button type="button" onClick={() => setK((x) => Math.max(0, x - 1))} disabled={k === 0} aria-label="Bước trước">
              ◀ Bước trước
            </button>
            <button type="button" onClick={() => setK((x) => Math.min(kq.buoc.length - 1, x + 1))} disabled={conLai <= 0} aria-label="Bước sau">
              Bước sau ▶
            </button>
            <button type="button" onClick={() => setK(kq.buoc.length - 1)} aria-label="Chạy hết">
              Chạy hết ▶▶
            </button>
            <button type="button" onClick={() => setK(0)}>
              ↺ Về đầu
            </button>
          </div>
          <div class="ctrr-hang">
            <label class="tt-toggle">
              <input type="checkbox" checked={toThanhPhan} onChange={(e) => setToThanhPhan((e.target as HTMLInputElement).checked)} />
              Tô màu thành phần liên thông
            </label>
            {bo.length > 0 && (
              <button type="button" onClick={() => doi(() => setBo([]))}>
                Khôi phục mọi cạnh
              </button>
            )}
          </div>
        </>
      }
      readout={
        <>
          <p>
            Bước {k + 1}/{kq.buoc.length}:{' '}
            {buoc.loai === 'tham'
              ? buoc.tu === null
                ? `thăm đỉnh xuất phát ${ten(buoc.dinh)}.`
                : `từ ${ten(buoc.tu)} thăm ${ten(buoc.dinh)} (cạnh ${ten(buoc.tu)}${goc.coHuong ? '→' : '–'}${ten(buoc.dinh)} vào cây duyệt).`
              : tt === 'bfs'
                ? `${ten(buoc.dinh)} đã xét hết đỉnh kề, rời hàng đợi.`
                : `${ten(buoc.dinh)} không còn đỉnh kề chưa thăm: quay lui.`}
          </p>
          <p>
            Thứ tự thăm: <strong data-testid="thu-tu">{buoc.daTham.map(ten).join(', ')}</strong>
          </p>
          <p>
            {tt === 'bfs' ? 'Hàng đợi (đầu ← cuối)' : 'Ngăn xếp (đáy → đỉnh)'}:{' '}
            <span data-testid="cho">
              {buoc.cho.length ? buoc.cho.map((v) => <span key={v} class="ctrr-chip">{ten(v)}</span>) : '∅'}
            </span>
          </p>
          {tt === 'bfs' && conLai === 0 && (
            <p class="ctrr-chu-thich">Số bên cạnh đỉnh là mức BFS: số cạnh ít nhất từ {ten(s)} tới đỉnh đó.</p>
          )}
          <p data-testid="lien-thong">
            {tp.length === 1
              ? g.coHuong
                ? 'Đồ thị liên thông yếu'
                : 'Đồ thị liên thông.'
              : `Đồ thị có ${tp.length} thành phần liên thông${g.coHuong ? ' (yếu)' : ''}: ${tp.map((t) => `{${t.map(ten).join(', ')}}`).join(', ')}.`}
            {g.coHuong &&
              (manh.length === 1
                ? ' và liên thông mạnh.'
                : tp.length === 1
                  ? `, nhưng không liên thông mạnh: ${manh.length} thành phần liên thông mạnh ${manh.map((t) => `{${t.map(ten).join(', ')}}`).join(', ')}.`
                  : '')}
          </p>
          {!g.coHuong && (
            <p data-testid="cau">
              Cầu (bỏ đi thì tăng số thành phần): {cauHienTai.length ? cauHienTai.map((i) => tenCanh(goc, i)).join(', ') : 'không có'}.
            </p>
          )}
        </>
      }
      note="Bấm Bước sau để chạy từng bước; đỉnh viền đậm là đỉnh vừa xét, cạnh tô đậm là cạnh của cây duyệt. Bấm vào một cạnh để bỏ nó (bấm lại để khôi phục) rồi xem số thành phần liên thông và các cầu."
    >
      <KhungDoThi
        g={goc}
        pos={pos}
        W={W}
        H={H}
        lopDinh={(v) =>
          [
            daTham.has(v) ? 'da-tham' : '',
            xong.has(v) ? 'xong' : '',
            buoc.dinh === v ? 'hien-tai' : '',
            toThanhPhan ? `tp tp-${thuocTp(v) % 6}` : '',
          ].join(' ')
        }
        lopCanh={(i) => [bo.includes(i) ? 'bo' : '', canhCay.has(i) ? 'cay' : '', cauHienTai.includes(i) ? 'la-cau' : ''].join(' ')}
        phuDe={(v) => (tt === 'bfs' && daTham.has(v) && kq.muc[v]! >= 0 ? String(kq.muc[v]) : undefined)}
        onBamCanh={(i) => doi(() => setBo((b) => (b.includes(i) ? b.filter((x) => x !== i) : [...b, i])))}
        moTa="Đồ thị đang duyệt"
      />
    </Demo>
  );
}
