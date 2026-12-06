import { useState } from 'preact/hooks';
import { Arrow, Demo, DraggablePoint, Label, Plot, Point, Segment, Select, Slider, clamp } from '../../core';
import { diem } from './chung/chu';

type V2 = [number, number];
export type AnhXaMau = 'ma-tran' | 'chieu' | 'tinh-tien' | 'binh-phuong' | 'tri-tuyet-doi';

export interface KiemTraTuyenTinhProps {
  anh_xa?: AnhXaMau;
}

const MAU: Record<AnhXaMau, { ten: string; tuyenTinh: boolean }> = {
  'ma-tran': { ten: 'T(x, y) = (2x − y, x + y)', tuyenTinh: true },
  chieu: { ten: 'T(x, y) = ((x + y)/2, (x + y)/2) (chiếu lên y = x)', tuyenTinh: true },
  'tinh-tien': { ten: 'T(x, y) = (x + 1, y − 0,5) (tịnh tiến)', tuyenTinh: false },
  'binh-phuong': { ten: 'T(x, y) = (x²/2, y)', tuyenTinh: false },
  'tri-tuyet-doi': { ten: 'T(x, y) = (|x|, y)', tuyenTinh: false },
};

export function anhXa(t: AnhXaMau, [x, y]: V2): V2 {
  switch (t) {
    case 'ma-tran':
      return [2 * x - y, x + y];
    case 'chieu':
      return [(x + y) / 2, (x + y) / 2];
    case 'tinh-tien':
      return [x + 1, y - 0.5];
    case 'binh-phuong':
      return [(x * x) / 2, y];
    case 'tri-tuyet-doi':
      return [Math.abs(x), y];
  }
}

const R = 6;
const luoi = (x: number, y: number): V2 => [clamp(Math.round(x * 2) / 2, -3, 3), clamp(Math.round(y * 2) / 2, -3, 3)];
const gan = (a: V2, b: V2) => Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9;
const cong = (a: V2, b: V2): V2 => [a[0] + b[0], a[1] + b[1]];
const nhan = (k: number, a: V2): V2 => [k * a[0], k * a[1]];

/**
 * Kiểm tra hai điều kiện tuyến tính T(u + v) = T(u) + T(v), T(ku) = kT(u) trên các ánh xạ mẫu ℝ² → ℝ².
 * Hình vẽ ở miền ảnh: T(u), T(v) và hình bình hành của chúng; T(u + v) trùng đỉnh thứ tư khi T cộng tính.
 */
export default function KiemTraTuyenTinh({ anh_xa = 'tinh-tien' }: KiemTraTuyenTinhProps) {
  const [t, setT] = useState<AnhXaMau>(anh_xa);
  const [u, setU] = useState<V2>([1, 0.5]);
  const [v, setV] = useState<V2>([-0.5, 1.5]);
  const [k, setK] = useState(-1.5);

  const Tu = anhXa(t, u);
  const Tv = anhXa(t, v);
  const tongAnh = cong(Tu, Tv);
  const anhTong = anhXa(t, cong(u, v));
  const kTu = nhan(k, Tu);
  const Tku = anhXa(t, nhan(k, u));
  const T0 = anhXa(t, [0, 0]);
  const congDung = gan(tongAnh, anhTong);
  const nhanDung = gan(kTu, Tku);
  const info = MAU[t];

  return (
    <Demo
      title="Ánh xạ này có tuyến tính không?"
      controls={
        <>
          <Select
            label="Ánh xạ T"
            value={t}
            options={(Object.keys(MAU) as AnhXaMau[]).map((x) => ({ value: x, label: MAU[x].ten }))}
            onChange={setT}
          />
          <Slider label="Hệ số k" value={k} min={-2} max={2} step={0.5} onChange={setK} />
        </>
      }
      readout={
        <div>
          <ul>
            <li>{gan(T0, [0, 0]) ? '✓ T(0) = 0.' : `✗ T(0) ≠ 0: T(0) = ${diem(T0)}.`}</li>
            <li data-cong={congDung ? 'dung' : 'sai'}>
              {congDung ? '✓' : '✗'} T(u + v) = {diem(anhTong)}
              {congDung ? ' bằng ' : ' khác '}T(u) + T(v) = {diem(tongAnh)}.
            </li>
            <li data-nhan={nhanDung ? 'dung' : 'sai'}>
              {nhanDung ? '✓' : '✗'} T(k·u) = {diem(Tku)}
              {nhanDung ? ' bằng ' : ' khác '}k·T(u) = {diem(kTu)}.
            </li>
          </ul>
          <p data-ket-luan={info.tuyenTinh ? 'tuyen-tinh' : 'khong'}>
            {info.tuyenTinh
              ? 'T tuyến tính: hai đẳng thức đúng với mọi u, v, k (hãy kéo thử). Để chứng minh phải biến đổi với u, v, k tổng quát.'
              : !congDung || !nhanDung
                ? 'Phản ví dụ ở trên cho thấy T không tuyến tính.'
                : 'Với u, v, k hiện tại chưa thấy vi phạm, nhưng T không tuyến tính: kéo tiếp hoặc đổi k.'}
          </p>
        </div>
      }
      note="Kéo u, v (mũi tên mảnh, ở miền xác định). Mũi tên đậm là ảnh: T(u) xanh dương, T(v) tím; đường đứt là hình bình hành tạo bởi T(u), T(v). T(u + v) màu xanh lá nếu trùng đỉnh T(u) + T(v), màu đỏ nếu lệch. Cũng vậy với T(k·u) và k·T(u)."
    >
      <Plot x={[-R, R]} y={[-R * 0.75, R * 0.75]} width={600} height={450} label={`Ảnh của u, v qua ánh xạ ${info.ten}`}>
        <Segment from={Tu} to={tongAnh} tone="nhat" width={1.5} dashed />
        <Segment from={Tv} to={tongAnh} tone="nhat" width={1.5} dashed />
        <Point x={tongAnh[0]} y={tongAnh[1]} r={5} tone="nhat" />
        <Arrow to={u} tone="chinh" width={1.2} />
        <Arrow to={v} tone="nhan" width={1.2} />
        <Arrow to={Tu} tone="chinh" />
        <Arrow to={Tv} tone="nhan" />
        <Arrow to={anhTong} tone={congDung ? 'tot' : 'xau'} width={2.5} />
        <Arrow to={Tku} tone={nhanDung ? 'tot' : 'xau'} width={2.5} />
        <Segment from={[0, 0]} to={kTu} tone="phu" width={2} dashed />
        <Label x={Tu[0] + 0.15} y={Tu[1] - 0.45} text="T(u)" tone="chinh" />
        <Label x={Tv[0] + 0.15} y={Tv[1] + 0.2} text="T(v)" tone="nhan" />
        <Label x={anhTong[0] + 0.2} y={anhTong[1] + 0.25} text="T(u + v)" tone={congDung ? 'tot' : 'xau'} />
        <Label x={Tku[0] + 0.2} y={Tku[1] - 0.45} text="T(k·u)" tone={nhanDung ? 'tot' : 'xau'} />
        <Label x={kTu[0] - 0.2} y={kTu[1] + 0.3} text="k·T(u)" tone="phu" anchor="end" />
        <Label x={u[0] + 0.1} y={u[1] + 0.2} text="u" tone="chinh" />
        <Label x={v[0] + 0.1} y={v[1] + 0.2} text="v" tone="nhan" />
        <DraggablePoint x={u[0]} y={u[1]} label="Đầu vectơ u" tone="chinh" step={0.5} constrain={luoi} onChange={(x, y) => setU([x, y])} />
        <DraggablePoint x={v[0]} y={v[1]} label="Đầu vectơ v" tone="nhan" step={0.5} constrain={luoi} onChange={(x, y) => setV([x, y])} />
      </Plot>
    </Demo>
  );
}
