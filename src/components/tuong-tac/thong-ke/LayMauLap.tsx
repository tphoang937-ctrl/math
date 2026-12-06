import { useMemo, useState } from 'preact/hooks';
import { Demo, Plot, FunctionGraph, Polygon, Point, Segment, Slider, Select, Toggle } from '../core';
import { fmt } from '../../../lib/math/format';
import { TONG_THE, layMauLap, chiaLop } from './lib/lay-mau';
import { trungBinh, doLechChuan } from './lib/mo-ta';
import './thong-ke.css';

type Ten = keyof typeof TONG_THE;
const TOI_DA = 3000;

/**
 * Lấy mẫu lặp: mỗi lần lấy một mẫu cỡ n từ tổng thể, ghi lại x̄.
 * Histogram các x̄ dần khớp N(μ; σ²/n) dù tổng thể lệch hay hai đỉnh (định lý giới hạn trung tâm).
 */
export default function LayMauLap({ tong_the = 'lech-phai', n: n0 = 5, hat_giong = 1 }: { tong_the?: Ten; n?: number; hat_giong?: number }) {
  const [ten, setTen] = useState<Ten>(tong_the);
  const [n, setN] = useState(n0);
  const [soLan, setSoLan] = useState(0);
  const [luot, setLuot] = useState(0);
  const [chuan, setChuan] = useState(true);
  const tt = TONG_THE[ten];
  const seed = hat_giong + 7919 * luot;
  const { trungBinh: xb, mauCuoi } = useMemo(() => layMauLap(tt, n, soLan, seed), [ten, n, soLan, seed]);
  const datLai = () => setSoLan(0);
  const se = tt.sigma / Math.sqrt(n);
  const [a, b] = tt.mien;
  const lop = chiaLop(xb, a, b, 60);
  const w = (b - a) / 60;
  const fChuan = (x: number) => Math.exp(-(((x - tt.mu) / se) ** 2) / 2) / (se * Math.sqrt(2 * Math.PI));
  const yMax2 = Math.max(fChuan(tt.mu), ...lop.map((l) => l.dem / (Math.max(1, xb.length) * w))) * 1.1;
  const yMax1 = Math.max(...Array.from({ length: 200 }, (_, i) => tt.matDo(a + ((b - a) * i) / 199))) * 1.25;

  return (
    <Demo
      title="Lấy mẫu lặp: phân phối của trung bình mẫu"
      controls={
        <>
          <Slider label="Cỡ mẫu n" value={n} min={1} max={100} step={1} onChange={(v) => { setN(Math.round(v)); datLai(); }} />
          <Select
            label="Tổng thể"
            value={ten}
            options={(Object.keys(TONG_THE) as Ten[]).map((k) => ({ value: k, label: TONG_THE[k].ten }))}
            onChange={(v) => { setTen(v); datLai(); }}
          />
          <div class="tk-hang">
            <button type="button" onClick={() => setSoLan((k) => Math.min(TOI_DA, k + 1))}>Lấy 1 mẫu</button>
            <button type="button" onClick={() => setSoLan((k) => Math.min(TOI_DA, k + 100))}>Lấy 100 mẫu</button>
            <button type="button" onClick={() => { setLuot((l) => l + 1); datLai(); }}>Xoá, làm lại</button>
          </div>
          <Toggle label="Vẽ đường cong N(μ; σ²/n)" checked={chuan} onChange={setChuan} />
        </>
      }
      readout={
        soLan === 0 ? (
          <p>Chưa lấy mẫu nào. Tổng thể có μ = {fmt(tt.mu, 3)}, σ = {fmt(tt.sigma, 3)}.</p>
        ) : (
          <>
            <p class="tk-so">
              Đã lấy {soLan} mẫu cỡ n = {n}. Mẫu cuối: x̄ = {fmt(xb[xb.length - 1]!, 3)}.
            </p>
            <p class="tk-so">
              Trung bình của các x̄ = {fmt(trungBinh(xb), 3)} (μ = {fmt(tt.mu, 3)}); <strong>độ lệch chuẩn của các x̄ = {soLan > 1 ? fmt(doLechChuan(xb), 3) : '—'}</strong> (lý thuyết σ/√n = {fmt(tt.sigma, 3)}/√{n} = {fmt(se, 3)})
            </p>
          </>
        )
      }
      note="Hình thứ nhất: mật độ của tổng thể, các chấm là giá trị của mẫu vừa lấy. Hình thứ hai: histogram (đã chuẩn hoá thành mật độ) của mọi x̄ đã ghi. Tăng n: histogram hẹp lại theo 1/√n và ngày càng giống hình chuông, kể cả khi tổng thể lệch phải hay có hai đỉnh."
    >
      <div class="tk-luoi-2">
        <Plot x={[a, b]} y={[-yMax1 * 0.12, yMax1]} width={360} height={200} label="Mật độ tổng thể và mẫu cuối" xLabel="x" yLabel="">
          <FunctionGraph f={tt.matDo} />
          <Segment from={[tt.mu, 0]} to={[tt.mu, yMax1]} tone="xau" dashed />
          {mauCuoi.map((x, i) => (
            <Point key={i} x={x} y={-yMax1 * 0.06} r={3} tone="phu" />
          ))}
        </Plot>
        <Plot x={[a, b]} y={[0, yMax2]} width={360} height={200} label="Histogram các trung bình mẫu" xLabel="x̄" yLabel="">
          {lop.map((l, i) =>
            l.dem ? (
              <Polygon key={i} points={[[l.tu, 0], [l.den, 0], [l.den, l.dem / (xb.length * w)], [l.tu, l.dem / (xb.length * w)]]} tone="chinh" opacity={0.55} />
            ) : null,
          )}
          {chuan && <FunctionGraph f={fChuan} tone="xau" />}
        </Plot>
      </div>
    </Demo>
  );
}
