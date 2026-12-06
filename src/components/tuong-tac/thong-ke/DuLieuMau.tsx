import { useState } from 'preact/hooks';
import { Demo, Plot, DraggablePoint, Segment, Polygon, Label, clamp } from '../core';
import { fmt } from '../../../lib/math/format';
import { moTa, hopRau } from './lib/mo-ta';
import './thong-ke.css';

export interface DuLieuMauProps {
  du_lieu: number[];
  /** khoảng vẽ trục số */
  mien?: [number, number];
  /** bước làm tròn khi kéo */
  buoc?: number;
  ten_bien?: string;
}

/**
 * Dải điểm dữ liệu kéo được trên trục số, kèm biểu đồ hộp và các đặc trưng mẫu.
 * Kéo một điểm ra xa để thấy x̄ và S nhạy với ngoại lai, còn Me và IQR thì không.
 */
export default function DuLieuMau({ du_lieu, mien, buoc = 1, ten_bien = 'x' }: DuLieuMauProps) {
  const [xs, setXs] = useState(du_lieu);
  const lo = mien?.[0] ?? Math.min(...du_lieu) - 5;
  const hi = mien?.[1] ?? Math.max(...du_lieu) + 5;
  const m = moTa(xs);
  const h = hopRau(xs);
  // xếp chồng các điểm trùng giá trị
  const tang: Record<string, number> = {};
  const yDiem = xs.map((x) => {
    const k = String(x);
    tang[k] = (tang[k] ?? 0) + 1;
    return 0.6 + 0.55 * (tang[k]! - 1);
  });
  const yMax = Math.max(3.2, ...yDiem.map((y) => y + 0.6));
  const doi = (i: number, x: number) => setXs((cu) => cu.map((v, j) => (j === i ? x : v)));
  const yb = -1.3; // tâm biểu đồ hộp

  return (
    <Demo
      title="Kéo dữ liệu: trung bình, trung vị, độ lệch chuẩn và biểu đồ hộp"
      controls={
        <div class="tk-hang">
          <button type="button" onClick={() => setXs(du_lieu)}>
            Khôi phục dữ liệu ban đầu
          </button>
        </div>
      }
      readout={
        <>
          <p class="tk-so">
            n = {m.n}; <strong>x̄ = {fmt(m.mean, 3)}</strong>; <strong>Me = {fmt(m.median, 3)}</strong>; S = {fmt(m.s, 3)}; S² = {fmt(m.variance, 3)}; CV = {fmt((100 * m.s) / m.mean, 1)}%
          </p>
          <p class="tk-so">
            Min = {fmt(m.min)}; Q1 = {fmt(m.q1, 3)}; Q3 = {fmt(m.q3, 3)}; Max = {fmt(m.max)}; IQR = {fmt(m.iqr, 3)}; rào trên Q3 + 1,5·IQR = {fmt(h.raoTren, 3)}
          </p>
          <p>Ngoại lai: {h.ngoaiLai.length ? h.ngoaiLai.map((v) => fmt(v)).join('; ') : 'không có'}</p>
        </>
      }
      note="Chấm đỏ là x̄ (điểm cân bằng của dải điểm), vạch xanh là trung vị. Hộp trải từ Q1 tới Q3, râu kéo tới điểm xa nhất còn nằm trong rào 1,5·IQR; điểm ngoài rào là ngoại lai."
    >
      <Plot x={[lo, hi]} y={[-2.4, yMax]} width={480} height={240} label={`Dữ liệu ${ten_bien} trên trục số và biểu đồ hộp`} xLabel={ten_bien} yLabel="">
        <Polygon points={[[h.q1, yb - 0.45], [h.q3, yb - 0.45], [h.q3, yb + 0.45], [h.q1, yb + 0.45]]} tone="phu" opacity={0.25} />
        <Segment from={[h.q2, yb - 0.45]} to={[h.q2, yb + 0.45]} tone="tot" />
        <Segment from={[h.rauDuoi, yb]} to={[h.q1, yb]} tone="phu" />
        <Segment from={[h.q3, yb]} to={[h.rauTren, yb]} tone="phu" />
        <Segment from={[h.rauDuoi, yb - 0.25]} to={[h.rauDuoi, yb + 0.25]} tone="phu" />
        <Segment from={[h.rauTren, yb - 0.25]} to={[h.rauTren, yb + 0.25]} tone="phu" />
        {h.ngoaiLai.map((v, i) => (
          <Label key={i} x={v} y={yb - 0.15} text="∗" tone="xau" anchor="middle" />
        ))}
        <Segment from={[m.mean, 0]} to={[m.mean, yMax]} tone="xau" dashed />
        <Segment from={[m.median, 0]} to={[m.median, yMax]} tone="tot" dashed />
        <Label x={m.mean} y={yMax - 0.3} text="x̄" tone="xau" anchor="middle" />
        <Label x={m.median} y={yMax - 0.75} text="Me" tone="tot" anchor="middle" />
        {xs.map((x, i) => (
          <DraggablePoint
            key={i}
            x={x}
            y={yDiem[i]!}
            step={buoc}
            r={7}
            tone="chinh"
            label={`Giá trị thứ ${i + 1}`}
            constrain={(nx) => [clamp(Math.round(nx / buoc) * buoc, lo, hi), yDiem[i]!]}
            onChange={(nx) => doi(i, nx)}
          />
        ))}
      </Plot>
    </Demo>
  );
}
