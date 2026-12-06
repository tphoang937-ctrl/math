import { useState } from 'preact/hooks';
import { Demo, Plot, FunctionGraph, Select, Slider } from '../core';
import { fmt } from '../../../lib/math/format';
import { DAC_TRUNG, dacTrungTongChuanHoa, saiLechDacTrung, type LoaiDacTrung } from './lib/dac-trung';
import Duong from './Duong';
import './xac-suat.css';

const T = 6;
const DS: LoaiDacTrung[] = ['bernoulli', 'poisson', 'deu', 'mu', 'cauchy'];

/**
 * Hàm đặc trưng của tổng chuẩn hoá Z_n = (S_n − nμ)/(σ√n): [e^{−isμ}φ(s)]^n với s = t/(σ√n),
 * so với e^{−t²/2} (hàm đặc trưng của N(0; 1)). Cauchy: S_n/n có cùng φ với một quan sát, mọi n.
 */
export default function DacTrungTong({ phan_phoi = 'mu', n: n0 = 1, tham_so }: { phan_phoi?: LoaiDacTrung; n?: number; tham_so?: number }) {
  const [loai, setLoai] = useState<LoaiDacTrung>(phan_phoi);
  const [n, setN] = useState(n0);
  const [ths, setThs] = useState<Partial<Record<LoaiDacTrung, number>>>(tham_so !== undefined ? { [phan_phoi]: tham_so } : {});
  const d = DAC_TRUNG[loai];
  const th = ths[loai] ?? d.thamSo?.macDinh ?? 0;
  const N = 400;
  const ts = Array.from({ length: N + 1 }, (_, i) => -T + (2 * T * i) / N);
  const zs = ts.map((t) => dacTrungTongChuanHoa(loai, th, n, t));
  const sl = saiLechDacTrung(loai, th, n, T);
  const cauchy = loai === 'cauchy';

  return (
    <Demo
      title={cauchy ? 'Hàm đặc trưng của trung bình Sₙ/n (Cauchy)' : 'Hàm đặc trưng của tổng chuẩn hoá Zₙ'}
      controls={
        <>
          <Select<LoaiDacTrung>
            label="Phân phối của mỗi số hạng"
            value={loai}
            options={DS.map((v) => ({ value: v, label: DAC_TRUNG[v].ten }))}
            onChange={setLoai}
          />
          {d.thamSo && (
            <Slider
              label={d.thamSo.nhan}
              value={th}
              min={d.thamSo.min}
              max={d.thamSo.max}
              step={d.thamSo.step}
              onChange={(v) => setThs({ ...ths, [loai]: v })}
              format={(v) => fmt(v, 2)}
            />
          )}
          <Slider label="n (số số hạng)" value={n} min={1} max={200} step={1} onChange={(v) => setN(Math.round(v))} format={(v) => String(Math.round(v))} />
        </>
      }
      readout={
        <>
          <p>
            {cauchy
              ? 'φ_{Sₙ/n}(t) = [φ(t/n)]ⁿ = e^{−|t|}: không phụ thuộc n. Trung bình của n quan sát Cauchy có đúng phân phối của một quan sát.'
              : 'φ_{Zₙ}(t) = [e^{−isμ} φ(s)]ⁿ với s = t/(σ√n).'}
          </p>
          <p>
            <strong>
              max |φ(t) − e^{'{'}−t²/2{'}'}| trên [−{T}; {T}] = {fmt(sl, 4)}
            </strong>
            {cauchy ? ' (không giảm khi tăng n).' : n === 1 ? ' (n = 1: chính là φ của một số hạng đã chuẩn hoá).' : '.'}
          </p>
        </>
      }
      note="Đường liền đậm là phần thực, đường còn lại là phần ảo của hàm đặc trưng; đường đứt nét là e^{−t²/2}. Tăng n: phần ảo (do độ lệch của phân phối) tắt dần, phần thực ép về hình chuông e^{−t²/2}, với mọi phân phối có phương sai hữu hạn. Đó là nội dung của định lý giới hạn trung tâm nhìn qua hàm đặc trưng. Với Bernoulli và Poisson, φ của một số hạng tuần hoàn, nhưng chu kỳ của φ_{Zₙ} dãn ra như √n nên đỉnh lặp lại sớm bị đẩy ra ngoài khung."
    >
      <Plot x={[-T, T]} y={[-0.6, 1.1]} height={300} label={`Hàm đặc trưng ứng với n = ${n} so với e^(−t²/2)`} xLabel="t" yLabel="φ(t)">
        <FunctionGraph f={(t) => Math.exp(-(t * t) / 2)} tone="nhat" dashed />
        <Duong pts={ts.map((t, i): [number, number] => [t, zs[i].im])} tone="nhan" width={1.5} />
        <Duong pts={ts.map((t, i): [number, number] => [t, zs[i].re])} tone="chinh" width={2.5} />
      </Plot>
    </Demo>
  );
}
