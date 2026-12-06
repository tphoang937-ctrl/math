/** Kruskal và Prim chạy từng bước trên cùng một đồ thị có trọng số: cạnh nhận, cạnh loại (tạo chu trình), lát cắt của Prim. */
import { useMemo, useState } from 'preact/hooks';
import { Demo } from '../core';
import KhungDoThi, { tenCanh } from './KhungDoThi';
import { taoDoThi, type CanhNhap } from './lib/do-thi';
import { kruskal, prim } from './lib/do-thi-trong-so';
import { viTriVong, type Diem } from './lib/ve-do-thi';

export interface CayKhungNhoNhatProps {
  dinh: string[];
  canh: CanhNhap[];
  vi_tri?: Diem[];
  thuat_toan?: 'kruskal' | 'prim';
  /** đỉnh xuất phát của Prim */
  bat_dau?: string;
  tieu_de?: string;
}

const W = 360;
const H = 260;

export default function CayKhungNhoNhat({ dinh, canh, vi_tri, thuat_toan = 'kruskal', bat_dau, tieu_de }: CayKhungNhoNhatProps) {
  const g = useMemo(() => taoDoThi(dinh, canh), [dinh, canh]);
  const pos = vi_tri ?? viTriVong(dinh.length, W, H, 95);
  const [tt, setTt] = useState(thuat_toan);
  const [s, setS] = useState(Math.max(0, bat_dau ? dinh.indexOf(bat_dau) : 0));
  const [k, setK] = useState(0);
  const kr = useMemo(() => kruskal(g), [g]);
  const pr = useMemo(() => prim(g, s), [g, s]);
  const soBuoc = tt === 'kruskal' ? kr.buoc.length : pr.buoc.length;
  const ten = (v: number) => dinh[v]!;
  const tc = (i: number) => `${tenCanh(g, i)} (${g.canh[i]!.w})`;

  let cay: number[];
  let loai: number[] = [];
  let xet: number[] = [];
  let trongCay = new Set<number>();
  let nhatKy: string[];
  if (tt === 'kruskal') {
    const b = kr.buoc.slice(0, k);
    cay = b.filter((x) => x.nhan).map((x) => x.canh);
    loai = b.filter((x) => !x.nhan).map((x) => x.canh);
    const ke = kr.buoc[k];
    if (ke) xet = [ke.canh];
    nhatKy = b.map((x) => `${tc(x.canh)}: ${x.nhan ? 'nhận' : 'loại vì tạo chu trình với các cạnh đã nhận'}`);
  } else {
    const b = pr.buoc.slice(0, k);
    cay = b.map((x) => x.canh);
    trongCay = new Set([s, ...b.map((x) => x.them)]);
    xet = g.canh.map((_, i) => i).filter((i) => trongCay.has(g.canh[i]!.u) !== trongCay.has(g.canh[i]!.v));
    nhatKy = b.map((x) => `thêm ${ten(x.them)} qua cạnh ${tc(x.canh)}`);
  }
  const tong = cay.reduce((a, i) => a + g.canh[i]!.w, 0);
  const xong = k >= soBuoc;

  return (
    <Demo
      title={tieu_de ?? 'Cây khung nhỏ nhất: Kruskal và Prim'}
      controls={
        <>
          <div class="ctrr-hang" role="radiogroup" aria-label="Thuật toán">
            <label class="tt-toggle">
              <input type="radio" name="ckn" checked={tt === 'kruskal'} onChange={() => (setTt('kruskal'), setK(0))} />
              Kruskal
            </label>
            <label class="tt-toggle">
              <input type="radio" name="ckn" checked={tt === 'prim'} onChange={() => (setTt('prim'), setK(0))} />
              Prim
            </label>
            {tt === 'prim' && (
              <label class="tt-select">
                Xuất phát{' '}
                <select value={s} onChange={(e) => (setS(Number((e.target as HTMLSelectElement).value)), setK(0))}>
                  {dinh.map((t, i) => (
                    <option key={i} value={i}>
                      {t}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
          <div class="tt-buttons">
            <button type="button" onClick={() => setK((x) => Math.max(0, x - 1))} disabled={k === 0} aria-label="Bước trước">
              ◀ Bước trước
            </button>
            <button type="button" onClick={() => setK((x) => Math.min(soBuoc, x + 1))} disabled={xong} aria-label="Bước sau">
              Bước sau ▶
            </button>
            <button type="button" onClick={() => setK(soBuoc)} aria-label="Chạy hết">
              Chạy hết ▶▶
            </button>
            <button type="button" onClick={() => setK(0)}>
              ↺ Về đầu
            </button>
          </div>
        </>
      }
      readout={
        <>
          <p>
            {tt === 'kruskal'
              ? xong
                ? 'Xong: đã đủ n − 1 cạnh (hoặc hết cạnh).'
                : `Cạnh xét tiếp theo (nhẹ nhất trong các cạnh chưa xét): ${tc(kr.buoc[k]!.canh)}.`
              : xong
                ? 'Xong: mọi đỉnh đã vào cây.'
                : `Cây hiện có {${[...trongCay].sort((a, b) => a - b).map(ten).join(', ')}}; chọn cạnh nhẹ nhất trong các cạnh nối cây với phần còn lại (tô màu thứ hai).`}
          </p>
          <p data-testid="tong">
            Đã nhận {cay.length} cạnh, tổng trọng số {tong}
            {xong && cay.length === dinh.length - 1 ? ': đây là cây khung nhỏ nhất.' : '.'}
          </p>
          <ol data-testid="nhat-ky" class="ctrr-nhat-ky">
            {nhatKy.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ol>
        </>
      }
      note="Bấm Bước sau để chạy. Cạnh tô đậm thuộc cây; cạnh nét đứt đỏ bị loại vì tạo chu trình; cạnh màu thứ hai là cạnh đang xét (Kruskal) hoặc các cạnh của lát cắt (Prim). Hai thuật toán cho cùng tổng trọng số."
    >
      <KhungDoThi
        g={g}
        pos={pos}
        W={W}
        H={H}
        hienTrongSo
        lopDinh={(v) => (tt === 'prim' ? [trongCay.has(v) || (k === 0 && v === s) ? 'xong' : '', v === s ? 'xuat-phat' : ''].join(' ') : '')}
        lopCanh={(i) => [cay.includes(i) ? 'cay' : '', loai.includes(i) ? 'loai' : '', xet.includes(i) && !cay.includes(i) ? 'xet' : ''].join(' ')}
        moTa="Đồ thị có trọng số để tìm cây khung nhỏ nhất"
      />
    </Demo>
  );
}
