import { useMemo, useState } from 'preact/hooks';
import { Plot, FunctionGraph, Point, Segment, Label, Slider, Toggle, Demo } from '../core';
import { fmt } from '../../../lib/math/format';
import {
  eulerAnTuyenTinh,
  eulerHien,
  nhanOnDinhEulerHien,
  nhanOnDinhRK4,
  onDinhTuyenTinh,
  rk4,
} from './lib/ptvp';

/**
 * Minh hoạ ổn định tuyệt đối trên phương trình thử y′ = λy, y(0) = 1:
 * chọn λ < 0 và bước lưới h để thấy khi hλ ra ngoài miền ổn định, Euler hiện và RK4 bùng nổ,
 * trong khi Euler ẩn ổn định với mọi bước h > 0.
 */
export default function MienOnDinh({ lambda = -6, h = 0.25 }: { lambda?: number; h?: number }) {
  const [lam, setLam] = useState(lambda);
  const [buoc, setBuoc] = useState(h);
  const [hienEulerHien, setHienEulerHien] = useState(true);
  const [hienRK4, setHienRK4] = useState(true);
  const [hienEulerAn, setHienEulerAn] = useState(true);

  const z = lam * buoc;
  const tMax = 2.4;
  const soBuoc = Math.max(3, Math.round(tMax / buoc));
  const f = useMemo(() => (_t: number, y: number) => lam * y, [lam]);

  const dEu = useMemo(() => eulerHien(f, 0, 1, buoc, soBuoc), [f, buoc, soBuoc]);
  const dRK4 = useMemo(() => rk4(f, 0, 1, buoc, soBuoc), [f, buoc, soBuoc]);
  const dAn = useMemo(() => eulerAnTuyenTinh(lam, 0, 1, buoc, soBuoc), [lam, buoc, soBuoc]);

  const onEuTho = onDinhTuyenTinh('euler-hien', z);
  // Biên |1 + z| = 1 (trên trục thực: z = −2): yₙ = (−1)ⁿ, dao động giữ nguyên biên độ, không tắt.
  const bienEu = Math.abs(Math.abs(nhanOnDinhEulerHien(z)) - 1) < 1e-9;
  // Biên thuộc miền S = {|R(z)| ≤ 1}; dung sai để 10·0,2 lệch 1 ulp vẫn tính là biên.
  const onEu = onEuTho || bienEu;
  const onRK4 = onDinhTuyenTinh('rk4', z);
  const onAn = onDinhTuyenTinh('euler-an', z);

  return (
    <Demo
      title="Miền ổn định tuyệt đối của phương trình thử y′ = λy"
      controls={
        <>
          <Slider label="Hệ số λ" value={lam} min={-16} max={-0.5} step={0.5} onChange={setLam} />
          <Slider label="Bước lưới h" value={buoc} min={0.05} max={0.6} step={0.05} onChange={(v) => setBuoc(Number(v.toFixed(2)))} />
          <Toggle label="Euler hiện" checked={hienEulerHien} onChange={setHienEulerHien} />
          <Toggle label="RK4" checked={hienRK4} onChange={setHienRK4} />
          <Toggle label="Euler ẩn" checked={hienEulerAn} onChange={setHienEulerAn} />
        </>
      }
      readout={
        <div>
          <p>
            Giá trị thử z = hλ = <strong data-ket-qua="z-hlambda">{fmt(z, 3)}</strong>:
          </p>
          <ul>
            <li>
              Euler hiện (|1 + z| = {fmt(Math.abs(nhanOnDinhEulerHien(z)), 3)}):{' '}
              <strong data-ket-qua="trang-thai-euler" class={onEu ? 'tt-ok' : 'tt-bad'}>
                {bienEu
                  ? 'ở biên miền ổn định (dao động không tắt, không bùng nổ)'
                  : onEu
                    ? 'ổn định (tắt dần)'
                    : 'mất ổn định (dao động bùng nổ)'}
              </strong>
            </li>
            <li>
              RK4 (|R(z)| = {fmt(Math.abs(nhanOnDinhRK4(z)), 3)}):{' '}
              <strong data-ket-qua="trang-thai-rk4" class={onRK4 ? 'tt-ok' : 'tt-bad'}>
                {onRK4 ? 'ổn định' : 'mất ổn định (bùng nổ)'}
              </strong>
            </li>
            <li>
              Euler ẩn (|1/(1 − z)| = {fmt(Math.abs(1 / (1 - z)), 3)}):{' '}
              <strong data-ket-qua="trang-thai-euler-an" class="tt-ok">
                {onAn ? 'ổn định vô điều kiện (ổn định chữ A)' : 'không ổn định'}
              </strong>
            </li>
          </ul>
        </div>
      }
      note="Với λ < 0, nghiệm đúng e^(λt) giảm đơn điệu về 0. Euler hiện đòi hỏi −2 ≤ hλ ≤ 0, RK4 đòi hỏi −2,785 ≤ hλ ≤ 0. Khi bài toán cứng (|λ| lớn), h bị ép rất nhỏ nếu dùng phương pháp hiện; Euler ẩn lại ổn định với mọi h > 0."
    >
      <div style={{ display: 'grid', gap: '12px' }}>
        <Plot x={[0, tMax]} y={[-1.6, 2.2]} xLabel="t" yLabel="y" height={280} label="Nghiệm số cho y′ = λy, y(0) = 1">
          <FunctionGraph f={(t) => Math.exp(lam * t)} tone="tot" width={2.4} />
          {hienEulerAn &&
            dAn.map((b, i) => (
              <g key={`a${i}`}>
                {i > 0 && <Segment from={[dAn[i - 1]!.t, dAn[i - 1]!.y]} to={[b.t, b.y]} tone="chinh" width={2} />}
                <Point x={b.t} y={b.y} r={3} tone="chinh" />
              </g>
            ))}
          {hienRK4 &&
            dRK4.map((b, i) => (
              <g key={`r${i}`}>
                {i > 0 && <Segment from={[dRK4[i - 1]!.t, dRK4[i - 1]!.y]} to={[b.t, b.y]} tone="nhan" width={1.8} />}
                <Point x={b.t} y={b.y} r={3} tone="nhan" />
              </g>
            ))}
          {hienEulerHien &&
            dEu.map((b, i) => (
              <g key={`e${i}`}>
                {i > 0 && <Segment from={[dEu[i - 1]!.t, dEu[i - 1]!.y]} to={[b.t, b.y]} tone="xau" width={1.8} />}
                <Point x={b.t} y={b.y} r={3} tone="xau" />
              </g>
            ))}
        </Plot>
        <Plot x={[-5.5, 0.5]} y={[0, 3]} xLabel="z = hλ" yLabel="" height={120} axes={false} grid={false} label="Khoảng ổn định thực của z = hλ">
          <Segment from={[-5.3, 0.6]} to={[0.3, 0.6]} tone="nhat" width={1.2} />
          <Segment from={[-2, 2.2]} to={[0, 2.2]} tone="xau" width={5} />
          <Label x={-5.2} y={2.2} text="Euler hiện [−2; 0]" tone="xau" />
          <Segment from={[-2.785, 1.5]} to={[0, 1.5]} tone="nhan" width={5} />
          <Label x={-5.2} y={1.5} text="RK4 [−2,785; 0]" tone="nhan" />
          <Segment from={[-5.3, 0.8]} to={[0, 0.8]} tone="chinh" width={5} />
          <Label x={-5.2} y={0.8} text="Euler ẩn (−∞; 0]" tone="chinh" />
          <Point x={Math.max(-5.3, Math.min(0.3, z))} y={0.6} r={5.5} tone={onEu ? 'tot' : 'xau'} label={`z = ${fmt(z, 2)}`} />
        </Plot>
      </div>
    </Demo>
  );
}
