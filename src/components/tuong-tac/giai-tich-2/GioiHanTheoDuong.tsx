/**
 * Giới hạn hàm hai biến tại gốc: cho điểm tiến về (0, 0) theo nhiều đường khác nhau.
 * Hai đường cho hai giá trị khác nhau ⇒ giới hạn không tồn tại. Các đường cùng cho một giá trị thì chưa kết luận được.
 */
import { useMemo, useState, useEffect } from 'preact/hooks';
import { Plot, usePlot, FunctionGraph, Point, Slider, Select, Demo } from '../core';
import { fmt } from '../../../lib/math/format';
import Mat3D from './Mat3D';
import BanDoDuongMuc from './BanDoDuongMuc';
import { bienDichHam2, luoiMat, type Diem2, type Diem3 } from './lib/mat-cong';
import { HAM_GIOI_HAN, DUONG_TIEN, gioiHanDocDuong, ketLuanGioiHan, tenDuong } from './lib/gioi-han';

/** Đường gấp khúc theo toạ độ toán, vẽ trong <Plot>. */
export function DuongGapKhuc({ diem, tone = 'nhan', net = 3 }: { diem: Diem2[]; tone?: string; net?: number }) {
  const s = usePlot();
  return (
    <polyline
      class={`tt-${tone}`}
      style={{ stroke: 'var(--c)' }}
      fill="none"
      stroke-width={net}
      points={diem.map(([a, b]) => `${s.px(a).toFixed(1)},${s.py(b).toFixed(1)}`).join(' ')}
    />
  );
}

export default function GioiHanTheoDuong({ preset = '2xy', presets }: { preset?: string; presets?: string[] }) {
  const list = HAM_GIOI_HAN.filter((h) => !presets || presets.includes(h.id));
  const [id, setId] = useState(preset);
  const H = list.find((h) => h.id === id) ?? list[0]!;
  const f = useMemo(() => bienDichHam2(H.bieuThuc), [H.bieuThuc]);
  const [dId, setDId] = useState('thang');
  const D = DUONG_TIEN.find((d) => d.id === dId)!;
  const [k, setK] = useState(1);
  const [t, setT] = useState(0.6);
  const [quay, setQuay] = useState(-0.7);
  const [nghieng, setNghieng] = useState(0.6);
  const [ghi, setGhi] = useState<{ ten: string; L: number }[]>([]);
  useEffect(() => setGhi([]), [id]);

  const R: Diem2 = [-1.5, 1.5];
  const luoi = useMemo(() => luoiMat(f, R, R, 36), [f]);
  const luoiMin = useMemo(() => luoiMat(f, R, R, 80), [f]);
  const ts = useMemo(() => Array.from({ length: 241 }, (_, i) => -1.5 + (3 * i) / 240).filter((s) => Math.abs(s) > 1e-9), []);
  const trongKhung = ([a, b]: Diem2) => Math.abs(a) <= 1.5 && Math.abs(b) <= 1.5;
  const duong2: Diem2[] = ts.map((s) => D.diem(k, s)).filter(trongKhung);
  const duong3: Diem3[] = duong2.map(([a, b]) => [a, b, f(a, b)]);
  const P = D.diem(k, t);
  const giaTri = f(P[0], P[1]);
  const L = gioiHanDocDuong(f, D, k);
  const kl = ketLuanGioiHan(ghi.map((g) => g.L));
  const g = useMemo(() => (s: number) => f(...D.diem(k, s)), [f, D, k]);
  const tenD = tenDuong(D, k);
  const pad = (H.z[1] - H.z[0]) * 0.15;

  return (
    <Demo
      title="Tiến về gốc theo nhiều đường"
      controls={
        <>
          <Select label="Hàm" value={H.id} options={list.map((h) => ({ value: h.id, label: h.ten }))} onChange={setId} />
          <Select label="Đường" value={D.id} options={DUONG_TIEN.map((d) => ({ value: d.id, label: d.ten }))} onChange={setDId} />
          <Slider label="k" value={k} min={-3} max={3} step={0.1} onChange={setK} />
          <Slider label="tham số t trên đường" value={t} min={0.01} max={1} step={0.01} onChange={setT} />
          <div class="tt-buttons">
            <button type="button" onClick={() => setGhi([...ghi, { ten: tenD, L }])}>
              Ghi lại giới hạn dọc đường này
            </button>
            <button type="button" onClick={() => setGhi([])}>
              Xoá bảng
            </button>
          </div>
        </>
      }
      readout={
        <>
          <p>
            Trên {tenD}, tại t = {fmt(t, 2)}: điểm ({fmt(P[0], 3)}; {fmt(P[1], 3)}), f = {fmt(giaTri, 4)}. Khi t → 0, f → {fmt(L, 4)}.
          </p>
          {ghi.length > 0 && (
            <table class="tt-table">
              <tbody>
                {ghi.map((x, i) => (
                  <tr key={i}>
                    <td>{x.ten}</td>
                    <td>giới hạn ≈ {fmt(x.L, 4)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {kl === 'khong-ton-tai' && <p class="tt-bad">Hai đường cho hai giá trị khác nhau, nên giới hạn không tồn tại.</p>}
          {kl === 'chua-ket-luan' && ghi.length >= 2 && (
            <p>
              Các đường đã thử cho cùng một giá trị. Điều này chưa đủ để kết luận giới hạn tồn tại: cần chứng minh (ví dụ đánh giá kẹp), hoặc
              tìm một đường khác cho giá trị khác.
            </p>
          )}
        </>
      }
      note={`${H.ghiChu} Kéo hình 3D để xoay; đường đi được vẽ trên mặt, trên bản đồ đường mức và đồ thị f theo t bên dưới.`}
    >
      <div class="mc-doi">
        <Mat3D
          luoi={luoi}
          x={R}
          y={R}
          z={H.z}
          quay={quay}
          nghieng={nghieng}
          onXoay={(q, n) => {
            setQuay(q);
            setNghieng(n);
          }}
          lopPhu={{ duong: [{ diem: duong3, tone: 'nhan', net: 3 }], diem: [{ p: [P[0], P[1], giaTri], tone: 'xau' }] }}
          nhan={`mặt z = ${H.ten.replace('f = ', '')} và đường đi tới gốc`}
        />
        <BanDoDuongMuc luoi={luoiMin} x={R} y={R} z={H.z} soMuc={11} nhan="Bản đồ đường mức và đường đi tới gốc">
          <DuongGapKhuc diem={duong2} />
          <Point x={P[0]} y={P[1]} tone="xau" />
          <Point x={0} y={0} hollow tone="chinh" />
        </BanDoDuongMuc>
      </div>
      <Plot x={[-1, 1]} y={[H.z[0] - pad, H.z[1] + pad]} width={560} height={200} xLabel="t" yLabel="f" label={`Giá trị f dọc ${D.ten} theo t`}>
        <FunctionGraph f={g} tone="nhan" />
        <Point x={t} y={giaTri} tone="xau" />
        <Point x={0} y={L} hollow tone="chinh" />
      </Plot>
    </Demo>
  );
}
