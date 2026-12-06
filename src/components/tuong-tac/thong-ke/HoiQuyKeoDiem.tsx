import { Fragment } from 'preact';
import { useMemo, useState } from 'preact/hooks';
import { Demo, Plot, FunctionGraph, Segment, Point, DraggablePoint, Slider, Toggle, clamp } from '../core';
import { fmt } from '../../../lib/math/format';
import { hoiQuy, duBao, sseDuong } from './lib/hoi-quy';
import './thong-ke.css';

const dau = (b: number, d: number) => (b < 0 ? ` − ${fmt(-b, d)}` : ` + ${fmt(b, d)}`);

/**
 * Biểu đồ phân tán với đường hồi quy bình phương nhỏ nhất. Kéo điểm để thấy đường, r, R² thay đổi;
 * bật phần dư; tự kẻ một đường để so SSE; xem khoảng tin cậy và khoảng dự báo tại x₀.
 */
export default function HoiQuyKeoDiem({
  x = [1, 2, 3, 4, 5, 6, 7, 8],
  y = [52, 55, 61, 60, 68, 70, 75, 79],
  nhan_x = 'x',
  nhan_y = 'y',
  x0,
}: {
  x?: number[];
  y?: number[];
  nhan_x?: string;
  nhan_y?: string;
  x0?: number;
}) {
  const goc = useMemo(() => hoiQuy(x, y), [x, y]);
  const xlo0 = Math.min(...x);
  const xhi0 = Math.max(...x);
  const ylo0 = Math.min(...y);
  const yhi0 = Math.max(...y);
  const px = (xhi0 - xlo0 || 1) * 0.12;
  const py = (yhi0 - ylo0 || 1) * 0.25;
  const X: [number, number] = [xlo0 - px, xhi0 + px];
  const Y: [number, number] = [ylo0 - py, yhi0 + py];

  const [pts, setPts] = useState<[number, number][]>(() => x.map((v, i) => [v, y[i]!]));
  const [phanDu, setPhanDu] = useState(true);
  const [tuKe, setTuKe] = useState(false);
  const [dai, setDai] = useState(false);
  const bRong = Math.max(2, Math.abs(goc.b1));
  const bMin = Math.floor(goc.b1 - bRong);
  const bMax = Math.ceil(goc.b1 + bRong);
  const aRong = Math.max(Math.abs(goc.b0), yhi0 - ylo0, 1);
  const aMin = Math.floor(goc.b0 - aRong);
  const aMax = Math.ceil(goc.b0 + aRong);
  const [a, setA] = useState(Math.round(goc.b0));
  const [b, setB] = useState(Math.round(goc.b1));
  const [xd, setXd] = useState(x0 ?? Math.round(goc.xbar * 2) / 2);

  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const m = hoiQuy(xs, ys);
  const d = duBao(m, xd);
  const sseTu = sseDuong(xs, ys, a, b);

  const fLine = useMemo(() => (t: number) => m.b0 + m.b1 * t, [m.b0, m.b1]);
  const fTu = useMemo(() => (t: number) => a + b * t, [a, b]);
  const band = (k: 0 | 1, s: 1 | -1) => (t: number) => {
    const dd = duBao(m, t);
    return dd.yhat + s * m.tc * (k === 0 ? dd.seTb : dd.seDb);
  };
  const bands = useMemo(() => [band(0, 1), band(0, -1), band(1, 1), band(1, -1)], [m.b0, m.b1, m.s, m.xbar, m.Sxx, m.n]);

  return (
    <Demo
      title="Hồi quy tuyến tính: kéo điểm, so đường thẳng"
      controls={
        <>
          <Toggle label="Hiện phần dư" checked={phanDu} onChange={setPhanDu} />
          <Toggle label="Tự kẻ đường thẳng" checked={tuKe} onChange={setTuKe} />
          {tuKe && (
            <>
              <Slider label="Hệ số chặn a của đường tự kẻ" value={a} min={aMin} max={aMax} step={0.1} onChange={setA} format={(v) => fmt(v, 1)} />
              <Slider label="Hệ số góc b của đường tự kẻ" value={b} min={bMin} max={bMax} step={0.01} onChange={setB} format={(v) => fmt(v, 2)} />
            </>
          )}
          <Toggle label="Hiện dải 95% (trung bình và dự báo)" checked={dai} onChange={setDai} />
          <Slider label={`Dự báo tại x₀ (${nhan_x})`} value={xd} min={X[0]} max={X[1]} step={(X[1] - X[0]) / 100} onChange={setXd} format={(v) => fmt(v, 2)} />
        </>
      }
      readout={
        <>
          <p class="tk-so">
            ŷ = {fmt(m.b0, 3)}
            {dau(m.b1, 3)}x; r = {fmt(m.r, 3)}; R² = {fmt(m.r2, 3)}; SSE = {fmt(m.SSE, 3)} (nhỏ nhất).
          </p>
          {tuKe && (
            <p class="tk-so">
              SSE của đường tự kẻ = {fmt(sseTu, 3)} (đường y = {fmt(a, 1)}
              {dau(b, 2)}x), lớn hơn mức nhỏ nhất {fmt(sseTu - m.SSE, 3)}.
            </p>
          )}
          <p class="tk-so">
            ŷ({fmt(xd, 2)}) = {fmt(d.yhat, 2)}; khoảng tin cậy 95% cho trung bình [{fmt(d.ciDuoi, 2)}; {fmt(d.ciTren, 2)}]; khoảng dự báo 95% cho một giá trị [{fmt(d.piDuoi, 2)}; {fmt(d.piTren, 2)}].
          </p>
        </>
      }
      note="Đường liền là đường bình phương nhỏ nhất: trong mọi đường thẳng, nó làm tổng bình phương các đoạn đứng (phần dư) bé nhất. Kéo một điểm ở mép ra xa: đường xoay mạnh – điểm có x xa trung bình ảnh hưởng lớn. Dải hẹp: khoảng tin cậy cho trung bình E(Y | x₀); dải rộng: khoảng dự báo cho một giá trị Y; cả hai phình ra khi x₀ xa x̄."
    >
      <Plot x={X} y={Y} width={560} height={340} label="Biểu đồ phân tán và đường hồi quy" xLabel={nhan_x} yLabel={nhan_y}>
        {dai && (
          <>
            <FunctionGraph f={bands[0]!} tone="tot" width={1.5} dashed />
            <FunctionGraph f={bands[1]!} tone="tot" width={1.5} dashed />
            <FunctionGraph f={bands[2]!} tone="phu" width={1.5} dashed />
            <FunctionGraph f={bands[3]!} tone="phu" width={1.5} dashed />
          </>
        )}
        <FunctionGraph f={fLine} tone="chinh" />
        {tuKe && <FunctionGraph f={fTu} tone="xau" width={2} dashed />}
        {phanDu &&
          pts.map(([px0, py0], i) => (
            <Segment key={`r${i}`} from={[px0, py0]} to={[px0, m.b0 + m.b1 * px0]} tone="xau" width={1.5} />
          ))}
        <Segment from={[xd, d.piDuoi]} to={[xd, d.piTren]} tone="phu" width={1.5} />
        <Point x={xd} y={d.yhat} tone="phu" r={4} />
        {pts.map(([px0, py0], i) => (
          <Fragment key={`p${i}`}>
            <DraggablePoint
              x={px0}
              y={py0}
              r={6}
              step={(Y[1] - Y[0]) / 100}
              label={`Điểm ${i + 1} (${nhan_x}, ${nhan_y})`}
              constrain={(u, v) => [clamp(u, X[0], X[1]), clamp(v, Y[0], Y[1])]}
              onChange={(u, v) => setPts((cu) => cu.map((p, j) => (j === i ? [u, v] : p)))}
            />
          </Fragment>
        ))}
      </Plot>
    </Demo>
  );
}
