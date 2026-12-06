/** Tự vẽ một nét qua mọi cạnh (Euler) hoặc đi qua mọi đỉnh đúng một lần (Hamilton), đối chiếu với điều kiện của định lý. */
import { useMemo, useState } from 'preact/hooks';
import { Demo } from '../core';
import KhungDoThi from './KhungDoThi';
import { bac, kiemTraDirac, kiemTraOre, phanLoaiEuler, taoDoThi, timChuTrinhHamilton, timDuongHamilton, timEuler, type CanhNhap } from './lib/do-thi';
import { viTriVong, type Diem } from './lib/ve-do-thi';

export interface EulerHamiltonProps {
  dinh: string[];
  canh: CanhNhap[];
  vi_tri?: Diem[];
  che_do?: 'euler' | 'hamilton';
  /** cho đổi giữa hai chế độ */
  doi_che_do?: boolean;
  tieu_de?: string;
}

const W = 360;
const H = 260;

export default function EulerHamilton({ dinh, canh, vi_tri, che_do = 'euler', doi_che_do = true, tieu_de }: EulerHamiltonProps) {
  const g = useMemo(() => taoDoThi(dinh, canh), [dinh, canh]);
  const pos = vi_tri ?? viTriVong(dinh.length, W, H, 95);
  const [cheDo, setCheDo] = useState(che_do);
  const [duong, setDuong] = useState<number[]>([]); // dãy đỉnh đã đi
  const [canhDi, setCanhDi] = useState<number[]>([]); // Euler: dãy chỉ số cạnh đã đi
  const [loi, setLoi] = useState('');
  const d = useMemo(() => bac(g), [g]);
  const pl = useMemo(() => phanLoaiEuler(g), [g]);
  const dirac = useMemo(() => kiemTraDirac(g), [g]);
  const ore = useMemo(() => kiemTraOre(g), [g]);
  const ten = (v: number) => g.nhan[v]!;
  const m = g.canh.length;
  const n = g.nhan.length;

  const lamLai = () => {
    setDuong([]);
    setCanhDi([]);
    setLoi('');
  };

  const bamDinh = (v: number) => {
    setLoi('');
    if (!duong.length) return setDuong([v]);
    const u = duong[duong.length - 1]!;
    if (cheDo === 'euler') {
      const ci = g.canh.findIndex((c, i) => !canhDi.includes(i) && ((c.u === u && c.v === v) || (c.u === v && c.v === u)));
      if (ci < 0) {
        const coCanh = g.canh.some((c) => (c.u === u && c.v === v) || (c.u === v && c.v === u));
        return setLoi(coCanh ? `Không còn cạnh ${ten(u)}–${ten(v)} chưa đi.` : `${ten(u)} và ${ten(v)} không kề nhau.`);
      }
      setCanhDi([...canhDi, ci]);
      setDuong([...duong, v]);
      return;
    }
    // Hamilton
    const ke = g.canh.some((c) => (c.u === u && c.v === v) || (c.u === v && c.v === u));
    if (v === duong[0] && duong.length === n && ke) return setDuong([...duong, v]);
    if (duong.length > n) return;
    if (!ke) return setLoi(`${ten(u)} và ${ten(v)} không kề nhau.`);
    if (duong.includes(v)) return setLoi(`Đỉnh ${ten(v)} đã đi qua rồi.`);
    setDuong([...duong, v]);
  };

  const lui = () => {
    setLoi('');
    setDuong(duong.slice(0, -1));
    if (cheDo === 'euler') setCanhDi(canhDi.slice(0, -1));
  };

  const xemLoiGiai = () => {
    setLoi('');
    if (cheDo === 'euler') {
      const e = timEuler(g);
      if (!e) return setLoi('Đồ thị này không có đường đi hay chu trình Euler.');
      setDuong(e.dinh);
      setCanhDi(e.canh);
    } else {
      const c = timChuTrinhHamilton(g);
      if (c) return setDuong([...c, c[0]!]);
      const p = timDuongHamilton(g);
      if (p) {
        setDuong(p);
        return setLoi('Không có chu trình Hamilton; đây là một đường đi Hamilton.');
      }
      setLoi('Không có đường đi Hamilton.');
    }
  };

  let tienDo = '';
  if (cheDo === 'euler') {
    tienDo = `Đã đi ${canhDi.length}/${m} cạnh`;
    if (canhDi.length === m && m > 0) tienDo += duong[0] === duong[duong.length - 1] ? ': đây là một chu trình Euler.' : ': đây là một đường đi Euler.';
    else if (duong.length) tienDo += `, đang ở ${ten(duong[duong.length - 1]!)}.`;
    else tienDo += '. Bấm một đỉnh để bắt đầu.';
  } else {
    const kin = duong.length === n + 1;
    tienDo = kin ? 'Đã khép kín: đây là một chu trình Hamilton.' : `Đã qua ${duong.length}/${n} đỉnh`;
    if (!kin && duong.length === n) {
      const u = duong[n - 1]!;
      const coKhep = g.canh.some((c) => (c.u === u && c.v === duong[0]) || (c.v === u && c.u === duong[0]));
      tienDo += coKhep ? `: đường đi Hamilton; bấm ${ten(duong[0]!)} để khép thành chu trình.` : `: đường đi Hamilton, nhưng ${ten(u)} không kề ${ten(duong[0]!)} nên chưa khép được.`;
    } else if (!kin) tienDo += duong.length ? '.' : '. Bấm một đỉnh để bắt đầu.';
  }

  const daQua = new Set(duong);
  return (
    <Demo
      title={tieu_de ?? (cheDo === 'euler' ? 'Vẽ một nét qua mọi cạnh' : 'Đi qua mọi đỉnh đúng một lần')}
      controls={
        <>
          {doi_che_do && (
            <div class="ctrr-hang" role="radiogroup" aria-label="Bài toán">
              <label class="tt-toggle">
                <input type="radio" name="eh" checked={cheDo === 'euler'} onChange={() => (setCheDo('euler'), lamLai())} />
                Euler (mỗi cạnh đúng một lần)
              </label>
              <label class="tt-toggle">
                <input type="radio" name="eh" checked={cheDo === 'hamilton'} onChange={() => (setCheDo('hamilton'), lamLai())} />
                Hamilton (mỗi đỉnh đúng một lần)
              </label>
            </div>
          )}
          <div class="tt-buttons">
            <button type="button" onClick={lui} disabled={!duong.length}>
              ◀ Lùi một bước
            </button>
            <button type="button" onClick={lamLai}>
              ↺ Làm lại
            </button>
            <button type="button" onClick={xemLoiGiai}>
              Xem một lời giải
            </button>
          </div>
        </>
      }
      readout={
        <>
          {loi && <p role="alert">{loi}</p>}
          <p data-testid="tien-do">{tienDo}</p>
          {duong.length > 0 && <p>Hành trình: {duong.map(ten).join(' → ')}</p>}
          {cheDo === 'euler' ? (
            <p data-testid="ket-luan">
              {pl.dinhLe.length ? `Có ${pl.dinhLe.length} đỉnh bậc lẻ: ${pl.dinhLe.map(ten).join(', ')}. ` : 'Mọi đỉnh có bậc chẵn. '}
              {pl.loai === 'chu-trinh'
                ? 'Đồ thị có chu trình Euler (xuất phát ở đâu cũng được).'
                : pl.loai === 'duong-di'
                  ? `Đồ thị có đường đi Euler, phải bắt đầu ở ${ten(pl.dinhLe[0]!)} hoặc ${ten(pl.dinhLe[1]!)}, nhưng không có chu trình Euler.`
                  : `Không có đường đi hay chu trình Euler: ${pl.lyDo}`}
            </p>
          ) : (
            <p data-testid="dieu-kien">
              n = {n}, bậc nhỏ nhất δ = {dirac.bacMin}. Dirac (δ ≥ n/2): {dirac.thoa ? 'thoả, nên chắc chắn có chu trình Hamilton' : 'không thoả'}. Ore (deg u + deg v ≥ n với mọi u, v không kề):{' '}
              {ore.thoa ? 'thoả' : ore.capViPham ? `không thoả (${ten(ore.capViPham[0])}, ${ten(ore.capViPham[1])}: ${d[ore.capViPham[0]]} + ${d[ore.capViPham[1]]} < ${n})` : 'không áp dụng'}
              {!dirac.thoa && !ore.thoa ? '. Hai điều kiện chỉ là đủ: không thoả thì chưa kết luận được, phải tự tìm hoặc chứng minh không có.' : '.'}
            </p>
          )}
        </>
      }
      note={
        cheDo === 'euler'
          ? 'Bấm lần lượt các đỉnh để đi; mỗi lần đi dùng một cạnh chưa đi nối hai đỉnh. Đỉnh viền đứt là đỉnh bậc lẻ, số nhỏ cạnh đỉnh là bậc.'
          : 'Bấm lần lượt các đỉnh kề nhau, mỗi đỉnh một lần; khi đã qua đủ mọi đỉnh, bấm lại đỉnh đầu để khép chu trình.'
      }
    >
      <KhungDoThi
        g={g}
        pos={pos}
        W={W}
        H={H}
        phuDe={(v) => String(d[v])}
        lopDinh={(v) =>
          [
            cheDo === 'euler' && d[v]! % 2 ? 'le' : '',
            daQua.has(v) ? 'da-tham' : '',
            duong[duong.length - 1] === v ? 'hien-tai' : '',
            duong[0] === v ? 'xuat-phat' : '',
          ].join(' ')
        }
        lopCanh={(i) => {
          if (cheDo === 'euler') return canhDi.includes(i) ? 'cay' : '';
          const c = g.canh[i]!;
          for (let k = 0; k + 1 < duong.length; k++) {
            const [a, b] = [duong[k]!, duong[k + 1]!];
            if ((c.u === a && c.v === b) || (c.u === b && c.v === a)) {
              // với cạnh song song chỉ tô cạnh đầu tiên
              const dau = g.canh.findIndex((e) => (e.u === a && e.v === b) || (e.u === b && e.v === a));
              if (dau === i) return 'cay';
            }
          }
          return '';
        }}
        onBamDinh={bamDinh}
        moTa="Đồ thị để đi"
      />
    </Demo>
  );
}
