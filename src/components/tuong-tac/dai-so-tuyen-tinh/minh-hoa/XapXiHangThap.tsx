import { useMemo, useState } from 'preact/hooks';
import { Demo, Slider } from '../../core';
import { saiSoTuongDoi, svd, xapXiHangK } from '../lib/doi-xung';
import { so } from './chung/chu';

export interface XapXiHangThapProps {
  /** ma trận cần xấp xỉ (mặc định: một "ảnh" đen trắng 10×12) */
  anh?: number[][];
  /** số lớp giữ lại ban đầu */
  k?: number;
}

const MAT_CUOI = [
  '............',
  '...######...',
  '..#......#..',
  '.#..#..#..#.',
  '.#........#.',
  '.#.#....#.#.',
  '.#..####..#.',
  '..#......#..',
  '...######...',
  '............',
];
const ANH_MAC_DINH = MAT_CUOI.map((h) => [...h].map((ch) => (ch === '#' ? 1 : 0)));

const lam = (x: number, d = 2) => Math.round(x * 10 ** d) / 10 ** d + 0;
const s2 = (x: number) => so(lam(x));
const phanTram = (x: number) => (x * 100).toFixed(1).replace('.', ',');

/** Một lưới ô màu: giá trị dương tô màu chính, âm tô màu phụ, đậm theo |giá trị| / max. */
function LuoiMau({ A, max, ten, hienSo }: { A: number[][]; max: number; ten: string; hienSo: boolean }) {
  const m = A.length;
  const n = A[0]!.length;
  const o = hienSo ? 44 : 20;
  return (
    <figure class="dstt-luoi">
      <svg viewBox={`0 0 ${n * o} ${m * o}`} width={n * o} height={m * o} role="img" aria-label={ten}>
        {A.map((h, i) =>
          h.map((x, j) => {
            const p = Math.min(100, Math.round((Math.abs(x) / (max || 1)) * 100));
            return (
              <g key={`${i}-${j}`}>
                <rect
                  x={j * o}
                  y={i * o}
                  width={o}
                  height={o}
                  style={{ fill: `color-mix(in srgb, var(${x < 0 ? '--phu' : '--chinh'}) ${p}%, var(--nen-hop))` }}
                  class="dstt-o-luoi"
                />
                {hienSo && (
                  <text x={j * o + o / 2} y={i * o + o / 2 + 4} text-anchor="middle" class="dstt-so-luoi" data-dam={p > 55 ? '1' : '0'}>
                    {s2(x)}
                  </text>
                )}
              </g>
            );
          }),
        )}
      </svg>
      <figcaption>{ten}</figcaption>
    </figure>
  );
}

/**
 * Xấp xỉ hạng thấp bằng SVD: Aₖ = σ₁u₁v₁ᵀ + … + σₖuₖvₖᵀ là ma trận hạng ≤ k gần A nhất (Eckart–Young).
 * Kéo k để thêm từng "lớp" hạng 1 và xem sai số giảm theo các σ bị bỏ.
 */
export default function XapXiHangThap({ anh = ANH_MAC_DINH, k: k0 = 1 }: XapXiHangThapProps) {
  const phan = useMemo(() => svd(anh), [anh]);
  const r = phan.sigma.filter((x) => x > 1e-9).length;
  const [k, setK] = useState(Math.min(k0, phan.sigma.length));
  const Ak = useMemo(() => xapXiHangK(phan, k), [phan, k]);
  const m = anh.length;
  const n = anh[0]!.length;
  const max = Math.max(...anh.flat().map(Math.abs), 1e-9);
  const hienSo = m * n <= 24;
  const ss = saiSoTuongDoi(phan.sigma, k);
  const luu = k * (m + n + 1);
  const lop =
    k > 0
      ? Array.from({ length: m }, (_, i) => Array.from({ length: n }, (_, j) => phan.sigma[k - 1]! * phan.U[i]![k - 1]! * phan.V[j]![k - 1]!))
      : null;
  const sMax = phan.sigma[0] || 1;

  return (
    <Demo
      title="Xấp xỉ hạng thấp bằng SVD"
      controls={
        <Slider label="k (số lớp hạng 1 giữ lại)" value={k} min={0} max={phan.sigma.length} step={1} onChange={(v) => setK(Math.round(v))} format={(v) => String(Math.round(v))} />
      }
      readout={
        <div>
          <p data-k={String(k)}>
            Giữ k = {k} trong {r} giá trị kỳ dị khác 0 (hạng A = {r}).
          </p>
          <p data-sai-so={String(ss)}>
            Sai số tương đối ‖A − Aₖ‖_F / ‖A‖_F = √(σₖ₊₁² + …) / √(σ₁² + …) = <strong>{phanTram(ss)}%</strong>.
          </p>
          <p data-luu={String(luu)} data-m={String(m)} data-n={String(n)}>
            Lưu Aₖ chỉ cần k(m + n + 1) = {k}·({m} + {n} + 1) = {luu} số (k cột u, k cột v, k số σ) thay vì mn = {m * n} số.
          </p>
        </div>
      }
      note="Mỗi lớp σᵢuᵢvᵢᵀ là một ma trận hạng 1 (mọi hàng tỉ lệ với nhau). Các σ lớn đứng trước mang phần lớn 'năng lượng' ‖A‖²_F = σ₁² + σ₂² + …"
    >
      <div class="dstt-hang-thap">
        <div class="dstt-cac-luoi">
          <LuoiMau A={anh} max={max} ten={`Ma trận gốc A (${m}×${n})`} hienSo={hienSo} />
          <LuoiMau A={Ak} max={max} ten={`Xấp xỉ hạng ${k}: Aₖ`} hienSo={hienSo} />
          {lop && <LuoiMau A={lop} max={max} ten={`Lớp thứ ${k}: σ${k}·u${k}·v${k}ᵀ`} hienSo={hienSo} />}
        </div>
        <ol class="dstt-sigma" aria-label="Các giá trị kỳ dị">
          {phan.sigma.map((x, i) => (
            <li key={i} data-giu={i < k ? '1' : '0'}>
              <span>σ{i + 1} = {s2(x)}</span>
              <span class="dstt-thanh" style={{ width: `${Math.max(1, (x / sMax) * 100)}%` }} />
            </li>
          ))}
        </ol>
      </div>
    </Demo>
  );
}
