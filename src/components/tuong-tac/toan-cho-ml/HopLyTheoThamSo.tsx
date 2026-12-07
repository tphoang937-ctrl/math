/**
 * Hợp lý của mẫu theo tham số: các điểm dữ liệu trên trục số, mật độ mô hình (Gauss hoặc Laplace) theo
 * vị trí μ và thang đo; mỗi điểm có thanh mật độ p(xᵢ); log-hợp lý âm Σ −log p(xᵢ) theo μ, cực tiểu là MLE.
 * Kéo một điểm thành ngoại lai: MLE Gauss (trung bình) bị kéo theo, MLE Laplace (trung vị) đứng yên.
 */
import { useState } from 'preact/hooks';
import { Demo, DraggablePoint, FunctionGraph, Plot, Point, Segment, Select, Slider, clamp } from '../core';
import { matDoGauss, matDoLaplace, mleGauss, mleLaplace, nllGauss, nllLaplace } from './lib/mle';
import { so } from './lib/chu';

type MoHinh = 'gauss' | 'laplace';

export interface HopLyTheoThamSoProps {
  du_lieu?: number[];
  mo_hinh?: MoHinh;
  mu?: number;
}

const LO = -2;
const HI = 14;

export default function HopLyTheoThamSo({ du_lieu = [2, 3.5, 4, 5, 6.5], mo_hinh = 'gauss', mu: mu0 = 1 }: HopLyTheoThamSoProps) {
  const [d, setD] = useState<number[]>(du_lieu);
  const [mh, setMh] = useState<MoHinh>(mo_hinh);
  const [mu, setMu] = useState(mu0);
  const [thang, setThang] = useState(1.5);

  const p = (x: number, m = mu) => (mh === 'gauss' ? matDoGauss(x, m, thang) : matDoLaplace(x, m, thang));
  const nll = (m: number) => (mh === 'gauss' ? nllGauss(d, m, thang) : nllLaplace(d, m, thang));
  const g = mleGauss(d);
  const l = mleLaplace(d);
  const muMle = mh === 'gauss' ? g.mu : l.mu;
  const thangMle = mh === 'gauss' ? g.sigma : l.b;
  const giaTri = nll(mu);
  const nllMin = nll(muMle);
  const yTop = Math.max(0.3, 1.15 * p(mu, mu));
  // NLL có thể âm (mật độ > 1 khi thang đo nhỏ), nên trục không được cắt ở 0
  const trucNll: [number, number] = [nllMin - 2, nllMin + 25];
  const suyBien = thangMle < 1e-9;

  const datMle = () => {
    setMu(muMle);
    setThang(Math.max(0.2, thangMle));
  };
  const keo = (i: number) => (x: number) => setD((ds) => ds.map((t, j) => (j === i ? clamp(Math.round(x * 4) / 4, LO, HI) : t)));

  return (
    <Demo
      title="Hợp lý của mẫu theo tham số"
      controls={
        <>
          <Select
            label="Mô hình"
            value={mh}
            options={[
              { value: 'gauss', label: 'Gauss N(μ; σ²)' },
              { value: 'laplace', label: 'Laplace(μ; b)' },
            ]}
            onChange={setMh}
          />
          <Slider label="Vị trí μ" value={mu} min={LO} max={HI} step={0.05} onChange={setMu} format={(v) => so(v)} />
          <Slider label={mh === 'gauss' ? 'Thang đo σ' : 'Thang đo b'} value={thang} min={0.2} max={5} step={0.05} onChange={setThang} format={(v) => so(v)} />
          <button type="button" onClick={datMle}>
            Đặt tham số theo MLE
          </button>
          <button type="button" onClick={() => setD(du_lieu)}>
            Đặt lại dữ liệu
          </button>
        </>
      }
      readout={
        <div>
          <p data-nll={String(giaTri)} data-mu={String(mu)}>
            Log-hợp lý âm tại μ = {so(mu)}: −log L = Σ −log p(xᵢ) = <strong>{so(giaTri, 3)}</strong> (nhỏ nhất theo μ: {so(nllMin, 3)} tại μ̂ = {so(muMle)}).
          </p>
          <p data-mle-gauss={String(g.mu)} data-mle-laplace={String(l.mu)} data-nll-min={String(nllMin)} data-truc-nll={JSON.stringify(trucNll)}>
            MLE Gauss: μ̂ = trung bình = {so(g.mu)}, σ̂ = {so(g.sigma)}. MLE Laplace: μ̂ = trung vị = {so(l.mu)}, b̂ = {so(l.b)}.
          </p>
          {suyBien ? (
            <p>Mọi điểm trùng nhau: thang đo MLE bằng 0, hợp lý không bị chặn (thang đo càng nhỏ, mật độ tại điểm dữ liệu càng lớn) nên không có MLE thật sự; thanh trượt dừng ở 0,2.</p>
          ) : (
            thangMle < 0.2 && <p>Thang đo MLE {so(thangMle, 3)} nhỏ hơn mức nhỏ nhất của thanh trượt (0,2); nút MLE đặt thang đo bằng 0,2.</p>
          )}
        </div>
      }
      note="Mỗi thanh dọc là mật độ p(xᵢ) của một điểm: hợp lý là tích các thanh, log-hợp lý âm là tổng −log của chúng. Kéo μ sao cho các thanh cùng cao, rồi so với nút MLE. Kéo điểm cuối ra xa (giữ Shift khi dùng phím mũi tên): MLE Gauss chạy theo, MLE Laplace thì không."
    >
      <div class="ml-hai-cot">
        <Plot x={[LO, HI]} y={[0, yTop]} width={420} height={260} xLabel="x" yLabel="p(x)" label="Mật độ mô hình và các điểm dữ liệu">
          <FunctionGraph f={(x) => p(x)} tone="chinh" />
          {d.map((x, i) => (
            <Segment key={`s${i}`} from={[x, 0]} to={[x, p(x)]} tone="nhan" width={3} />
          ))}
          {d.map((x, i) => (
            <DraggablePoint key={i} x={x} y={0} label={`Điểm dữ liệu ${i + 1}`} tone="phu" step={0.25} r={6} constrain={(a) => [a, 0]} onChange={keo(i)} />
          ))}
        </Plot>
        <Plot x={[LO, HI]} y={trucNll} width={420} height={260} xLabel="μ" yLabel="−log L(μ)" label="Log-hợp lý âm theo μ">
          <FunctionGraph f={nll} tone="chinh" />
          <Point x={muMle} y={nllMin} r={5} tone="tot" />
          <Point x={mu} y={Math.min(giaTri, nllMin + 25)} r={5} tone="nhan" />
        </Plot>
      </div>
    </Demo>
  );
}
