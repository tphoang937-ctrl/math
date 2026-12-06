import { useState } from 'preact/hooks';
import { Demo, Plot, Point, Segment, Select, Slider, Tex } from '../core';
import { fmt } from '../../../lib/math/format';
import { DAC_TRUNG, dacTrung, modun, momentTuDacTrung, type LoaiDacTrung } from './lib/dac-trung';
import Duong from './Duong';
import './xac-suat.css';

const T = 10;
const VONG: [number, number][] = Array.from({ length: 121 }, (_, i) => [Math.cos((2 * Math.PI * i) / 120), Math.sin((2 * Math.PI * i) / 120)]);

/**
 * Hàm đặc trưng φ(t) = E e^{itX} của Y = aX + b: phần thực, phần ảo, môđun theo t (trái) và đường cong φ(t)
 * trong mặt phẳng phức, luôn nằm trong đĩa đơn vị (phải). Đọc E(Y), E(Y²) từ đạo hàm của φ tại 0.
 */
export default function HamDacTrung({
  phan_phoi = 'bernoulli',
  tham_so,
  a: a0 = 1,
  b: b0 = 0,
  t0: t00 = 1,
}: {
  phan_phoi?: LoaiDacTrung;
  tham_so?: number;
  a?: number;
  b?: number;
  t0?: number;
}) {
  const [loai, setLoai] = useState<LoaiDacTrung>(phan_phoi);
  const [ths, setThs] = useState<Partial<Record<LoaiDacTrung, number>>>(tham_so !== undefined ? { [phan_phoi]: tham_so } : {});
  const [a, setA] = useState(a0);
  const [b, setB] = useState(b0);
  const [t0, setT0] = useState(t00);
  const d = DAC_TRUNG[loai];
  const th = ths[loai] ?? d.thamSo?.macDinh ?? 0;
  const phi = (t: number) => dacTrung(loai, th, t, a, b);
  const z0 = phi(t0);
  const N = 500;
  const ts = Array.from({ length: N + 1 }, (_, i) => -T + (2 * T * i) / N);
  const zs = ts.map(phi);
  const { m1, m2 } = momentTuDacTrung(phi);
  const kv = a * d.kyVong(th) + b;
  const ps = a * a * d.phuongSai(th);

  return (
    <Demo
      title="Hàm đặc trưng φ(t) = E e^{itY} của Y = aX + b"
      controls={
        <>
          <Select<LoaiDacTrung>
            label="Phân phối của X"
            value={loai}
            options={(Object.keys(DAC_TRUNG) as LoaiDacTrung[]).map((v) => ({ value: v, label: DAC_TRUNG[v].ten }))}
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
          <Slider label="a (co giãn)" value={a} min={0.25} max={3} step={0.05} onChange={setA} format={(v) => fmt(v, 2)} />
          <Slider label="b (tịnh tiến)" value={b} min={-3} max={3} step={0.1} onChange={setB} format={(v) => fmt(v, 2)} />
          <Slider label="t₀ (điểm đọc)" value={t0} min={-T} max={T} step={0.05} onChange={setT0} format={(v) => fmt(v, 2)} />
        </>
      }
      readout={
        <>
          <p class="xs-tex">
            <Tex tex={`\\varphi_X(t) = ${d.tex}, \\qquad \\varphi_{aX+b}(t) = e^{itb}\\,\\varphi_X(at)`} />
          </p>
          <p>
            φ(t₀) = {fmt(z0.re, 4)} {z0.im < 0 ? '−' : '+'} {fmt(Math.abs(z0.im), 4)}·i; <strong>|φ(t₀)| = {fmt(modun(z0), 4)}</strong> ≤ 1.
          </p>
          <p>
            {loai === 'cauchy'
              ? 'φ có góc nhọn tại t = 0 nên không khả vi tại 0: Y không có kỳ vọng (và không có phương sai).'
              : `Từ đạo hàm tại 0: E(Y) ≈ ${fmt(m1, 3)} (= φ′(0)/i), E(Y²) ≈ ${fmt(m2, 3)} (= −φ″(0)), nên D(Y) ≈ ${fmt(m2 - m1 * m1, 3)}; tính trực tiếp: E(Y) = ${fmt(kv, 3)}, D(Y) = ${fmt(ps, 3)}.`}
          </p>
        </>
      }
      note="Kéo b: đường cong bên phải quay quanh gốc (nhân với e^(itb)), phần thực và phần ảo dao động, nhưng môđun |φ| không đổi. Kéo a: đồ thị bị nén theo trục t (φ_X(at)). Phân phối đối xứng quanh 0 (đều, chuẩn, Cauchy với b = 0) có φ thực. Rời rạc trên số nguyên (Bernoulli, Poisson) thì |φ| tuần hoàn chu kỳ 2π/a (φ cũng tuần hoàn khi b = 0)."
    >
      <div class="xs-dd">
        <Plot x={[-T, T]} y={[-1.1, 1.1]} height={300} label="Phần thực, phần ảo và môđun của φ theo t" xLabel="t" yLabel="φ(t)">
          <Duong pts={ts.map((t, i): [number, number] => [t, modun(zs[i])])} tone="nhat" width={1.5} />
          <Duong pts={ts.map((t, i): [number, number] => [t, zs[i].re])} tone="chinh" />
          <Duong pts={ts.map((t, i): [number, number] => [t, zs[i].im])} tone="nhan" />
          <Segment from={[t0, -1.1]} to={[t0, 1.1]} tone="xau" dashed />
          <Point x={t0} y={z0.re} tone="chinh" label="Re" />
          <Point x={t0} y={z0.im} tone="nhan" label="Im" />
        </Plot>
        <Plot x={[-1.15, 1.15]} y={[-1.15, 1.15]} width={300} height={300} label="Đường cong φ(t) trong mặt phẳng phức, trong đĩa đơn vị" xLabel="Re" yLabel="Im">
          <Duong pts={VONG} tone="nhat" width={1} />
          <Duong pts={zs.map((z): [number, number] => [z.re, z.im])} tone="phu" width={1.5} />
          <Point x={1} y={0} tone="tot" label="φ(0) = 1" />
          <Point x={z0.re} y={z0.im} tone="xau" label="φ(t₀)" />
        </Plot>
      </div>
    </Demo>
  );
}
