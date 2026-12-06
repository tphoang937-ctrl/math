/**
 * Gần điểm dừng, f − f(P) ≈ ½(A h² + 2B hk + C k²) với A = f_xx, B = f_xy, C = f_yy.
 * Đổi A, B, C để mặt bậc hai chuyển giữa cực tiểu, cực đại, yên ngựa và trường hợp suy biến.
 */
import { useMemo, useState } from 'preact/hooks';
import { Slider, Demo } from '../core';
import { fmt } from '../../../lib/math/format';
import Mat3D from './Mat3D';
import BanDoDuongMuc from './BanDoDuongMuc';
import { luoiMat, type Diem2 } from './lib/mat-cong';
import { phanLoaiDiemDung } from './lib/vi-phan';

const TEN = {
  'cuc-tieu': 'Δ > 0 và A > 0: P là điểm cực tiểu (đường mức là elip).',
  'cuc-dai': 'Δ > 0 và A < 0: P là điểm cực đại (đường mức là elip).',
  'yen-ngua': 'Δ < 0: P là điểm yên ngựa, không phải cực trị (đường mức là hypebol).',
  'chua-ket-luan': 'Δ = 0: chưa kết luận được từ đạo hàm cấp hai, phải xét trực tiếp (đường mức suy biến thành cặp đường thẳng song song).',
} as const;

export default function PhanLoaiDiemDung({ A: A0 = 1, B: B0 = 0, C: C0 = 1 }: { A?: number; B?: number; C?: number }) {
  const [A, setA] = useState(A0);
  const [B, setB] = useState(B0);
  const [C, setC] = useState(C0);
  const [quay, setQuay] = useState(-0.7);
  const [nghieng, setNghieng] = useState(0.5);
  const f = useMemo(() => (x: number, y: number) => 0.5 * (A * x * x + 2 * B * x * y + C * y * y), [A, B, C]);
  const R: Diem2 = [-1.5, 1.5];
  const luoi = useMemo(() => luoiMat(f, R, R, 28), [f]);
  const m = Math.max(Math.abs(luoi.zMin), Math.abs(luoi.zMax), 0.1);
  const zr: Diem2 = [-m, m];
  const loai = phanLoaiDiemDung(A, B, C, 1e-6);
  const d = A * C - B * B;

  return (
    <Demo
      title="Phân loại điểm dừng bằng đạo hàm cấp hai"
      controls={
        <>
          <Slider label="A = f_xx" value={A} min={-3} max={3} step={0.1} onChange={setA} />
          <Slider label="B = f_xy" value={B} min={-3} max={3} step={0.1} onChange={setB} />
          <Slider label="C = f_yy" value={C} min={-3} max={3} step={0.1} onChange={setC} />
        </>
      }
      readout={
        <>
          <p>
            Δ = AC − B² = {fmt(A, 2)}·{fmt(C, 2)} − {fmt(B, 2)}² = {fmt(Math.abs(d) < 1e-9 ? 0 : d, 3)}.
          </p>
          <p class={loai === 'yen-ngua' || loai === 'chua-ket-luan' ? 'tt-bad' : 'tt-ok'}>
            {A === 0 && B === 0 && C === 0
              ? 'A = B = C = 0: phần bậc hai đồng nhất bằng 0 (mặt vẽ là mặt phẳng), chưa kết luận được gì; phải xét các số hạng bậc cao hơn hoặc xét trực tiếp.'
              : TEN[loai]}
          </p>
        </>
      }
      note="Mặt vẽ là z = ½(Ax² + 2Bxy + Cy²), phần bậc hai của khai triển Taylor tại một điểm dừng P (đặt ở gốc). Thử A = C = 1 rồi tăng dần B qua 1."
    >
      <div class="mc-doi">
        <Mat3D
          luoi={luoi}
          x={R}
          y={R}
          z={zr}
          quay={quay}
          nghieng={nghieng}
          onXoay={(a, b) => {
            setQuay(a);
            setNghieng(b);
          }}
          lopPhu={{ diem: [{ p: [0, 0, 0], tone: 'xau', nhan: 'P' }] }}
          nhan="mặt bậc hai z = ½(Ax² + 2Bxy + Cy²)"
        />
        <BanDoDuongMuc luoi={luoi} x={R} y={R} z={zr} soMuc={10} nhan="Bản đồ đường mức của dạng bậc hai" />
      </div>
    </Demo>
  );
}
