/**
 * Quỹ đạo hướng giảm gradient (GD bước cố định, Quán tính, Armijo, SGD lô nhỏ) trên bản đồ đường mức,
 * kèm đồ thị log₁₀(f(x_k) − f*) và đường cận hội tụ lý thuyết O(1/k) & tuyến tính.
 */
import { useMemo, useState } from 'preact/hooks';
import { Demo, DraggablePoint, Plot, Point, Select, Slider, Toggle, clamp } from '../core';
import { fmt } from '../../../lib/math/format';
import BanDoDuongMuc from '../giai-tich-2/BanDoDuongMuc';
import { DuongGapKhuc } from '../giai-tich-2/ve2d';
import { luoiMat, type Diem2 } from '../giai-tich-2/lib/mat-cong';
import {
  MAU_GD,
  canLoiManh,
  canLoiTron,
  chayGD,
  phanLoaiQuyDao,
  type PhuongPhapGD,
} from './lib/toi-uu';

const PHUONG_PHAP: { value: PhuongPhapGD; label: string }[] = [
  { value: 'gd', label: 'GD bước cố định' },
  { value: 'momentum', label: 'GD + Quán tính (Momentum)' },
  { value: 'armijo', label: 'GD quay lui Armijo' },
  { value: 'sgd', label: 'SGD lô nhỏ (hàm tổng)' },
];

export default function QuyDaoGD({ preset = 'bat-nghieng', diem }: { preset?: string; diem?: Diem2 }) {
  const [id, setId] = useState(preset);
  const M = MAU_GD.find((p) => p.id === id) ?? MAU_GD[0]!;
  const luoi = useMemo(() => luoiMat(M.f, M.x, M.y, 72), [M]);
  const [phuongPhap, setPhuongPhap] = useState<PhuongPhapGD>('gd');
  const [x0, setX0] = useState<Diem2>(diem ?? M.diem0);
  const [eta, setEta] = useState(M.eta0);
  const [soBuoc, setSoBuoc] = useState(40);
  const [gamma, setGamma] = useState(0.7);
  const [coLo, setCoLo] = useState(2);
  const [hatGiong, setHatGiong] = useState(7);
  const [hienCan, setHienCan] = useState(true);
  const [daChon, setDaChon] = useState(id);

  if (daChon !== id) {
    setDaChon(id);
    setX0(M.diem0);
    setEta(M.eta0);
    if (phuongPhap === 'sgd' && !M.thanhPhan) setPhuongPhap('gd');
  }

  const tuyChonPP = useMemo(
    () => PHUONG_PHAP.filter((p) => p.value !== 'sgd' || Boolean(M.thanhPhan)),
    [M],
  );

  const q = useMemo(
    () => chayGD(M, x0, { phuongPhap, eta, soBuoc, gamma, coLo, hatGiong }),
    [M, x0[0], x0[1], phuongPhap, eta, soBuoc, gamma, coLo, hatGiong],
  );

  const tt = phanLoaiQuyDao(q, M);
  const k = q.length - 1;
  const xk = q[k]!;
  const fk = M.f(xk[0], xk[1]);
  const gk = M.grad(xk[0], xk[1]);
  const normGk = Math.hypot(gk[0], gk[1]);

  const wx = M.x[1] - M.x[0];
  const wy = M.y[1] - M.y[0];
  const ve = q.map(([a, b]) => [clamp(a, M.x[0] - wx, M.x[1] + wx), clamp(b, M.y[0] - wy, M.y[1] + wy)] as Diem2);

  const mat = q.map(([a, b], i) => {
    const gap = Math.max(M.f(a, b) - M.fMin, 1e-12);
    return [i, clamp(Math.log10(gap), -12, 6)] as Diem2;
  });

  const canCoSan = Boolean(hienCan && M.L && M.xStar && phuongPhap === 'gd' && eta <= 1 / M.L + 1e-12 && k >= 1);
  const dist0 = M.xStar ? Math.hypot(x0[0] - M.xStar[0], x0[1] - M.xStar[1]) : 0;

  const duongCanO1k: Diem2[] = canCoSan
    ? Array.from({ length: k }, (_, idx) => {
        const step = idx + 1;
        return [step, clamp(Math.log10(Math.max(canLoiTron(M.L!, dist0, eta, step), 1e-12)), -12, 6)];
      })
    : [];

  const duongCanManh: Diem2[] =
    canCoSan && M.mu
      ? Array.from({ length: k + 1 }, (_, step) => [
          step,
          clamp(Math.log10(Math.max(canLoiManh(M.L!, M.mu!, dist0, eta, step), 1e-12)), -12, 6),
        ])
      : [];

  const yTren = Math.max(
    2,
    Math.ceil(Math.max(...mat.map((p) => p[1]), ...(duongCanO1k.length ? duongCanO1k.map((p) => p[1]) : [0]))),
  );

  return (
    <Demo
      title="Quỹ đạo hướng giảm gradient và tốc độ hội tụ"
      controls={
        <>
          <Select
            label="Hàm mất mát"
            value={M.id}
            options={MAU_GD.map((m) => ({ value: m.id, label: m.ten }))}
            onChange={setId}
          />
          <Select label="Phương pháp" value={phuongPhap} options={tuyChonPP} onChange={setPhuongPhap} />
          <Slider
            label={phuongPhap === 'armijo' ? 'tốc độ học khởi đầu η₀' : 'tốc độ học η'}
            value={eta}
            min={M.etaMin}
            max={M.etaMax}
            log
            onChange={setEta}
            format={(v) => fmt(v, 3)}
          />
          <Slider
            label="số bước"
            value={soBuoc}
            min={0}
            max={250}
            step={1}
            onChange={(v) => setSoBuoc(Math.round(v))}
            format={(v) => String(Math.round(v))}
          />
          {phuongPhap === 'momentum' && (
            <Slider label="quán tính γ" value={gamma} min={0} max={0.95} step={0.05} onChange={setGamma} format={(v) => fmt(v, 2)} />
          )}
          {phuongPhap === 'sgd' && (
            <>
              <Slider
                label="cỡ lô b"
                value={coLo}
                min={1}
                max={M.thanhPhan?.length ?? 4}
                step={1}
                onChange={(v) => setCoLo(Math.round(v))}
                format={(v) => String(Math.round(v))}
              />
              <button type="button" class="ml-tu-nut-phu" onClick={() => setHatGiong((h) => h + 1)}>
                Đổi mẫu lô
              </button>
            </>
          )}
          {M.L && phuongPhap === 'gd' && <Toggle label="Hiện cận lý thuyết" checked={hienCan} onChange={setHienCan} />}
        </>
      }
      readout={
        <>
          <p>
            Sau k = {k} bước: x_k = ({fmt(xk[0], 3)}; {fmt(xk[1], 3)}), f(x_k) ≈ {fmt(fk, 4)}, ‖∇f(x_k)‖ ≈ {fmt(normGk, 4)}.
          </p>
          {M.L && (
            <p>
              Hằng số trơn L = {fmt(M.L, 3)}
              {M.mu ? `, lồi mạnh μ = ${fmt(M.mu, 3)}, số điều kiện κ = ${fmt(M.L / M.mu, 2)}` : ''}: bước an toàn 1/L ≈ {fmt(1 / M.L, 3)}, ngưỡng 2/L ≈{' '}
              {fmt(2 / M.L, 3)}.
            </p>
          )}
          <p class={tt === 'phan-ky' || tt === 'dao-dong' ? 'tt-bad' : tt === 'hoi-tu' ? 'tt-ok' : undefined}>
            {tt === 'hoi-tu'
              ? `Trạng thái: hội tụ (gradient ≈ 0 sau ${k} bước).`
              : tt === 'phan-ky'
                ? 'Trạng thái: phân kỳ (bước quá lớn, điểm văng ra xa; hãy giảm η).'
                : tt === 'dao-dong'
                  ? 'Trạng thái: dao động (nhảy qua lại hai bên đáy mà không giảm đều; hãy giảm η).'
                  : 'Trạng thái: đang giảm (chưa tới điểm dừng; tăng số bước hoặc điều chỉnh η).'}
          </p>
        </>
      }
      note={`Kéo điểm xuất phát x₀ trên bản đồ đường mức. Bên phải/dưới là log₁₀(f(x_k) − f*)${canCoSan ? ' kèm cận O(1/k) (cam) và cận tuyến tính (xanh lá) khi η ≤ 1/L' : ''}. ${M.ghiChu}`}
    >
      <div class="ml-tu-doi">
        <BanDoDuongMuc luoi={luoi} x={M.x} y={M.y} z={M.z} soMuc={M.soMuc} nhan={`Quỹ đạo tối ưu trên đường mức của ${M.ten}`}>
          <DuongGapKhuc diem={ve} tone={tt === 'phan-ky' || tt === 'dao-dong' ? 'xau' : 'chinh'} net={2} />
          {ve.slice(1, 61).map(([a, b], i) => (
            <Point key={i} x={a} y={b} r={2.2} tone={tt === 'phan-ky' ? 'xau' : 'phu'} />
          ))}
          {M.xStar && <Point x={M.xStar[0]} y={M.xStar[1]} r={4.5} hollow tone="tot" label="x*" />}
          <Point x={ve[k]![0]} y={ve[k]![1]} r={5} tone="tot" />
          <DraggablePoint
            x={x0[0]}
            y={x0[1]}
            label="Điểm xuất phát x₀"
            onChange={(a, b) => setX0([clamp(a, M.x[0], M.x[1]), clamp(b, M.y[0], M.y[1])])}
            step={0.05}
          />
        </BanDoDuongMuc>
        <Plot x={[0, Math.max(k, 10)]} y={[-12, yTren]} width={360} height={260} xLabel="k" yLabel="log₁₀(f − f*)" label="Đường mất mát theo số bước">
          {duongCanO1k.length >= 2 && <DuongGapKhuc diem={duongCanO1k} tone="phu" net={1.8} dut />}
          {duongCanManh.length >= 2 && <DuongGapKhuc diem={duongCanManh} tone="tot" net={1.8} dut />}
          <DuongGapKhuc diem={mat} tone="chinh" net={2.2} />
        </Plot>
      </div>
    </Demo>
  );
}
