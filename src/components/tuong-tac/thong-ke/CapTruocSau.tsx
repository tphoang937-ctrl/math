import { useMemo, useState } from 'preact/hooks';
import { Demo, Plot, Segment, Point, Label, Slider, ticks } from '../core';
import { fmt } from '../../../lib/math/format';
import { createRng, sampleNormal } from '../xac-suat/lib/ngau-nhien';
import { tCap, sdHieu, tHaiMau } from './lib/so-sanh';
import { ghiP } from './lib/kiem-dinh';
import './thong-ke.css';

/**
 * Dữ liệu theo cặp: mỗi đoạn nối hai lần đo của một đối tượng. Hệ số tương quan r giữa hai lần đo
 * quyết định S_d, nên kiểm định cặp mạnh hơn hẳn việc (sai lầm) coi hai cột là hai mẫu độc lập.
 */
export default function CapTruocSau({
  n: n0 = 36,
  m1 = 7.25,
  s1 = 0.996,
  m2 = 8.25,
  s2 = 1.317,
  r: r0 = 0.45,
  nhan1 = 'Trước',
  nhan2 = 'Sau',
  hat_giong = 3,
}: {
  n?: number;
  m1?: number;
  s1?: number;
  m2?: number;
  s2?: number;
  r?: number;
  nhan1?: string;
  nhan2?: string;
  hat_giong?: number;
}) {
  const [n, setN] = useState(n0);
  const [r, setR] = useState(r0);
  const z = useMemo(() => {
    const rng = createRng(hat_giong);
    return Array.from({ length: 200 }, () => [sampleNormal(rng), sampleNormal(rng)] as const);
  }, [hat_giong]);
  const cap = z.slice(0, n).map(([a, b]) => [m1 + s1 * a, m2 + s2 * (r * a + Math.sqrt(Math.max(0, 1 - r * r)) * b)] as const);
  const sd = sdHieu(s1, s2, r);
  const k = tCap({ dbar: m1 - m2, sd, n });
  const w = tHaiMau({ n1: n, m1, s1, n2: n, m2, s2 });
  const lo = Math.min(m1 - 3.2 * s1, m2 - 3.2 * s2);
  const hi = Math.max(m1 + 3.2 * s1, m2 + 3.2 * s2);
  return (
    <Demo
      title="Dữ liệu theo cặp: vì sao phải dùng hiệu của từng đối tượng"
      controls={
        <>
          <Slider label="Hệ số tương quan r giữa hai lần đo" value={r} min={-0.5} max={0.95} step={0.01} onChange={setR} format={(v) => fmt(v, 2)} />
          <Slider label="Số cặp n" value={n} min={5} max={200} step={1} onChange={(v) => setN(Math.round(v))} />
        </>
      }
      readout={
        <>
          <p class="tk-so">
            <strong>Kiểm định cặp:</strong> S_d = {fmt(sd, 3)} (bằng √(S₁² + S₂² − 2rS₁S₂)); SE = S_d/√n = {fmt(k.se, 3)}; t = {fmt(k.t, 3)} (df = {k.df}); {ghiP(k.p2)} (hai phía).
          </p>
          <p class="tk-so">
            <strong>Nếu coi nhầm là hai mẫu độc lập:</strong> SE = √(S₁²/n + S₂²/n) = {fmt(w.welch.se, 3)}; t = {fmt(w.welch.t, 3)}; {ghiP(w.welch.p2)}.
          </p>
        </>
      }
      note={`Mỗi đoạn là một đối tượng, nối lần đo "${nhan1}" với "${nhan2}"; xanh là tăng, đỏ là giảm. Số liệu trong khung tính từ bảng tóm tắt (trung bình, độ lệch chuẩn, r); các đoạn là một mẫu minh hoạ có đúng tương quan đó. r càng lớn, các đoạn càng "song song", hiệu ít phân tán, S_d nhỏ và t lớn.`}
    >
      <Plot x={[-0.45, 1.3]} y={[lo, hi]} width={420} height={260} axes={false} label="Hai lần đo trên cùng đối tượng" xLabel="" yLabel="">
        {ticks(lo, hi, 5).map((v) => (
          <Label key={v} x={-0.42} y={v} text={fmt(v)} anchor="start" tone="nhat" />
        ))}
        {cap.map(([a, b], i) => (
          <Segment key={i} from={[0, a]} to={[1, b]} tone={b >= a ? 'tot' : 'xau'} width={1} />
        ))}
        <Point x={0} y={m1} r={6} tone="chinh" />
        <Point x={1} y={m2} r={6} tone="chinh" />
        <Segment from={[0, m1]} to={[1, m2]} tone="chinh" width={3} />
        <Label x={0} y={hi - (hi - lo) * 0.04} text={nhan1} anchor="middle" tone="chinh" />
        <Label x={1} y={hi - (hi - lo) * 0.04} text={nhan2} anchor="middle" tone="chinh" />
      </Plot>
    </Demo>
  );
}
