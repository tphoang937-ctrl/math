import { useState } from 'preact/hooks';
import { Arrow, Demo, DraggablePoint, FunctionGraph, Label, Plot, Point, Polygon, Segment, Select, Slider } from '../../core';
import { so } from './chung/chu';

type V2 = [number, number];
export type TapCon = 'duong-qua-goc' | 'duong-khong-qua-goc' | 'goc-phan-tu-1' | 'hai-truc' | 'parabol' | 'mat-phang';

export interface KiemTraKhongGianConProps {
  tap?: TapCon;
}

const EPS = 1e-9;
const R = 5;

const TAP: Record<TapCon, { ten: string; laKgc: boolean; u: V2; v: V2; k: number }> = {
  'duong-qua-goc': { ten: 'Đường thẳng y = x/2 (đi qua gốc)', laKgc: true, u: [2, 1], v: [-1, -0.5], k: -1.5 },
  'duong-khong-qua-goc': { ten: 'Đường thẳng y = x/2 + 1 (không qua gốc)', laKgc: false, u: [0, 1], v: [2, 2], k: 2 },
  'goc-phan-tu-1': { ten: 'Góc phần tư thứ nhất: x ≥ 0, y ≥ 0', laKgc: false, u: [1, 2], v: [2, 0.5], k: -1 },
  'hai-truc': { ten: 'Hợp của hai trục toạ độ', laKgc: false, u: [2, 0], v: [0, 1.5], k: 2 },
  parabol: { ten: 'Parabol y = x²/2', laKgc: false, u: [1, 0.5], v: [-2, 2], k: 2 },
  'mat-phang': { ten: 'Cả mặt phẳng ℝ²', laKgc: true, u: [1, 2], v: [2, -1], k: -1.5 },
};

export function thuocTap(t: TapCon, [x, y]: V2): boolean {
  switch (t) {
    case 'duong-qua-goc':
      return Math.abs(y - x / 2) < EPS;
    case 'duong-khong-qua-goc':
      return Math.abs(y - x / 2 - 1) < EPS;
    case 'goc-phan-tu-1':
      return x >= -EPS && y >= -EPS;
    case 'hai-truc':
      return Math.abs(x) < EPS || Math.abs(y) < EPS;
    case 'parabol':
      return Math.abs(y - (x * x) / 2) < EPS;
    case 'mat-phang':
      return true;
  }
}

/** Điểm thuộc tập gần p (dùng để ràng buộc điểm kéo). */
export function chieuVaoTap(t: TapCon, [x, y]: V2): V2 {
  const lam = (a: number) => Math.round(a * 100) / 100 + 0;
  switch (t) {
    case 'duong-qua-goc':
    case 'duong-khong-qua-goc': {
      const c = t === 'duong-qua-goc' ? 0 : 1;
      // chiếu lên đường thẳng qua (0, c), phương (2, 1); làm tròn hoành độ rồi tính tung độ để luôn nằm đúng trên đường
      const s = (2 * x + (y - c)) / 5;
      const px = lam(2 * s);
      return [px, px / 2 + c];
    }
    case 'goc-phan-tu-1':
      return [Math.max(0, lam(x)), Math.max(0, lam(y))];
    case 'hai-truc':
      return Math.abs(x) < Math.abs(y) ? [0, lam(y)] : [lam(x), 0];
    case 'parabol': {
      const px = lam(x);
      return [px, (px * px) / 2];
    }
    case 'mat-phang':
      return [lam(x), lam(y)];
  }
}

const hien = ([x, y]: V2) => `(${so(Math.round(x * 100) / 100)}; ${so(Math.round(y * 100) / 100)})`;

/**
 * Kiểm tra một tập con S của ℝ² có phải không gian con: chứa 0, đóng với phép cộng, đóng với phép nhân vô hướng.
 * Kéo u, v (luôn nằm trong S) và đổi k để tìm phản ví dụ.
 */
export default function KiemTraKhongGianCon({ tap = 'duong-khong-qua-goc' }: KiemTraKhongGianConProps) {
  const [t, setT] = useState<TapCon>(tap);
  const [u, setU] = useState<V2>(TAP[tap].u);
  const [v, setV] = useState<V2>(TAP[tap].v);
  const [k, setK] = useState(TAP[tap].k);
  const chon = (x: TapCon) => {
    setT(x);
    setU(TAP[x].u);
    setV(TAP[x].v);
    setK(TAP[x].k);
  };

  const tong: V2 = [u[0] + v[0], u[1] + v[1]];
  const ku: V2 = [k * u[0], k * u[1]];
  const co0 = thuocTap(t, [0, 0]);
  const coTong = thuocTap(t, tong);
  const coKu = thuocTap(t, ku);
  const viPham = !co0 || !coTong || !coKu;
  const info = TAP[t];

  return (
    <Demo
      title="Tập con này có phải không gian con của ℝ²?"
      controls={
        <>
          <Select
            label="Tập con S"
            value={t}
            options={(Object.keys(TAP) as TapCon[]).map((x) => ({ value: x, label: TAP[x].ten }))}
            onChange={chon}
          />
          <Slider label="Hệ số k" value={k} min={-3} max={3} step={0.5} onChange={setK} />
        </>
      }
      readout={
        <div>
          <ul>
            <li>{co0 ? '✓ S chứa vectơ 0.' : '✗ S không chứa vectơ 0.'}</li>
            <li>
              {coTong ? '✓ u + v thuộc S' : '✗ u + v không thuộc S'}: u + v = {hien(tong)}.
            </li>
            <li>
              {coKu ? '✓ k·u thuộc S' : '✗ k·u không thuộc S'}: k·u = {hien(ku)}.
            </li>
          </ul>
          <p data-ket-luan={info.laKgc ? 'la' : 'khong'}>
            {info.laKgc
              ? 'S là không gian con: với mọi u, v thuộc S và mọi số k, ba điều kiện trên luôn đúng. Thử kéo u, v và đổi k.'
              : viPham
                ? 'Phản ví dụ ở trên cho thấy S không phải không gian con.'
                : 'Với u, v, k hiện tại chưa thấy vi phạm, nhưng S không phải không gian con: kéo tiếp hoặc đổi k để tìm phản ví dụ.'}
          </p>
        </div>
      }
      note="Hai điểm u, v chỉ kéo được trong S. Mũi tên u + v và k·u có màu xanh nếu còn trong S, màu đỏ nếu ra ngoài."
    >
      <Plot x={[-R, R]} y={[-R * 0.75, R * 0.75]} width={600} height={450} label={`Hình vẽ của tập ${info.ten}`}>
        {t === 'mat-phang' && <Polygon points={[[-R, -R], [R, -R], [R, R], [-R, R]]} tone="phu" opacity={0.12} />}
        {t === 'goc-phan-tu-1' && <Polygon points={[[0, 0], [R, 0], [R, R], [0, R]]} tone="phu" opacity={0.18} />}
        {t === 'duong-qua-goc' && <FunctionGraph f={(x) => x / 2} tone="phu" width={4} />}
        {t === 'duong-khong-qua-goc' && <FunctionGraph f={(x) => x / 2 + 1} tone="phu" width={4} />}
        {t === 'parabol' && <FunctionGraph f={(x) => (x * x) / 2} tone="phu" width={4} />}
        {t === 'hai-truc' && (
          <>
            <Segment from={[-R, 0]} to={[R, 0]} tone="phu" width={4} />
            <Segment from={[0, -R]} to={[0, R]} tone="phu" width={4} />
          </>
        )}
        <Point x={0} y={0} tone={co0 ? 'tot' : 'xau'} r={5} />
        <Arrow to={tong} tone={coTong ? 'tot' : 'xau'} width={2} />
        <Arrow to={ku} tone={coKu ? 'tot' : 'xau'} width={2} />
        <Arrow to={u} tone="chinh" />
        <Arrow to={v} tone="nhan" />
        <Label x={tong[0] + 0.15} y={tong[1] + 0.25} text="u + v" tone={coTong ? 'tot' : 'xau'} />
        <Label x={ku[0] + 0.15} y={ku[1] - 0.45} text="k·u" tone={coKu ? 'tot' : 'xau'} />
        <Label x={u[0] - 0.45} y={u[1] + 0.2} text="u" tone="chinh" />
        <Label x={v[0] + 0.2} y={v[1] - 0.4} text="v" tone="nhan" />
        <DraggablePoint x={u[0]} y={u[1]} label="Đầu vectơ u" tone="chinh" step={0.25} constrain={(x, y) => chieuVaoTap(t, [x, y])} onChange={(x, y) => setU([x, y])} />
        <DraggablePoint x={v[0]} y={v[1]} label="Đầu vectơ v" tone="nhan" step={0.25} constrain={(x, y) => chieuVaoTap(t, [x, y])} onChange={(x, y) => setV([x, y])} />
      </Plot>
    </Demo>
  );
}
