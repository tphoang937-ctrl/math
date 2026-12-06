/**
 * Hướng giảm gradient x_{k+1} = x_k − η∇f(x_k) trên bản đồ đường mức, kèm đường "mất mát" f(x_k) − f* theo k.
 * Với hàm bậc hai, minh hoạ ngưỡng η < 2/λ_max và số điều kiện κ = λ_max/λ_min.
 */
import { useMemo, useState } from 'preact/hooks';
import { DraggablePoint, Plot, Point, Select, Slider, Demo, clamp } from '../core';
import { fmt } from '../../../lib/math/format';
import BanDoDuongMuc from './BanDoDuongMuc';
import { DuongGapKhuc } from './ve2d';
import { MAU_GRADIENT } from './lib/mau-chuong-3';
import { bienDichHam2, luoiMat, type Diem2 } from './lib/mat-cong';
import { gradientSo } from './lib/vi-phan';
import { quyDaoGradient, trangThaiQuyDao, triRiengDoiXung2 } from './lib/toi-uu';

const tron = (v: number) => fmt(Math.round(v * 1000) / 1000, 3);

export default function HuongGiamGradient({ preset = 'bat-det', presets, diem }: { preset?: string; presets?: string[]; diem?: Diem2 }) {
  const list = MAU_GRADIENT.filter((m) => !presets || presets.includes(m.id));
  const [id, setId] = useState(preset);
  const M = list.find((m) => m.id === id) ?? list[0]!;
  const f = useMemo(() => bienDichHam2(M.f), [M.f]);
  const luoi = useMemo(() => luoiMat(f, M.x, M.y, 80), [f, M.x[0], M.x[1], M.y[0], M.y[1]]);
  const [x0, setX0] = useState<Diem2>(diem ?? M.diem);
  const [eta, setEta] = useState(M.eta);
  const [soBuoc, setSoBuoc] = useState(40);
  const [daChon, setDaChon] = useState(id);
  if (daChon !== id) {
    setDaChon(id);
    setX0(M.diem);
    setEta(M.eta);
  }
  const grad = (p: Diem2) => gradientSo(f, p, 1e-6);
  const q = useMemo(() => quyDaoGradient(grad, x0, eta, soBuoc), [f, x0[0], x0[1], eta, soBuoc]);
  const tt = trangThaiQuyDao(q, grad);
  const k = q.length - 1;
  const xk = q[k]!;
  const fk = f(xk[0], xk[1]);
  const gk = grad(xk);
  const H = M.hesse;
  const lam = H ? triRiengDoiXung2(...H) : null;
  const nguong = lam ? 2 / lam[1] : NaN;
  // Bước quá dài: hai bước cuối ngược chiều nhau (nhảy qua đáy) mà f không còn giảm, tức dãy dao động hoặc lớn dần.
  // Khi đó cần giảm η chứ không phải tăng. (Bò chậm vì η nhỏ thì các bước cùng chiều nên không bị tính.)
  const nguocChieu =
    k >= 2 && (q[k]![0] - q[k - 1]![0]) * (q[k - 1]![0] - q[k - 2]![0]) + (q[k]![1] - q[k - 1]![1]) * (q[k - 1]![1] - q[k - 2]![1]) < 0;
  const fTruoc2 = k >= 2 ? f(q[k - 2]![0], q[k - 2]![1]) : Infinity;
  const quaDai = (lam !== null && eta >= nguong) || (nguocChieu && fk >= fTruoc2 - 1e-9 * Math.max(1, Math.abs(fTruoc2)));

  // hiển thị: kẹp điểm chạy ra xa vào quanh khung
  const wx = M.x[1] - M.x[0];
  const wy = M.y[1] - M.y[0];
  const ve = q.map(([a, b]) => [clamp(a, M.x[0] - wx, M.x[1] + wx), clamp(b, M.y[0] - wy, M.y[1] + wy)] as Diem2);
  // đường mất mát: log10(f(x_k) − f*)
  const mat = q.map(([a, b], i) => [i, clamp(Math.log10(Math.max(f(a, b) - M.fMin, 1e-12)), -12, 6)] as Diem2);
  const yTren = Math.max(2, Math.ceil(Math.max(...mat.map((p) => p[1]))));

  return (
    <Demo
      title="Hướng giảm gradient trên bản đồ đường mức"
      controls={
        <>
          {list.length > 1 && <Select label="Hàm" value={M.id} options={list.map((m) => ({ value: m.id, label: m.ten }))} onChange={setId} />}
          <Slider label="tốc độ học η" value={eta} min={M.etaMin} max={M.etaMax} log onChange={setEta} format={(v) => fmt(v, 3)} />
          <Slider label="số bước tối đa" value={soBuoc} min={0} max={300} step={1} onChange={(v) => setSoBuoc(Math.round(v))} format={(v) => String(Math.round(v))} />
        </>
      }
      readout={
        <>
          <p>
            Sau k = {k} bước: x_k = ({tron(xk[0])}; {tron(xk[1])}), f(x_k) ≈ {fmt(fk, 4)}, ‖∇f(x_k)‖ ≈ {fmt(Math.hypot(gk[0], gk[1]), 3)}.
          </p>
          {lam && (
            <p>
              Ma trận Hesse có trị riêng λ = {fmt(lam[0], 3)} và {fmt(lam[1], 3)}: ngưỡng 2/λ_max = {fmt(nguong, 4)}, số điều kiện κ = {fmt(lam[1] / lam[0], 3)}.
              Hiện η {eta < nguong ? '<' : '≥'} ngưỡng.
            </p>
          )}
          <p class={tt === 'phan-ky' ? 'tt-bad' : tt === 'hoi-tu' ? 'tt-ok' : undefined}>
            {tt === 'hoi-tu'
              ? `Trạng thái: hội tụ (gradient ≈ 0 sau ${k} bước).`
              : tt === 'phan-ky'
                ? 'Trạng thái: phân kỳ (bước quá dài, điểm văng ra xa).'
                : quaDai
                  ? 'Trạng thái: chưa hội tụ, f không còn giảm (dãy dao động hoặc lớn dần): bước quá dài, hãy giảm tốc độ học.'
                  : 'Trạng thái: chưa tới điểm dừng; tăng số bước hoặc tốc độ học.'}
          </p>
        </>
      }
      note={`Kéo điểm xuất phát x₀. Mỗi đoạn là một bước theo hướng −∇f, vuông góc với đường mức tại điểm đầu đoạn. Hình thứ hai (bên phải trên màn rộng, bên dưới trên điện thoại) là đường mất mát log₁₀(f(x_k) − f*) theo k. ${M.ghiChu}`}
    >
      <div class="mc-doi">
        <BanDoDuongMuc luoi={luoi} x={M.x} y={M.y} z={M.z} soMuc={M.soMuc} nhan={`Quỹ đạo hướng giảm gradient trên đường mức của ${M.ten}`}>
          <DuongGapKhuc diem={ve} tone="xau" net={2} />
          {ve.slice(1, 61).map(([a, b], i) => (
            <Point key={i} x={a} y={b} r={2.5} tone="xau" />
          ))}
          <Point x={ve[k]![0]} y={ve[k]![1]} r={5} tone="tot" />
          <DraggablePoint
            x={x0[0]}
            y={x0[1]}
            onChange={(a, b) => setX0([clamp(a, M.x[0], M.x[1]), clamp(b, M.y[0], M.y[1])])}
            label="Điểm xuất phát x₀"
            step={0.05}
          />
        </BanDoDuongMuc>
        <Plot x={[0, Math.max(k, 10)]} y={[-12, yTren]} width={360} height={260} xLabel="k" yLabel="log₁₀(f − f*)" label="Đường mất mát theo số bước">
          <DuongGapKhuc diem={mat} tone="chinh" net={2} />
        </Plot>
      </div>
    </Demo>
  );
}
