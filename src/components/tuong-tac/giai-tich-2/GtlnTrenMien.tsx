/**
 * Giá trị lớn nhất, nhỏ nhất của hàm liên tục trên miền đóng, bị chặn, theo ba bước:
 * (1) điểm dừng bên trong, (2) điểm tới hạn trên từng cạnh của biên và các đỉnh, (3) so sánh giá trị.
 * Bản đồ đường mức có điểm dò kéo được; mặt 3D chỉ vẽ phần nằm trên miền.
 */
import { useMemo, useState } from 'preact/hooks';
import { DraggablePoint, Point, Select, Demo, clamp } from '../core';
import { fmt } from '../../../lib/math/format';
import BanDoDuongMuc from './BanDoDuongMuc';
import Mat3D, { type Tone } from './Mat3D';
import { DuongGapKhuc } from './ve2d';
import { MAU_MIEN } from './lib/mau-chuong-3';
import { bienDichHam2, luoiMat, type Diem2, type Diem3 } from './lib/mat-cong';
import { ungVienGtln, type LoaiUngVien, type UngVien } from './lib/toi-uu';

const tron = (v: number) => fmt(Math.round(v * 1000) / 1000, 3);
const diemStr = (p: Diem2) => `(${tron(p[0])}; ${tron(p[1])})`;
const TONE: Record<LoaiUngVien, Tone> = { trong: 'chinh', bien: 'phu', dinh: 'nhan' };
const TEN: Record<LoaiUngVien, string> = { trong: 'điểm dừng bên trong', bien: 'điểm tới hạn trên cạnh', dinh: 'đỉnh' };

export default function GtlnTrenMien({ preset = 'chu-nhat', presets }: { preset?: string; presets?: string[] }) {
  const list = MAU_MIEN.filter((m) => !presets || presets.includes(m.id));
  const [id, setId] = useState(preset);
  const M = list.find((m) => m.id === id) ?? list[0]!;
  const f = useMemo(() => bienDichHam2(M.f), [M.f]);
  const [[x0, x1], [y0, y1]] = M.mien.khung;
  const lx = (x1 - x0) * 0.15;
  const ly = (y1 - y0) * 0.15;
  const X: Diem2 = [x0 - lx, x1 + lx];
  const Y: Diem2 = [y0 - ly, y1 + ly];
  const luoi = useMemo(() => luoiMat(f, X, Y, 70), [f, M.id]);
  const fTrenMien = useMemo(() => (x: number, y: number) => (M.mien.trong(x, y) ? f(x, y) : NaN), [f, M.id]);
  const luoi3 = useMemo(() => luoiMat(fTrenMien, [x0, x1], [y0, y1], 30), [fTrenMien]);
  const kq = useMemo(() => ungVienGtln(f, M.mien), [f, M.id]);
  const [buoc, setBuoc] = useState<'1' | '2' | '3'>('3');
  const [d, setD] = useState<Diem2>([(x0 + x1) / 2, (y0 + y1) / 2]);
  const [quay, setQuay] = useState(-0.8);
  const [nghieng, setNghieng] = useState(0.55);
  const [daChon, setDaChon] = useState(id);
  if (daChon !== id) {
    setDaChon(id);
    setD([(x0 + x1) / 2, (y0 + y1) / 2]);
  }

  const hien = kq.ungVien.filter((u) => buoc !== '1' || u.loai === 'trong');
  const tol = 1e-6 * Math.max(1, Math.abs(kq.lonNhat.f), Math.abs(kq.nhoNhat.f));
  const laMax = (u: UngVien) => buoc === '3' && Math.abs(u.f - kq.lonNhat.f) < tol;
  const laMin = (u: UngVien) => buoc === '3' && Math.abs(u.f - kq.nhoNhat.f) < tol;
  const maxs = kq.ungVien.filter((u) => Math.abs(u.f - kq.lonNhat.f) < tol);
  const mins = kq.ungVien.filter((u) => Math.abs(u.f - kq.nhoNhat.f) < tol);
  const bien = useMemo(
    () => M.mien.canh.map((c) => Array.from({ length: 121 }, (_, i) => c.r(c.t[0] + ((c.t[1] - c.t[0]) * i) / 120))),
    [M.id],
  );
  const trongMien = M.mien.trong(d[0], d[1]);
  const tone = (u: UngVien): Tone => (laMax(u) ? 'tot' : laMin(u) ? 'xau' : TONE[u.loai]);

  return (
    <Demo
      title="Giá trị lớn nhất và nhỏ nhất trên miền đóng, bị chặn"
      controls={
        <>
          {list.length > 1 && <Select label="Hàm và miền" value={M.id} options={list.map((m) => ({ value: m.id, label: `${m.ten} trên ${m.mienTen}` }))} onChange={setId} />}
          <Select
            label="Bước"
            value={buoc}
            options={[
              { value: '1', label: '1. Điểm dừng bên trong' },
              { value: '2', label: '2. Thêm biên: cạnh và đỉnh' },
              { value: '3', label: '3. So sánh các giá trị' },
            ]}
            onChange={setBuoc}
          />
        </>
      }
      readout={
        <>
          <p>
            Điểm dò {diemStr(d)}: {trongMien ? `f ≈ ${fmt(f(d[0], d[1]), 4)}` : 'nằm ngoài miền'}.
          </p>
          <p>
            {hien.length === 0
              ? 'Không có điểm dừng nào nằm hẳn bên trong miền.'
              : hien.map((u, i) => (
                  <span key={i}>
                    {i > 0 ? '; ' : ''}
                    {diemStr(u.p)} ({TEN[u.loai]}): f = {tron(u.f)}
                  </span>
                ))}
          </p>
          {buoc === '3' && (
            <p class="tt-ok">
              GTLN = {tron(kq.lonNhat.f)} tại {maxs.map((u) => diemStr(u.p)).join(', ')}; GTNN = {tron(kq.nhoNhat.f)} tại{' '}
              {mins.map((u) => diemStr(u.p)).join(', ')}.
            </p>
          )}
        </>
      }
      note={`Miền: ${M.mienTen}. Kéo điểm dò để đọc giá trị f. Màu ứng viên: xanh dương – điểm dừng bên trong, cam – điểm tới hạn trên cạnh, tím – đỉnh; ở bước 3, xanh lá là nơi đạt GTLN, đỏ là nơi đạt GTNN. Mặt 3D chỉ vẽ phần nằm trên miền.`}
    >
      <div class="mc-doi">
        <BanDoDuongMuc luoi={luoi} x={X} y={Y} z={M.z} soMuc={12} nhan={`Đường mức của f = ${M.f} trên ${M.mienTen}`}>
          {bien.map((b, i) => (
            <DuongGapKhuc key={i} diem={b} tone="chinh" net={3} />
          ))}
          {hien.map((u, i) => (
            <Point key={i} x={u.p[0]} y={u.p[1]} r={laMax(u) || laMin(u) ? 6 : 4.5} tone={tone(u)} />
          ))}
          <DraggablePoint x={d[0]} y={d[1]} onChange={(a, b) => setD([clamp(a, X[0], X[1]), clamp(b, Y[0], Y[1])])} label="Điểm dò" step={0.05} />
        </BanDoDuongMuc>
        <Mat3D
          luoi={luoi3}
          x={[x0, x1]}
          y={[y0, y1]}
          z={M.z}
          quay={quay}
          nghieng={nghieng}
          onXoay={(a, b) => {
            setQuay(a);
            setNghieng(b);
          }}
          lopPhu={{
            duong: bien.map((b) => ({ diem: b.map(([a, c]) => [a, c, f(a, c)] as Diem3), tone: 'chinh' as Tone, net: 2 })),
            diem: hien.map((u) => ({ p: [u.p[0], u.p[1], u.f] as Diem3, tone: tone(u) })),
          }}
          nhan={`mặt z = ${M.f} trên ${M.mienTen}`}
        />
      </div>
    </Demo>
  );
}
