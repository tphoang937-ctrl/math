import { useMemo, useState } from 'preact/hooks';
import { Demo, Plot, HBand, Segment, Select, Slider } from '../core';
import { fmt } from '../../../lib/math/format';
import { PHAN_PHOI_DUOI, quyDaoTrungBinh, tiLeNgoaiDai, type LoaiDuoi } from './lib/gioi-han';
import Duong, { thin } from './Duong';
import './xac-suat.css';

/**
 * Luật số lớn: nhiều quỹ đạo của trung bình mẫu X̄_n (mô phỏng có hạt giống) cùng dải μ ± ε.
 * Tại mỗi n, đếm tỉ lệ quỹ đạo nằm ngoài dải và so với cận Chebyshev σ²/(nε²).
 */
export default function QuyDaoTrungBinh({
  phan_phoi = 'mu',
  eps: eps0 = 0.2,
  so_quy_dao = 20,
  n_max = 500,
  hat_giong = 1,
}: {
  phan_phoi?: LoaiDuoi;
  eps?: number;
  so_quy_dao?: number;
  n_max?: number;
  hat_giong?: number;
}) {
  const [loai, setLoai] = useState<LoaiDuoi>(phan_phoi);
  const [eps, setEps] = useState(eps0);
  const [n, setN] = useState(n_max);
  const [seed, setSeed] = useState(hat_giong);
  const d = PHAN_PHOI_DUOI[loai];
  const q = useMemo(() => quyDaoTrungBinh(seed, loai, n_max, so_quy_dao), [seed, loai, n_max, so_quy_dao]);
  const ti = tiLeNgoaiDai(q, d.mu, eps, n);
  const can = Math.min(1, (d.sigma * d.sigma) / (n * eps * eps));
  const h = 2.5 * d.sigma;

  return (
    <Demo
      title="Luật số lớn: quỹ đạo của trung bình mẫu"
      controls={
        <>
          <Select<LoaiDuoi>
            label="Phân phối của mỗi quan sát"
            value={loai}
            options={(Object.keys(PHAN_PHOI_DUOI) as LoaiDuoi[]).map((v) => ({ value: v, label: PHAN_PHOI_DUOI[v].ten }))}
            onChange={setLoai}
          />
          <Slider label="ε (nửa bề rộng dải)" value={eps} min={0.05} max={0.5} step={0.01} onChange={setEps} format={(v) => fmt(v, 2)} />
          <Slider label="n (số quan sát)" value={n} min={1} max={n_max} step={1} onChange={(v) => setN(Math.round(v))} format={(v) => String(Math.round(v))} />
          <div class="xs-hang">
            <button type="button" onClick={() => setSeed(seed + 1)}>
              Lượt mô phỏng khác
            </button>
          </div>
        </>
      }
      readout={
        <>
          <p>
            μ = {fmt(d.mu, 4)}; σ² = {fmt(d.sigma * d.sigma, 4)}. Tại n = {n}: tỉ lệ quỹ đạo có |X̄ₙ − μ| ≥ ε là{' '}
            <strong>{fmt(ti, 3)}</strong> ({Math.round(ti * so_quy_dao)}/{so_quy_dao} quỹ đạo).
          </p>
          <p>
            Cận Chebyshev: P(|X̄ₙ − μ| ≥ ε) ≤ σ²/(nε²) = <strong>{fmt(can, 4)}</strong>
            {can >= 1 ? ' (chưa cho thông tin khi n còn nhỏ)' : ''}.
          </p>
        </>
      }
      note="Mỗi đường là một lượt: trung bình cộng của n quan sát đầu tiên. Lúc đầu các đường dao động mạnh, càng về sau càng bị ép vào dải xanh quanh μ. Thu hẹp ε thì cần n lớn hơn; cận Chebyshev giảm như 1/n."
    >
      <Plot x={[0, n_max]} y={[d.mu - h, d.mu + h]} height={320} label={`${so_quy_dao} quỹ đạo trung bình mẫu, dải μ ± ε`} xLabel="n" yLabel="X̄ₙ">
        <HBand y0={d.mu - eps} y1={d.mu + eps} tone="tot" />
        {q.map((qd, i) => (
          <Duong key={i} pts={thin(qd.map((v, j): [number, number] => [j + 1, Math.max(d.mu - h, Math.min(d.mu + h, v))]), 300)} tone="phu" width={1.2} opacity={0.55} />
        ))}
        <Segment from={[0, d.mu]} to={[n_max, d.mu]} tone="nhat" dashed />
        <Segment from={[n, d.mu - h]} to={[n, d.mu + h]} tone="xau" />
      </Plot>
    </Demo>
  );
}
