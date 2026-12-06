import { useMemo, useState } from 'preact/hooks';
import { Plot, Point, Slider, Select, Demo } from '../core';
import { fmt } from '../../../lib/math/format';
import { tinhVoiTChuSo, type PhepToanT } from './lib/sai-so';

interface ViDuMat {
  id: string;
  ten: string;
  congThuc: [string, string];
  truc: (op: PhepToanT, x: number) => number;
  bien: (op: PhepToanT, x: number) => number;
  dung: (x: number) => number;
  /** khoảng log10(x) để vẽ */
  logX: [number, number];
  x0: number;
}

const VI_DU: ViDuMat[] = [
  {
    id: '1-cos',
    ten: '(1 − cos x)/x² khi x nhỏ',
    congThuc: ['(1 − cos x)/x²', '2·sin²(x/2)/x²'],
    truc: (op, x) => op.chia(op.tru(1, op.cos(x)), op.nhan(x, x)),
    bien: (op, x) => {
      const s = op.sin(op.chia(x, 2));
      return op.chia(op.nhan(2, op.nhan(s, s)), op.nhan(x, x));
    },
    dung: (x) => (2 * Math.sin(x / 2) ** 2) / (x * x),
    logX: [-5, 0],
    x0: 0.01,
  },
  {
    id: 'can',
    ten: '√(x+1) − √x khi x lớn',
    congThuc: ['√(x+1) − √x', '1/(√(x+1) + √x)'],
    truc: (op, x) => op.tru(op.can(op.cong(x, 1)), op.can(x)),
    bien: (op, x) => op.chia(1, op.cong(op.can(op.cong(x, 1)), op.can(x))),
    dung: (x) => 1 / (Math.sqrt(x + 1) + Math.sqrt(x)),
    logX: [0, 8],
    x0: 1000,
  },
];

/** log10 của sai số tương đối, chặn dưới ở 10^-16 và trên ở 10^1 để vẽ được. */
function logSaiSo(v: number, dung: number): number {
  const e = Math.abs(v - dung) / Math.abs(dung);
  if (!Number.isFinite(e)) return 1;
  return Math.min(1, Math.max(-16, Math.log10(Math.max(e, 1e-16))));
}

/**
 * Mất chữ số có nghĩa: tính cùng một đại lượng bằng hai công thức tương đương trên một
 * "máy tính" t chữ số; vẽ sai số tương đối theo x (cả hai trục thang log).
 */
export default function MatChuSo({ vi_du = '1-cos', t = 4, x }: { vi_du?: string; t?: number; x?: number }) {
  const [id, setId] = useState(vi_du);
  const V = VI_DU.find((v) => v.id === id) ?? VI_DU[0]!;
  const [tt, setT] = useState(t);
  const [xx, setX] = useState(x ?? V.x0);
  const xHien = Math.min(10 ** V.logX[1], Math.max(10 ** V.logX[0], xx));
  const tr = tinhVoiTChuSo(tt, (op) => V.truc(op, xHien));
  const bd = tinhVoiTChuSo(tt, (op) => V.bien(op, xHien));
  const dung = V.dung(xHien);
  const fTruc = useMemo(() => (lx: number) => logSaiSo(tinhVoiTChuSo(tt, (op) => V.truc(op, 10 ** lx)), V.dung(10 ** lx)), [V, tt]);
  const fBien = useMemo(() => (lx: number) => logSaiSo(tinhVoiTChuSo(tt, (op) => V.bien(op, 10 ** lx)), V.dung(10 ** lx)), [V, tt]);
  const mau = useMemo(() => {
    const n = 160;
    return Array.from({ length: n + 1 }, (_, i) => {
      const lx = V.logX[0] + ((V.logX[1] - V.logX[0]) * i) / n;
      return { lx, truc: fTruc(lx), bien: fBien(lx) };
    });
  }, [V, fTruc, fBien]);
  const pct = (v: number) => `${fmt((100 * Math.abs(v - dung)) / Math.abs(dung), 3)}%`;

  return (
    <Demo
      title="Mất chữ số có nghĩa khi trừ hai số gần nhau"
      controls={
        <>
          <Select
            label="Ví dụ"
            value={V.id}
            options={VI_DU.map((v) => ({ value: v.id, label: v.ten }))}
            onChange={(v) => {
              setId(v);
              setX(VI_DU.find((w) => w.id === v)!.x0);
            }}
          />
          <Slider label="Số chữ số có nghĩa t của máy" value={tt} min={3} max={15} step={1} onChange={(v) => setT(Math.round(v))} format={(v) => String(Math.round(v))} />
          <Slider label="x" value={xHien} min={10 ** V.logX[0]} max={10 ** V.logX[1]} log onChange={setX} format={(v) => fmt(v, 6)} />
        </>
      }
      readout={
        <>
          <p>
            Giá trị đúng: {fmt(dung, 8)}. Công thức trực tiếp {V.congThuc[0]}: <strong data-ket-qua="truc-tiep">{fmt(tr, 8)}</strong> (sai số tương đối {pct(tr)}).
          </p>
          <p>
            Công thức biến đổi {V.congThuc[1]}: <strong data-ket-qua="bien-doi">{fmt(bd, 8)}</strong> (sai số tương đối {pct(bd)}).
          </p>
        </>
      }
      note="Đồ thị: trục hoành là log₁₀ x, trục tung là log₁₀ của sai số tương đối (−3 nghĩa là đúng khoảng 3 chữ số). Chấm đỏ: công thức trực tiếp; chấm xanh: công thức đã biến đổi (mỗi chấm là một giá trị x được tính thử; sai số bằng 0 được vẽ ở đáy). Mỗi phép toán được làm tròn về t chữ số có nghĩa."
    >
      <Plot x={V.logX} y={[-16, 0.5]} label="Sai số tương đối của hai công thức theo x, thang log" xLabel="log₁₀ x" yLabel="log₁₀ sai số">
        {mau.map((m) => (
          <g key={`t${m.lx}`} data-mau="truc-tiep">
            <Point x={m.lx} y={m.truc} r={2.2} tone="xau" />
          </g>
        ))}
        {mau.map((m) => (
          <g key={`b${m.lx}`} data-mau="bien-doi">
            <Point x={m.lx} y={m.bien} r={2.2} tone="tot" />
          </g>
        ))}
        <Point x={Math.log10(xHien)} y={fTruc(Math.log10(xHien))} tone="xau" />
        <Point x={Math.log10(xHien)} y={fBien(Math.log10(xHien))} tone="tot" />
      </Plot>
    </Demo>
  );
}
