/** Vẽ đồ thị bằng chuột và xem bậc, định lý bắt tay, ma trận kề, ma trận liên thuộc, danh sách kề cập nhật theo. */
import { useMemo, useState } from 'preact/hooks';
import { Demo } from '../core';
import KhungDoThi, { tenCanh } from './KhungDoThi';
import { bac, bacRa, bacVao, danhSachKe, laDonDoThi, maTranKe, maTranLienThuoc, taoDoThi, type CanhNhap, type DoThi } from './lib/do-thi';
import { viTriVong, type Diem } from './lib/ve-do-thi';

export interface DoThiCoBanProps {
  dinh?: string[];
  canh?: CanhNhap[];
  /** toạ độ đỉnh trong khung 360×260; bỏ trống thì xếp trên đường tròn */
  vi_tri?: Diem[];
  co_huong?: boolean;
  cho_khuyen?: boolean;
  tieu_de?: string;
}

const W = 360;
const H = 260;
const NHAN_MOI = 'abcdefghijklmnopqrstuvwxyz'.split('');

function MaTran({ ten, hang, cot, M, tien }: { ten: string; hang: string[]; cot: string[]; M: number[][]; tien: string }) {
  return (
    <div class="ctrr-scroll">
      <table class="ctrr-bang" aria-label={ten}>
        <caption class="ctrr-chu-thich">{ten}</caption>
        <thead>
          <tr>
            <th />
            {cot.map((c, j) => (
              <th key={j}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {M.map((h, i) => (
            <tr key={i}>
              <th>{hang[i]}</th>
              {h.map((x, j) => (
                <td key={j} data-testid={`${tien}-${i}-${j}`} class={x ? 'bat' : ''}>
                  {x}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function DoThiCoBan({ dinh = ['a', 'b', 'c', 'd'], canh = [], vi_tri, co_huong = false, cho_khuyen = false, tieu_de }: DoThiCoBanProps) {
  const [g, setG] = useState<DoThi>(() => taoDoThi(dinh, canh, co_huong));
  const [pos, setPos] = useState<Diem[]>(() => vi_tri ?? viTriVong(dinh.length, W, H, 95));
  const [cheDo, setCheDo] = useState<'noi' | 'xoa'>('noi');
  const [chon, setChon] = useState<number | null>(null);
  const [hienLienThuoc, setHienLienThuoc] = useState(false);
  const [thongBao, setThongBao] = useState('');

  const doiHuong = (v: boolean) => setG((x) => ({ ...x, coHuong: v }));

  const bamDinh = (i: number) => {
    setThongBao('');
    if (cheDo === 'xoa') {
      setG((x) => {
        const giu = x.nhan.map((_, k) => k).filter((k) => k !== i);
        const moi = new Map(giu.map((k, j) => [k, j]));
        return {
          ...x,
          nhan: giu.map((k) => x.nhan[k]!),
          canh: x.canh.filter((c) => c.u !== i && c.v !== i).map((c) => ({ ...c, u: moi.get(c.u)!, v: moi.get(c.v)! })),
        };
      });
      setPos((p) => p.filter((_, k) => k !== i));
      setChon(null);
      return;
    }
    if (chon === null) return setChon(i);
    if (chon === i && !cho_khuyen) return setChon(null);
    const u = chon;
    setG((x) => ({ ...x, canh: [...x.canh, { u, v: i, w: 1 }] }));
    setChon(null);
  };

  const bamCanh = (i: number) => {
    if (cheDo !== 'xoa') return;
    setG((x) => ({ ...x, canh: x.canh.filter((_, k) => k !== i) }));
  };

  const bamNen = (p: Diem) => {
    if (cheDo !== 'noi') return;
    if (chon !== null) return setChon(null);
    const ten = NHAN_MOI.find((t) => !g.nhan.includes(t));
    if (!ten || g.nhan.length >= 12) return setThongBao('Tối đa 12 đỉnh.');
    setG((x) => ({ ...x, nhan: [...x.nhan, ten] }));
    setPos((ps) => [...ps, p]);
  };

  const d = useMemo(() => bac(g), [g]);
  const vao = useMemo(() => bacVao(g), [g]);
  const ra = useMemo(() => bacRa(g), [g]);
  const A = useMemo(() => maTranKe(g), [g]);
  const M = useMemo(() => maTranLienThuoc(g), [g]);
  const L = useMemo(() => danhSachKe(g), [g]);
  const m = g.canh.length;
  const coKhuyen = g.canh.some((c) => c.u === c.v);
  const loai = laDonDoThi(g)
    ? g.coHuong
      ? 'đơn đồ thị có hướng'
      : 'đơn đồ thị'
    : `${g.coHuong ? 'đa đồ thị có hướng' : 'đa đồ thị'} (${[coKhuyen ? 'có khuyên' : '', g.canh.some((c, i) => g.canh.findIndex((e) => (e.u === c.u && e.v === c.v) || (!g.coHuong && e.u === c.v && e.v === c.u)) !== i) ? 'có cạnh song song' : ''].filter(Boolean).join(', ')})`;
  const coLap = g.nhan.filter((_, i) => d[i] === 0);
  const treo = g.nhan.filter((_, i) => d[i] === 1);
  const le = g.nhan.filter((_, i) => d[i]! % 2 === 1);

  return (
    <Demo
      title={tieu_de ?? 'Vẽ đồ thị, đọc bậc và ma trận'}
      controls={
        <>
          <div class="ctrr-hang" role="radiogroup" aria-label="Chế độ">
            <label class="tt-toggle">
              <input type="radio" name="che-do" checked={cheDo === 'noi'} onChange={() => (setCheDo('noi'), setChon(null))} />
              Thêm đỉnh / nối cạnh
            </label>
            <label class="tt-toggle">
              <input type="radio" name="che-do" checked={cheDo === 'xoa'} onChange={() => (setCheDo('xoa'), setChon(null))} />
              Xoá đỉnh / cạnh
            </label>
          </div>
          <div class="ctrr-hang">
            <label class="tt-toggle">
              <input type="checkbox" checked={g.coHuong} onChange={(e) => doiHuong((e.target as HTMLInputElement).checked)} />
              Có hướng
            </label>
            <label class="tt-toggle">
              <input type="checkbox" checked={hienLienThuoc} onChange={(e) => setHienLienThuoc((e.target as HTMLInputElement).checked)} />
              Ma trận liên thuộc
            </label>
            <div class="tt-buttons">
              <button type="button" onClick={() => (setG(taoDoThi(dinh, canh, co_huong)), setPos(vi_tri ?? viTriVong(dinh.length, W, H, 95)), setChon(null))}>
                Về ban đầu
              </button>
              <button type="button" onClick={() => (setG((x) => ({ ...x, canh: [] })), setChon(null))}>
                Xoá hết cạnh
              </button>
            </div>
          </div>
        </>
      }
      readout={
        <>
          {thongBao && <p role="alert">{thongBao}</p>}
          <p data-testid="loai-do-thi">
            {g.nhan.length} đỉnh, {m} {g.coHuong ? 'cung' : 'cạnh'}: {loai}.
          </p>
          <div class="ctrr-scroll">
            <table class="ctrr-bang" aria-label="Bậc của các đỉnh">
              <tbody>
                <tr>
                  <th>Đỉnh</th>
                  {g.nhan.map((t, i) => (
                    <td key={i}>{t}</td>
                  ))}
                </tr>
                {g.coHuong ? (
                  <>
                    <tr>
                      <th>bậc ra deg⁺</th>
                      {g.nhan.map((t, i) => (
                        <td key={i} data-testid={`bac-ra-${t}`}>
                          {ra[i]}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <th>bậc vào deg⁻</th>
                      {g.nhan.map((t, i) => (
                        <td key={i} data-testid={`bac-vao-${t}`}>
                          {vao[i]}
                        </td>
                      ))}
                    </tr>
                  </>
                ) : (
                  <tr>
                    <th>bậc deg</th>
                    {g.nhan.map((t, i) => (
                      <td key={i} data-testid={`bac-${t}`} class={d[i]! % 2 ? 'le' : ''}>
                        {d[i]}
                      </td>
                    ))}
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <p data-testid="bat-tay">
            {g.coHuong
              ? `Tổng bậc ra = ${ra.reduce((a, b) => a + b, 0)}, tổng bậc vào = ${vao.reduce((a, b) => a + b, 0)}, bằng số cung: ${m} cung.`
              : `Tổng các bậc: ${d.join(' + ') || '0'} = ${2 * m} = 2 · ${m} (mỗi cạnh góp 2 đầu mút).`}
          </p>
          {!g.coHuong && (
            <p data-testid="dinh-dac-biet">
              Đỉnh bậc lẻ: {le.length ? `${le.join(', ')} (${le.length} đỉnh, luôn là số chẵn)` : 'không có'}.
              {coLap.length > 0 && ` Đỉnh cô lập: ${coLap.join(', ')}.`}
              {treo.length > 0 && ` Đỉnh treo: ${treo.join(', ')}.`}
            </p>
          )}
          <div class="ctrr-ma-tran-doi">
            <MaTran ten="Ma trận kề A" hang={g.nhan} cot={g.nhan} M={A} tien="A" />
            {hienLienThuoc && <MaTran ten="Ma trận liên thuộc M" hang={g.nhan} cot={g.canh.map((_, j) => `e${j + 1}`)} M={M} tien="M" />}
            <div>
              <p class="ctrr-chu-thich">Danh sách kề{g.coHuong ? ' (đỉnh kề sau)' : ''}</p>
              <ul class="ctrr-danh-sach-ke">
                {g.nhan.map((t, i) => (
                  <li key={i}>
                    {t}: {L[i]!.map((v) => g.nhan[v]).join(', ') || '∅'}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          {hienLienThuoc && m > 0 && (
            <p class="ctrr-chu-thich">
              {g.canh.map((_, j) => `e${j + 1} = ${tenCanh(g, j)}`).join('; ')}
            </p>
          )}
        </>
      }
      note="Bấm vào chỗ trống để thêm đỉnh; bấm lần lượt hai đỉnh để nối một cạnh (bấm lại cặp đó để thêm cạnh song song); kéo đỉnh để đổi cách vẽ. Ở chế độ xoá, bấm vào đỉnh hoặc cạnh để xoá."
    >
      <KhungDoThi
        g={g}
        pos={pos}
        W={W}
        H={H}
        dangChon={chon}
        phuDe={(i) => (g.coHuong ? `${ra[i]}/${vao[i]}` : String(d[i]))}
        lopDinh={(i) => (!g.coHuong && d[i]! % 2 ? 'le' : '')}
        onBamDinh={bamDinh}
        onBamCanh={cheDo === 'xoa' ? bamCanh : undefined}
        onBamNen={bamNen}
        onKeoDinh={(i, p) => setPos((ps) => ps.map((q, k) => (k === i ? p : q)))}
        moTa="Đồ thị đang vẽ"
      />
    </Demo>
  );
}
