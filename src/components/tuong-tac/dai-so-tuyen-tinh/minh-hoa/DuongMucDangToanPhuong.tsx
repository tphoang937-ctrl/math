import { useState } from 'preact/hooks';
import { Arrow, Demo, DraggablePoint, Label, Plot, Polygon, Segment, Select, Slider, Toggle, Tex, clamp } from '../../core';
import Duong from '../../xac-suat/Duong';
import { TEN_LOAI, duongMuc2, phanLoaiTheoTriRieng, phoDoiXung2, type V2 } from '../lib/doi-xung';
import { so } from './chung/chu';

export interface DuongMucDangToanPhuongProps {
  /** Q(x, y) = a x² + 2b xy + c y², ma trận [[a, b], [b, c]] */
  a?: number;
  b?: number;
  c?: number;
  /** vị trí ban đầu của điểm x */
  x0?: V2;
}

const R = 3;
const lam = (x: number) => Math.round(x * 100) / 100 + 0;
const s2 = (x: number) => so(lam(x));
const texSo = (x: number) => String(lam(x)).replace('.', '{,}');
const diem = (p: V2) => `(${s2(p[0])}; ${s2(p[1])})`;

const MAU: { value: string; label: string; abc: [number, number, number] }[] = [
  { value: 'elip', label: 'Elip nghiêng: [[2, 1], [1, 2]]', abc: [2, 1, 2] },
  { value: 'elip-thang', label: 'Elip thẳng: [[3, 0], [0, 1]]', abc: [3, 0, 1] },
  { value: 'hypebol', label: 'Hypebol: [[1, 2], [2, 1]]', abc: [1, 2, 1] },
  { value: 'suy-bien', label: 'Suy biến: [[1, 1], [1, 1]]', abc: [1, 1, 1] },
  { value: 'am', label: 'Xác định âm: [[−2, 1], [1, −2]]', abc: [-2, 1, -2] },
];

/**
 * Dạng toàn phương Q(x) = xᵀAx với A đối xứng 2×2: đường mức Q = 1 cùng hai trục chính (vectơ riêng).
 * Trong hệ trục chính y = Qᵀx, Q = λ₁y₁² + λ₂y₂²: hết số hạng chéo. Trên đường tròn đơn vị, Q nằm giữa λ₂ và λ₁.
 */
export default function DuongMucDangToanPhuong({ a: a0 = 2, b: b0 = 1, c: c0 = 2, x0 = [1, 0] }: DuongMucDangToanPhuongProps) {
  const [a, setA] = useState(a0);
  const [b, setB] = useState(b0);
  const [c, setC] = useState(c0);
  const [x, setX] = useState<V2>(x0);
  const [tron, setTron] = useState(false);

  const pho = phoDoiXung2(a, b, c);
  const [l1, l2] = pho.lambda;
  const [q1, q2] = pho.q;
  const loai = phanLoaiTheoTriRieng([l1, l2]);
  const muc = duongMuc2(a, b, c, R);
  const mucAm = duongMuc2(-a, -b, -c, R);
  const Q = a * x[0] * x[0] + 2 * b * x[0] * x[1] + c * x[1] * x[1];
  const y: V2 = [q1[0] * x[0] + q1[1] * x[1], q2[0] * x[0] + q2[1] * x[1]];
  const Qc = l1 * y[0] * y[0] + l2 * y[1] * y[1];

  const veTron = (p: V2): V2 => {
    const n = Math.hypot(p[0], p[1]);
    return n < 1e-9 ? [1, 0] : [p[0] / n, p[1] / n];
  };
  const rangBuoc = (px: number, py: number): V2 =>
    tron ? veTron([px, py]) : [clamp(Math.round(px * 4) / 4, -R, R), clamp(Math.round(py * 4) / 4, -R, R)];

  const moTaMuc = (() => {
    switch (muc.loai) {
      case 'elip':
        return `Đường mức Q = 1 là một elip: bán trục 1/√λ₁ = ${s2(muc.banTruc![0])} theo q₁ và 1/√λ₂ = ${s2(muc.banTruc![1])} theo q₂.`;
      case 'hypebol':
        return 'Đường mức Q = 1 là một hypebol (λ₁ > 0 > λ₂) có hai trục đối xứng là hai trục chính; nét đứt là đường mức Q = −1.';
      case 'cap-duong-thang':
        return 'λ₂ = 0: đường mức Q = 1 suy biến thành hai đường thẳng song song với q₂ (Q không đổi khi đi dọc q₂).';
      default:
        return 'λ₁ ≤ 0: Q(x) ≤ 0 với mọi x nên không có điểm nào có Q = 1; nét đứt là đường mức Q = −1.';
    }
  })();

  const datMau = (v: string) => {
    const m = MAU.find((t) => t.value === v);
    if (!m) return;
    setA(m.abc[0]);
    setB(m.abc[1]);
    setC(m.abc[2]);
  };

  return (
    <Demo
      title="Dạng toàn phương: đường mức và trục chính"
      controls={
        <>
          <Select label="Ví dụ" value="" options={[{ value: '', label: '— chọn —' }, ...MAU.map(({ value, label }) => ({ value, label }))]} onChange={datMau} />
          <Slider label="a" value={a} min={-3} max={3} step={0.5} onChange={setA} />
          <Slider label="b" value={b} min={-3} max={3} step={0.5} onChange={setB} />
          <Slider label="c" value={c} min={-3} max={3} step={0.5} onChange={setC} />
          <Toggle
            label="Giữ x trên đường tròn đơn vị"
            checked={tron}
            onChange={(v) => {
              setTron(v);
              if (v) setX(veTron(x));
            }}
          />
          <button type="button" onClick={() => setX(q1)}>
            Đặt x = q₁
          </button>
          <button type="button" onClick={() => setX(q2)}>
            Đặt x = q₂
          </button>
        </>
      }
      readout={
        <div>
          <p>
            <Tex tex={`A = \\begin{pmatrix} ${texSo(a)} & ${texSo(b)} \\\\ ${texSo(b)} & ${texSo(c)} \\end{pmatrix},\\quad Q(x) = x^TAx`} />
          </p>
          <p>
            λ₁ = {s2(l1)}, q₁ = {diem(q1)}; λ₂ = {s2(l2)}, q₂ = {diem(q2)}.
          </p>
          <p data-loai={loai}>
            Dạng toàn phương <strong>{TEN_LOAI[loai]}</strong>. {moTaMuc}
          </p>
          <p data-q={String(Q)}>
            x = {diem(x)}: Q(x) = {s2(a)}·{s2(x[0])}² + 2·{s2(b)}·{s2(x[0])}·{s2(x[1])} + {s2(c)}·{s2(x[1])}² = <strong>{s2(Q)}</strong>.
          </p>
          <p data-q-chinh={String(Qc)}>
            Toạ độ theo trục chính y = Qᵀx = {diem(y)}: λ₁y₁² + λ₂y₂² = {s2(l1)}·{s2(y[0])}² + ({s2(l2)})·{s2(y[1])}² = {s2(Qc)}, không còn số hạng chéo.
          </p>
          {tron && (
            <p>
              λ₂ ≤ Q(x) ≤ λ₁ khi |x| = 1: {s2(l2)} ≤ {s2(Q)} ≤ {s2(l1)}. Lớn nhất tại ±q₁, nhỏ nhất tại ±q₂.
            </p>
          )}
        </div>
      }
      note="Kéo điểm x (hoặc dùng phím mũi tên). Nét liền: Q = 1; nét chấm: hai trục chính; mũi tên q₁, q₂: vectơ riêng đơn vị."
    >
      <Plot x={[-R, R]} y={[-R, R]} width={480} height={480} label="Đường mức Q(x) = 1 và hai trục chính">
        {muc.loai === 'elip' && <Polygon points={muc.nhanh[0]!} tone="chinh" opacity={0.12} />}
        {muc.nhanh.map((nh, i) => (
          <Duong key={`m${i}`} pts={nh} tone="chinh" width={2.5} />
        ))}
        {(muc.loai === 'hypebol' || muc.loai === 'rong') &&
          mucAm.nhanh.map((nh, i) => (
            // stroke-dasharray trên nhóm được polyline bên trong kế thừa: đường mức Q = −1 vẽ nét đứt
            <g key={`a${i}`} data-muc-am stroke-dasharray="6 4">
              <Duong pts={nh} tone="phu" width={1.5} opacity={0.7} />
            </g>
          ))}
        <Segment from={[-2 * R * q1[0], -2 * R * q1[1]]} to={[2 * R * q1[0], 2 * R * q1[1]]} tone="nhat" dashed />
        <Segment from={[-2 * R * q2[0], -2 * R * q2[1]]} to={[2 * R * q2[0], 2 * R * q2[1]]} tone="nhat" dashed />
        {tron && (
          <Duong
            pts={Array.from({ length: 121 }, (_, i) => [Math.cos((i * Math.PI) / 60), Math.sin((i * Math.PI) / 60)] as V2)}
            tone="nhat"
            width={1.5}
          />
        )}
        <Arrow to={q1} tone="tot" />
        <Arrow to={q2} tone="phu" />
        <Label x={q1[0] * 1.15 + 0.05} y={q1[1] * 1.15 + 0.1} text="q₁" tone="tot" />
        <Label x={q2[0] * 1.15 + 0.05} y={q2[1] * 1.15 + 0.1} text="q₂" tone="phu" />
        <Label x={x[0] + 0.15} y={x[1] + 0.2} text={`Q = ${s2(Q)}`} tone="nhan" />
        <DraggablePoint x={x[0]} y={x[1]} label="Điểm x" tone="nhan" step={0.25} constrain={rangBuoc} onChange={(px, py) => setX([px, py])} />
      </Plot>
    </Demo>
  );
}
