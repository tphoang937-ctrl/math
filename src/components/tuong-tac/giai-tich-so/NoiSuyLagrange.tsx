import { useMemo, useState } from 'preact/hooks';
import { Plot, FunctionGraph, DraggablePoint, Select, Toggle, Demo } from '../core';
import { lagrange, coSoLagrange, heSoLuyThua, vietDaThuc } from './lib/noi-suy';

type Diem = [number, number];
const PRESET: { id: string; ten: string; diem: Diem[] }[] = [
  { id: 'parabol', ten: '3 mốc: (−1; 0), (0; 2), (1; 0)', diem: [[-1, 0], [0, 2], [1, 0]] },
  { id: 'bon-moc', ten: '4 mốc: thêm (2; 6)', diem: [[-1, 0], [0, 2], [1, 0], [2, 6]] },
  { id: 'nam-moc', ten: '5 mốc gần như thẳng hàng', diem: [[-2, -1], [-1, -0.5], [0, 0], [1, 0.5], [2, 1.2]] },
];
const VX: [number, number] = [-3, 3];
const VY: [number, number] = [-3, 7];
const TONE = ['phu', 'nhan', 'tot', 'xau'] as const;
const SO_DUOI = '₀₁₂₃₄₅₆₇₈₉';

/**
 * Đa thức nội suy Lagrange: kéo các mốc (xᵢ; yᵢ), đường đậm là P(x) = Σ yᵢℓᵢ(x) đi qua mọi mốc.
 * Bật "từng số hạng" để thấy mỗi yᵢℓᵢ(x): bằng yᵢ tại xᵢ và bằng 0 tại các mốc còn lại.
 */
export default function NoiSuyLagrange({ preset = 'parabol' }: { preset?: string }) {
  const P0 = PRESET.find((p) => p.id === preset) ?? PRESET[0]!;
  const [id, setId] = useState(P0.id);
  const [diem, setDiem] = useState<Diem[]>(P0.diem);
  const [hienSoHang, setHienSoHang] = useState(false);
  const xs = diem.map((d) => d[0]);
  const ys = diem.map((d) => d[1]);
  const P = useMemo(() => (x: number) => lagrange(xs, ys, x), [diem]);
  const a = useMemo(() => heSoLuyThua(xs, ys), [diem]);
  const bac = (() => {
    const lon = Math.max(1, ...a.map(Math.abs));
    for (let k = a.length - 1; k > 0; k--) if (Math.abs(a[k]!) > 1e-9 * lon) return k;
    return 0;
  })();
  const soHang = useMemo(() => xs.map((_, i) => (x: number) => ys[i]! * coSoLagrange(xs, i, x)), [diem]);

  /** Giữ hoành độ các mốc phân biệt (cách nhau ít nhất 0,1) để bài toán nội suy có nghiệm duy nhất. */
  const dat = (i: number, x: number, y: number) => {
    const khac = xs.filter((_, j) => j !== i);
    let nx = Math.min(VX[1] - 0.1, Math.max(VX[0] + 0.1, x));
    for (const t of khac) if (Math.abs(nx - t) < 0.1) nx = t + (nx >= t ? 0.1 : -0.1);
    const ny = Math.min(VY[1] - 0.1, Math.max(VY[0] + 0.1, y));
    setDiem(diem.map((d, j) => (j === i ? [nx, ny] : d)));
  };

  return (
    <Demo
      title="Đa thức nội suy Lagrange"
      controls={
        <>
          <Select
            label="Bộ mốc"
            value={id}
            options={PRESET.map((p) => ({ value: p.id, label: p.ten }))}
            onChange={(v) => {
              setId(v);
              setDiem(PRESET.find((p) => p.id === v)!.diem);
            }}
          />
          <Toggle label="Hiện từng số hạng yᵢ·ℓᵢ(x)" checked={hienSoHang} onChange={setHienSoHang} />
        </>
      }
      readout={
        <>
          <p>
            <strong data-ket-qua="da-thuc">P(x) = {vietDaThuc(a, 3)}</strong>
          </p>
          <p>
            {diem.length} mốc, bậc thực sự của P là <strong data-ket-qua="bac">{bac}</strong> (luôn ≤ {diem.length - 1}).
          </p>
        </>
      }
      note="Kéo một mốc (hoặc chọn mốc rồi dùng phím mũi tên): cả đường cong thay đổi, vì mỗi ℓᵢ(x) phụ thuộc mọi hoành độ. Mốc gần thẳng hàng thì bậc thực sự có thể thấp hơn số mốc trừ 1."
    >
      <Plot x={VX} y={VY} label="Đa thức nội suy đi qua các mốc kéo được">
        {hienSoHang &&
          soHang.map((g, i) => (
            <g key={i} data-co-so={i}>
              <FunctionGraph f={g} tone={TONE[i % TONE.length]} width={1.6} dashed />
            </g>
          ))}
        <FunctionGraph f={P} width={3} />
        {diem.map((d, i) => (
          <DraggablePoint key={i} x={d[0]} y={d[1]} label={`Mốc thứ ${i + 1} (x${SO_DUOI[i]}; y${SO_DUOI[i]})`} tone={hienSoHang ? TONE[i % TONE.length] : 'nhan'} onChange={(x, y) => dat(i, x, y)} />
        ))}
      </Plot>
    </Demo>
  );
}
