import { useMemo, useState } from 'preact/hooks';
import { Plot, Point, Segment, Select, Slider, Demo, KhungCho, KetQuaCho } from '../core';
import { fmt } from '../../../lib/math/format';
import { useOHam, OHamSo } from './OHam';
import { lamTron, saiPhanTien, saiPhanTrungTam, saiPhanTrungTam5, richardson, hToiUu } from './lib/tich-phan-so';

type Ham = (x: number) => number;

const PRESET = [
  { id: 'exp', ten: 'eˣ tại x = 1', f: 'exp(x)', x0: 1 },
  { id: 'sin', ten: 'sin x tại x = 1', f: 'sin(x)', x0: 1 },
  { id: 'ln', ten: 'ln x tại x = 2', f: 'ln(x)', x0: 2 },
  { id: 'can', ten: '√x tại x = 0,25', f: 'sqrt(x)', x0: 0.25 },
];

/** Các bước h = 10^(−k/4), k = 0, …, 56 (từ 1 tới 10⁻¹⁴). */
const LUOI_H = Array.from({ length: 57 }, (_, k) => 10 ** (-k / 4));
const lg = (e: number) => Math.log10(Math.max(e, 1e-17));

/** Đạo hàm tham chiếu: Richardson trên sai phân trung tâm năm điểm (sai số cỡ 10⁻¹³ với hàm trơn). */
function daoHamThamChieu(f: Ham, x: number) {
  return richardson(saiPhanTrungTam5(f, x, 0.02), saiPhanTrungTam5(f, x, 0.01), 4);
}

/**
 * Sai số của đạo hàm số theo bước h trên thang log–log: phần cắt cụt (dốc 1 với sai phân tiến, dốc 2 với
 * trung tâm) và phần làm tròn (dốc −1); giả lập máy t chữ số để thấy rõ h tối ưu.
 */
export default function SaiSoDaoHamSo({ preset = 'exp', mu_h = -2, chu_so = 16 }: { preset?: string; mu_h?: number; chu_so?: number }) {
  const P0 = PRESET.find((p) => p.id === preset) ?? PRESET[0]!;
  const [id, setId] = useState(P0.id);
  const P = PRESET.find((p) => p.id === id)!;
  const x0 = P.x0;
  const o = useOHam(P0.f, x0 - 0.2, x0 + 0.2, true);
  const f: Ham = o.f ?? (() => 0);
  const [mh, setMh] = useState(mu_h);
  const [t, setT] = useState(chu_so);

  const kq = useMemo(() => {
    const fr: Ham = t >= 16 ? f : (x) => lamTron(f(x), t);
    const D = daoHamThamChieu(f, x0);
    const diem = LUOI_H.map((h) => ({ h, et: Math.abs(saiPhanTien(fr, x0, h) - D), ec: Math.abs(saiPhanTrungTam(fr, x0, h) - D) }));
    const tot = (k: 'et' | 'ec') => diem.reduce((m, d) => (d[k] < m[k] ? d : m)).h;
    const doc = (s: (f: Ham, x: number, h: number) => number) => Math.log10(Math.abs(s(f, x0, 0.1) - D) / Math.abs(s(f, x0, 0.01) - D));
    const eps = Math.abs(f(x0)) * (t >= 16 ? 1.1e-16 : 0.5 * 10 ** (1 - t)) || 1e-16;
    const M2 = Math.abs((f(x0 + 1e-3) - 2 * f(x0) + f(x0 - 1e-3)) / 1e-6);
    const k3 = 0.01;
    const M3 = Math.abs((f(x0 + 2 * k3) - 2 * f(x0 + k3) + 2 * f(x0 - k3) - f(x0 - 2 * k3)) / (2 * k3 ** 3));
    return {
      fr,
      D,
      diem,
      htTien: tot('et'),
      htTT: tot('ec'),
      docTien: doc(saiPhanTien),
      docTT: doc(saiPhanTrungTam),
      hsTien: M2 > 1e-9 ? hToiUu('tien', eps, M2) : NaN,
      hsTT: M3 > 1e-9 ? hToiUu('trung-tam', eps, M3) : NaN,
    };
  }, [f, x0, t]);

  const h = 10 ** mh;
  const dTien = saiPhanTien(kq.fr, x0, h);
  const dTT = saiPhanTrungTam(kq.fr, x0, h);
  const hien = (v: number) => (Number.isFinite(v) ? fmt(v, 3) : 'không xác định (M = 0)');

  return (
    <Demo
      title="Sai số của đạo hàm số theo bước h"
      controls={
        <>
          <Select
            label="Ví dụ"
            value={id}
            options={PRESET.map((p) => ({ value: p.id, label: p.ten }))}
            onChange={(v) => {
              setId(v);
              o.datChu(PRESET.find((p) => p.id === v)!.f);
            }}
          />
          <OHamSo o={o} />
          <Slider label="Bước h = 10^m, m" value={mh} min={-12} max={0} step={0.25} onChange={setMh} format={(v) => fmt(v, 2)} />
          <Slider
            label="Số chữ số có nghĩa của máy t"
            value={t}
            min={4}
            max={16}
            step={1}
            onChange={setT}
            format={(v) => (v >= 16 ? 'máy thật (≈ 16)' : String(v))}
          />
        </>
      }
      readout={
        <KetQuaCho dang_cho={o.dangCho} loi={o.loi} co_hinh_cu={o.f !== null}>
          <p>
            Tại x = {fmt(x0, 4)}, h = {fmt(h, 3)}: sai phân tiến <strong data-ket-qua="tien">{fmt(dTien, 6)}</strong> (sai số {fmt(Math.abs(dTien - kq.D), 2)}), trung tâm{' '}
            <strong data-ket-qua="trung-tam">{fmt(dTT, 6)}</strong> (sai số {fmt(Math.abs(dTT - kq.D), 2)}); f′(x) ≈ {fmt(kq.D, 10)}.
          </p>
          <p>
            Độ dốc phần cắt cụt (h = 0,1 → 0,01): tiến <strong data-ket-qua="doc-tien">{fmt(kq.docTien, 2)}</strong>, trung tâm{' '}
            <strong data-ket-qua="doc-trung-tam">{fmt(kq.docTT, 2)}</strong>.
          </p>
          <p>
            h tốt nhất trên lưới: tiến <strong data-ket-qua="h-tot-tien">{fmt(kq.htTien, 3)}</strong>, trung tâm <strong data-ket-qua="h-tot-trung-tam">{fmt(kq.htTT, 3)}</strong>. Lý
            thuyết h* = 2√(ε/M₂): <strong data-ket-qua="h-sao-tien">{hien(kq.hsTien)}</strong>; h* = ∛(3ε/M₃):{' '}
            <strong data-ket-qua="h-sao-trung-tam">{hien(kq.hsTT)}</strong>.
          </p>
        </KetQuaCho>
      }
      note="Trục hoành log₁₀ h, trục tung log₁₀ sai số. Chấm đỏ: sai phân tiến; chấm xanh rỗng: trung tâm. Bên phải (h lớn) là sai số cắt cụt, dốc 1 và 2; bên trái (h nhỏ) là sai số làm tròn, dốc −1 và lởm chởm. Vạch dọc đứt là h đang chọn. Giảm t để thấy đáy chữ V dời sang phải."
    >
      <KhungCho dang_cho={o.dangCho}>
        <Plot x={[-14.5, 0.3]} y={[-17, 2]} height={300} label="log₁₀ sai số theo log₁₀ h" xLabel="log₁₀ h" yLabel="log₁₀ sai số">
          <Segment from={[mh, -17]} to={[mh, 2]} tone="nhat" dashed />
          {kq.diem.map((d) => (
            <g key={d.h}>
              <Point x={Math.log10(d.h)} y={lg(d.et)} r={3} tone="xau" />
              <Point x={Math.log10(d.h)} y={lg(d.ec)} r={3} tone="tot" hollow />
            </g>
          ))}
        </Plot>
      </KhungCho>
    </Demo>
  );
}
