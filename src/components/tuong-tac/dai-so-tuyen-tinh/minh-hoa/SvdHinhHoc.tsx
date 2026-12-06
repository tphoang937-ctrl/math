import { useState } from 'preact/hooks';
import { Arrow, Demo, DraggablePoint, Label, Plot, Polygon, Slider, Tex, clamp } from '../../core';
import Duong from '../../xac-suat/Duong';
import { buocSvd2, svd2, type V2 } from '../lib/doi-xung';
import { so } from './chung/chu';

export interface SvdHinhHocProps {
  /** ma trận 2×2 [[a, b], [c, d]] */
  m?: number[][];
}

const R = 4;
const lam = (x: number) => Math.round(x * 100) / 100 + 0;
const s2 = (x: number) => so(lam(x));
const texSo = (x: number) => String(lam(x)).replace('.', '{,}');
const texMt = (A: number[][]) => `\\begin{pmatrix} ${A.map((h) => h.map(texSo).join(' & ')).join(' \\\\ ')} \\end{pmatrix}`;
const ap = (A: number[][], v: V2): V2 => [A[0]![0]! * v[0] + A[0]![1]! * v[1], A[1]![0]! * v[0] + A[1]![1]! * v[1]];
const TRON: V2[] = Array.from({ length: 121 }, (_, i) => [Math.cos((i * Math.PI) / 60), Math.sin((i * Math.PI) / 60)]);

const MO_TA = [
  'Đường tròn đơn vị và hai vectơ trực chuẩn v₁, v₂ (các cột của V). Đây là hai hướng mà M đưa thành hai trục của elip.',
  'Bước 1, nhân với Vᵀ: một phép quay đưa v₁, v₂ về e₁, e₂. Đường tròn vẫn là đường tròn, độ dài và góc giữ nguyên.',
  'Bước 2, nhân với Σ: co giãn theo trục hoành hệ số σ₁, theo trục tung hệ số σ₂. Đường tròn thành elip nằm ngang.',
  'Bước 3, nhân với U: quay elip tới vị trí cuối. Ảnh của đường tròn đơn vị qua M là elip với bán trục σ₁, σ₂ theo u₁, u₂; Mv₁ = σ₁u₁, Mv₂ = σ₂u₂.',
];

/**
 * SVD hình học: M = UΣVᵀ biến đường tròn đơn vị thành elip qua ba bước quay – co giãn – quay.
 * Kéo đầu hai cột của M (ảnh của e₁, e₂); thanh trượt hoặc nút "Bước kế" chạy từng bước.
 */
export default function SvdHinhHoc({ m: m0 = [[1.5, 1], [0.5, 1.5]] }: SvdHinhHocProps) {
  const [c1, setC1] = useState<V2>([m0[0]![0]!, m0[1]![0]!]);
  const [c2, setC2] = useState<V2>([m0[0]![1]!, m0[1]![1]!]);
  const [t, setT] = useState(0);

  const M = [
    [c1[0], c2[0]],
    [c1[1], c2[1]],
  ];
  const s = svd2(M);
  const B = buocSvd2(s, t);
  const buoc = t <= 0 ? 0 : t <= 1 ? 1 : t <= 2 ? 2 : 3;
  const v1: V2 = [s.V[0]![0]!, s.V[1]![0]!];
  const v2: V2 = [s.V[0]![1]!, s.V[1]![1]!];
  const anhTron = TRON.map((p) => ap(B, p));
  const elipCuoi = TRON.map((p) => ap(M, p));
  const b1 = ap(B, v1);
  const b2 = ap(B, v2);
  const det = c1[0] * c2[1] - c1[1] * c2[0];
  const datCot = (f: (v: V2) => void) => (x: number, y: number) => f([x, y]);
  const buocO = (x: number, y: number): V2 => [clamp(Math.round(x * 2) / 2, -3, 3), clamp(Math.round(y * 2) / 2, -3, 3)];

  return (
    <Demo
      title="SVD: quay – co giãn – quay"
      controls={
        <>
          <Slider
            label="Tiến trình (0: chưa biến đổi, 3: đã nhân đủ M)"
            value={t}
            min={0}
            max={3}
            step={0.01}
            onChange={setT}
            format={(v) => so(lam(v))}
          />
          <button type="button" onClick={() => setT(Math.min(3, Math.floor(t + 1e-9) + 1))} disabled={t >= 3}>
            Bước kế
          </button>
          <button type="button" onClick={() => setT(0)}>
            Về đầu
          </button>
        </>
      }
      readout={
        <div>
          <p data-buoc={String(buoc)}>{MO_TA[buoc]}</p>
          <p>
            <Tex tex={`M = ${texMt(M)} = \\underbrace{${texMt(s.U)}}_{U}\\underbrace{${texMt([[s.sigma[0], 0], [0, s.sigma[1]]])}}_{\\Sigma}\\underbrace{${texMt([[s.V[0]![0]!, s.V[1]![0]!], [s.V[0]![1]!, s.V[1]![1]!]])}}_{V^T}`} display />
          </p>
          <p data-sigma1={String(s.sigma[0])} data-sigma2={String(s.sigma[1])}>
            σ₁ = {s2(s.sigma[0])}, σ₂ = {s2(s.sigma[1])}: M kéo dãn mạnh nhất σ₁ lần (theo v₁) và yếu nhất σ₂ lần (theo v₂). |det M| = σ₁σ₂ = {s2(Math.abs(det))}.
            {s.sigma[1] === 0 && ' σ₂ = 0: M suy biến, elip dẹt thành một đoạn thẳng.'}
          </p>
          {s.lat && <p>det M &lt; 0: M đảo hướng, nên U gồm một phép lật (đối xứng qua trục hoành) rồi mới quay.</p>}
        </div>
      }
      note="Kéo đầu hai cột của M (chấm tròn). Mũi tên xanh, cam là ảnh của v₁, v₂ ở bước hiện tại; nét đứt là elip đích M·(đường tròn)."
    >
      <Plot x={[-R, R]} y={[-R, R]} width={480} height={480} label="Ảnh của đường tròn đơn vị qua từng bước của SVD">
        <Duong pts={elipCuoi} tone="nhat" width={1.5} opacity={0.8} />
        <Polygon points={anhTron} tone="chinh" opacity={0.15} />
        <Duong pts={anhTron} tone="chinh" width={2.5} />
        <Arrow to={b1} tone="tot" />
        <Arrow to={b2} tone="phu" />
        <Label x={b1[0] + 0.15} y={b1[1] + 0.2} text={buoc === 3 ? 'σ₁u₁' : buoc === 0 ? 'v₁' : 'ảnh v₁'} tone="tot" />
        <Label x={b2[0] + 0.15} y={b2[1] + 0.2} text={buoc === 3 ? 'σ₂u₂' : buoc === 0 ? 'v₂' : 'ảnh v₂'} tone="phu" />
        <Label x={c1[0] + 0.15} y={c1[1] - 0.3} text="Me₁" tone="nhan" />
        <Label x={c2[0] + 0.15} y={c2[1] - 0.3} text="Me₂" tone="nhan" />
        <DraggablePoint x={c1[0]} y={c1[1]} label="Đầu cột 1 của M (ảnh của e₁)" tone="nhan" step={0.5} constrain={buocO} onChange={datCot(setC1)} r={6} />
        <DraggablePoint x={c2[0]} y={c2[1]} label="Đầu cột 2 của M (ảnh của e₂)" tone="nhan" step={0.5} constrain={buocO} onChange={datCot(setC2)} r={6} />
      </Plot>
    </Demo>
  );
}
