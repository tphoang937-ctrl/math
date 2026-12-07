/**
 * Hồi quy tuyến tính – ba góc nhìn trên cùng ba điểm (xᵢ = 0, 1, 2; kéo yᵢ):
 *  - hình chiếu: ŷ là hình chiếu của y ∈ ℝ³ lên mặt phẳng span(1, x), phần dư e ⊥ mặt phẳng;
 *  - tối ưu: hướng giảm gradient trên MSE(b, a), ngưỡng tốc độ học 2/λ_max;
 *  - xác suất: yᵢ ~ N(b + a xᵢ, σ²), log-hợp lý theo σ cực đại tại σ̂² = RSS/n.
 */
import { useMemo, useState } from 'preact/hooks';
import { Demo, DraggablePoint, FunctionGraph, Plot, Point, Segment, Select, Slider, clamp } from '../core';
import BanDoDuongMuc from '../giai-tich-2/BanDoDuongMuc';
import { DuongGapKhuc } from '../giai-tich-2/ve2d';
import { luoiMat } from '../giai-tich-2/lib/mat-cong';
import Khung3D from '../dai-so-tuyen-tinh/minh-hoa/chung/Khung3D';
import { khopDuongThang, logHopLyGauss, mse, nguongBuocMse, quyDaoGdMse, rss, triRiengHesseMse } from './lib/hoi-quy-ml';
import { so } from './lib/chu';

type GocNhin = 'hinh-chieu' | 'toi-uu' | 'xac-suat';

export interface HoiQuyBaGocNhinProps {
  y?: [number, number, number];
  goc_nhin?: GocNhin;
}

const X = [0, 1, 2];

export default function HoiQuyBaGocNhin({ y: y0 = [1, 2, 4], goc_nhin = 'hinh-chieu' }: HoiQuyBaGocNhinProps) {
  const [y, setY] = useState<number[]>(y0);
  const [goc, setGoc] = useState<GocNhin>(goc_nhin);
  const [quay, setQuay] = useState(0.9);
  const [nghieng, setNghieng] = useState(0.35);
  const [eta, setEta] = useState(0.2);
  const [w0, setW0] = useState<[number, number]>([-1, -0.5]);
  const [sigma, setSigma] = useState(1);

  const { b, a } = khopDuongThang(X, y);
  const R = rss(X, y, b, a);
  const yHat = X.map((t) => b + a * t);
  const e = y.map((v, i) => v - yHat[i]);
  const ng = nguongBuocMse(X);
  const q = quyDaoGdMse(X, y, w0, eta, 60);
  const cuoi = q[q.length - 1];
  const phanKy = !Number.isFinite(cuoi[0]) || Math.hypot(cuoi[0] - b, cuoi[1] - a) > 1e3;
  const trangThai = phanKy ? 'phan-ky' : Math.hypot(cuoi[0] - b, cuoi[1] - a) < 1e-2 ? 'hoi-tu' : 'chua-xong';
  const luoi = useMemo(() => luoiMat((bb, aa) => mse(X, y, bb, aa), [b - 3, b + 3], [a - 3, a + 3], 50), [y[0], y[1], y[2]]);
  // η tốt nhất cho hàm bậc hai là 2/(m + M); vượt quá thì hướng dốc dao động và tắt chậm dần khi tới ngưỡng 2/M
  const [mH, MH] = triRiengHesseMse(X);
  const etaTotNhat = 2 / (mH + MH);
  // RSS = 0 (ba điểm thẳng hàng): log-hợp lý tăng không bị chặn khi σ → 0, không có MLE của σ
  const thangHang = R < 1e-12;
  const SIGMA_MIN = 0.05;
  const sigmaMle = Math.sqrt(R / X.length);
  const sigmaDat = Math.max(SIGMA_MIN, sigmaMle);
  const ll = logHopLyGauss(X, y, b, a, sigma);
  const llMax = logHopLyGauss(X, y, b, a, sigmaDat);

  const keo = (i: number) => (_x: number, v: number) => setY((ys) => ys.map((t, j) => (j === i ? clamp(Math.round(v * 4) / 4, -2, 7) : t)));

  return (
    <Demo
      title="Hồi quy tuyến tính: ba góc nhìn, một nghiệm"
      controls={
        <>
          <Select
            label="Góc nhìn"
            value={goc}
            options={[
              { value: 'hinh-chieu', label: '1. Hình chiếu trong ℝ³' },
              { value: 'toi-uu', label: '2. Tối ưu: hướng giảm gradient' },
              { value: 'xac-suat', label: '3. Xác suất: hợp lý Gauss' },
            ]}
            onChange={setGoc}
          />
          {goc === 'toi-uu' && (
            <Slider label="Tốc độ học η" value={eta} min={0.01} max={0.6} step={0.01} onChange={setEta} format={(v) => `${so(v)} (ngưỡng ${so(ng, 3)})`} />
          )}
          {goc === 'xac-suat' && (
            <>
              <Slider label="σ" value={sigma} min={0.05} max={3} step={0.01} onChange={setSigma} format={(v) => so(v)} />
              <button type="button" onClick={() => setSigma(sigmaDat)}>
                Đặt σ theo MLE
              </button>
            </>
          )}
          <button type="button" onClick={() => setY(y0)}>
            Đặt lại dữ liệu
          </button>
        </>
      }
      readout={
        <div>
          <p data-b={String(b)} data-a={String(a)} data-rss={String(R)}>
            Nghiệm chung của cả ba góc nhìn: ŷ = <strong>{so(b, 3)} + {so(a, 3)}·x</strong>, tổng bình phương phần dư RSS = {so(R, 4)}.
          </p>
          {goc === 'hinh-chieu' && (
            <p data-e-cham-1={String(e.reduce((s, t) => s + t, 0))} data-e-cham-x={String(e.reduce((s, t, i) => s + t * X[i], 0))}>
              y = ({y.map((t) => so(t)).join('; ')}), ŷ = ({yHat.map((t) => so(t, 3)).join('; ')}), e = y − ŷ = ({e.map((t) => so(t, 3)).join('; ')}). Kiểm tra e·1 = {so(e.reduce((s, t) => s + t, 0), 6)} và e·x ={' '}
              {so(e.reduce((s, t, i) => s + t * X[i], 0), 6)}: e vuông góc với mặt phẳng cột, đó là phương trình chuẩn Xᵀ(y − Xŵ) = 0.
            </p>
          )}
          {goc === 'toi-uu' && (
            <p data-trang-thai={trangThai}>
              Sau {q.length - 1} bước từ ({so(w0[0])}; {so(w0[1])}):{' '}
              {trangThai === 'phan-ky' ? 'phân kỳ (η vượt ngưỡng 2/λ_max của Hesse).' : `(b; a) ≈ (${so(cuoi[0], 3)}; ${so(cuoi[1], 3)}), MSE = ${so(mse(X, y, cuoi[0], cuoi[1]), 4)}${trangThai === 'hoi-tu' ? ' – đã tới nghiệm của phương trình chuẩn.' : eta > etaTotNhat ? ` – chưa tới: η sát ngưỡng nên hướng dốc dao động, tắt chậm; giảm η về gần ${so(etaTotNhat, 3)} (= 2/(m + M)).` : ' – chưa tới, tăng η.'}`}
            </p>
          )}
          {goc === 'xac-suat' && (
            <p data-log-hop-ly={String(ll)} data-sigma={String(sigma)}>
              Mô hình yᵢ = b + a xᵢ + εᵢ, εᵢ ~ N(0; σ²). Tại đường bình phương tối thiểu, log L = −(n/2)log(2πσ²) − RSS/(2σ²) = <strong>{so(ll, 3)}</strong>;{' '}
              {thangHang
                ? 'ba điểm thẳng hàng nên RSS = 0: log L = −(n/2)log(2πσ²) tăng không bị chặn khi σ → 0, không có MLE của σ (nút MLE đặt σ ở mức nhỏ nhất của thanh trượt).'
                : `lớn nhất khi σ̂² = RSS/n = ${so(sigmaMle ** 2, 4)}.`}
            </p>
          )}
        </div>
      }
      note="Kéo ba điểm theo phương đứng (bên trái): cả ba góc nhìn cập nhật cùng lúc. Góc nhìn 1: kéo khung 3D để xoay. Góc nhìn 2: kéo điểm xuất phát; vượt ngưỡng η thì quỹ đạo văng ra. Góc nhìn 3: chuông Gauss quanh mỗi giá trị dự đoán; chỉnh σ."
    >
      <div class="ml-hai-cot">
        <Plot x={[-0.5, 2.5]} y={[-2, 7]} width={300} height={360} label="Ba điểm dữ liệu và đường hồi quy">
          <FunctionGraph f={(t) => b + a * t} tone="chinh" />
          {goc === 'xac-suat' &&
            X.map((t, i) => (
              <DuongGapKhuc
                key={`c${i}`}
                tone="phu"
                net={1.5}
                diem={Array.from({ length: 61 }, (_, k) => {
                  const v = yHat[i] - 3 * sigma + (6 * sigma * k) / 60;
                  const d = Math.exp(-((v - yHat[i]) ** 2) / (2 * sigma * sigma)) / (Math.sqrt(2 * Math.PI) * sigma);
                  return [t + 0.35 * Math.min(d, 2.5), v] as [number, number];
                })}
              />
            ))}
          {X.map((t, i) => (
            <Segment key={`r${i}`} from={[t, y[i]]} to={[t, yHat[i]]} tone="xau" width={2} />
          ))}
          {X.map((t, i) => (
            <DraggablePoint key={i} x={t} y={y[i]} label={`Điểm ${i + 1}`} tone="nhan" step={0.25} r={6} constrain={(_u, v) => [t, v]} onChange={keo(i)} />
          ))}
        </Plot>
        <div data-goc-nhin={goc}>
          {goc === 'hinh-chieu' && (
            <Khung3D
              quay={quay}
              nghieng={nghieng}
              onXoay={(qq, nn) => {
                setQuay(qq);
                setNghieng(nn);
              }}
              nhan="Vectơ y, hình chiếu ŷ lên mặt phẳng span(1, x) và phần dư e"
              R={5}
              kichThuoc={360}
              matPhang={[{ coSo: [[1, 1, 1], X], tone: 'chinh', doDuc: 0.18 }]}
              vecto={[
                { to: [1, 1, 1], tone: 'nhat', nhan: '1' },
                { to: X, tone: 'nhat', nhan: 'x' },
                { to: y, tone: 'nhan', nhan: 'y', net: 3 },
                { to: yHat, tone: 'chinh', nhan: 'ŷ', net: 3 },
                { from: yHat, to: y, tone: 'xau', nhan: 'e', dut: true },
              ]}
            />
          )}
          {goc === 'toi-uu' && (
            <BanDoDuongMuc luoi={luoi} x={[b - 3, b + 3]} y={[a - 3, a + 3]} z={[luoi.zMin, luoi.zMax]} soMuc={12} nhan="Đường mức của MSE theo (b; a) và quỹ đạo hướng giảm gradient">
              <DuongGapKhuc diem={q.map(([u, v]) => [clamp(u, b - 3, b + 3), clamp(v, a - 3, a + 3)] as [number, number])} tone="xau" net={2} />
              <Point x={b} y={a} r={5} tone="tot" />
              <DraggablePoint x={w0[0]} y={w0[1]} label="Điểm xuất phát" tone="nhan" step={0.1} constrain={(u, v) => [clamp(u, b - 3, b + 3), clamp(v, a - 3, a + 3)]} onChange={(u, v) => setW0([u, v])} />
            </BanDoDuongMuc>
          )}
          {goc === 'xac-suat' && (
            <Plot x={[SIGMA_MIN, 3]} y={[Math.min(-6, ll - 2), Math.max(llMax + 1, -2)]} width={360} height={300} xLabel="σ" yLabel="log L" label="Log-hợp lý theo σ tại đường bình phương tối thiểu">
              <FunctionGraph f={(s) => logHopLyGauss(X, y, b, a, s)} tone="chinh" />
              {!thangHang && <Point x={sigmaMle} y={llMax} r={5} tone="tot" />}
              <Point x={sigma} y={ll} r={5} tone="nhan" />
            </Plot>
          )}
        </div>
      </div>
    </Demo>
  );
}
