import { useState } from 'preact/hooks';
import { Arrow, Demo, DraggablePoint, Label, NumberInput, Plot, Segment, Select, Tex, Toggle } from '../../core';
import { triRieng2 } from '../lib/tri-rieng';
import { diem, so } from './chung/chu';

type V2 = [number, number];
type M2 = [[number, number], [number, number]];

export interface TimVectoRiengProps {
  /** ma trận 2×2 */
  A?: number[][];
}

const MAU: Record<string, { ten: string; A: M2 }> = {
  'doi-xung': { ten: 'Đối xứng (2 1; 1 2)', A: [[2, 1], [1, 2]] },
  'khong-doi-xung': { ten: 'Không đối xứng (1 2; 3 2)', A: [[1, 2], [3, 2]] },
  chieu: { ten: 'Chiếu lên trục Ox (1 0; 0 0)', A: [[1, 0], [0, 0]] },
  truot: { ten: 'Phép trượt (1 1; 0 1)', A: [[1, 1], [0, 1]] },
  quay: { ten: 'Quay 90° (0 −1; 1 0)', A: [[0, -1], [1, 0]] },
  'vo-huong': { ten: 'Vị tự (2 0; 0 2)', A: [[2, 0], [0, 2]] },
};

const BK = 2; // bán kính đường tròn chứa đầu mút v
const ap = (A: M2, v: V2): V2 => [A[0][0] * v[0] + A[0][1] * v[1], A[1][0] * v[0] + A[1][1] * v[1]];
const tron2 = (x: number) => Math.round(x * 100) / 100 + 0;
const soTex = (x: number) => so(tron2(x)).replace('−', '-').replace(',', '{,}');

/**
 * Quay v quanh gốc, theo dõi Av. v là vectơ riêng khi Av nằm trên đường thẳng span{v}: Av = λv.
 * Đường cong mảnh là ảnh của đường tròn (một elip): nơi elip cắt các phương riêng.
 */
export default function TimVectoRieng({ A: A0 = MAU['doi-xung']!.A }: TimVectoRiengProps) {
  const [A, setA] = useState<M2>([[A0[0]![0]!, A0[0]![1]!], [A0[1]![0]!, A0[1]![1]!]]);
  const [mau, setMau] = useState('');
  const [goc, setGoc] = useState(Math.PI / 3);
  const [hienPhuong, setHienPhuong] = useState(false);

  const v: V2 = [BK * Math.cos(goc), BK * Math.sin(goc)];
  const Av = ap(A, v);
  const ds = triRieng2(A);
  const doDaiAv = Math.hypot(Av[0], Av[1]);
  const sinGoc = doDaiAv < 1e-9 ? 0 : Math.abs(v[0] * Av[1] - v[1] * Av[0]) / (BK * doDaiAv);
  const songSong = sinGoc < 0.02;
  const lambda = (Av[0] * v[0] + Av[1] * v[1]) / (BK * BK);

  const elip: V2[] = Array.from({ length: 73 }, (_, i) => ap(A, [BK * Math.cos((i * Math.PI) / 36), BK * Math.sin((i * Math.PI) / 36)]));
  const R = Math.max(3, ...elip.map((p) => Math.max(Math.abs(p[0]) * 0.75, Math.abs(p[1])))) + 0.5;
  const xa = (R * 4) / 3;

  const sua = (i: number, j: number, x: number) => {
    setMau('');
    setA(A.map((h, a) => (a === i ? h.map((y, b) => (b === j ? x : y)) : h)) as M2);
  };
  const vet = A[0][0] + A[1][1];
  const det = A[0][0] * A[1][1] - A[0][1] * A[1][0];
  const daThuc = `\\det(A - \\lambda I) = \\lambda^2 ${vet === 0 ? '' : `${vet > 0 ? '-' : '+'} ${soTex(Math.abs(vet))}\\lambda`} ${det === 0 ? '' : `${det > 0 ? '+' : '-'} ${soTex(Math.abs(det))}`}`;

  const moTa =
    ds.length === 0
      ? 'A không có trị riêng thực: không vectơ khác 0 nào giữ được phương (Av luôn lệch khỏi đường thẳng qua v).'
      : ds[0]!.moiPhuong
        ? `A = ${so(tron2(ds[0]!.gia_tri))}·I: mọi vectơ khác 0 đều là vectơ riêng.`
        : ds.length === 1
          ? `A có một trị riêng kép λ = ${so(tron2(ds[0]!.gia_tri))} nhưng chỉ một phương riêng: không đủ hai vectơ riêng độc lập.`
          : `A có hai trị riêng λ₁ = ${so(tron2(ds[0]!.gia_tri))}, λ₂ = ${so(tron2(ds[1]!.gia_tri))}, mỗi trị riêng một phương riêng.`;

  return (
    <Demo
      title="Tìm vectơ riêng: quay v, theo dõi Av"
      controls={
        <>
          <Select
            label="Ma trận mẫu"
            value={mau}
            options={[{ value: '', label: '(chọn để nạp)' }, ...Object.entries(MAU).map(([k, m]) => ({ value: k, label: m.ten }))]}
            onChange={(k) => {
              setMau(k);
              if (k) setA(MAU[k]!.A.map((h) => [...h]) as M2);
            }}
          />
          <Toggle label="Hiện các phương riêng" checked={hienPhuong} onChange={setHienPhuong} />
          {ds.map((t, i) => (
            <button key={i} type="button" onClick={() => setGoc(Math.atan2(t.vecto[1], t.vecto[0]))}>
              Đặt v = vectơ riêng ứng với λ = {so(tron2(t.gia_tri))}
            </button>
          ))}
          <div class="dstt-toa-do">
            {A.map((h, i) => (
              <fieldset key={i} class="tt-chinh">
                <legend>Hàng {i + 1} của A</legend>
                {h.map((x, j) => (
                  <NumberInput key={j} label={`A, hàng ${i + 1}, cột ${j + 1}`} value={x} step={1} onChange={(y) => sua(i, j, y)} />
                ))}
              </fieldset>
            ))}
          </div>
        </>
      }
      readout={
        <div>
          <p>
            <Tex tex={daThuc} />
          </p>
          <p data-tri-rieng={ds.map((t) => String(tron2(t.gia_tri))).join(';')}>{moTa}</p>
          <p data-song-song={songSong ? '1' : '0'}>
            v = {diem(v)}, Av = {diem(Av)}.{' '}
            {songSong ? (
              <strong>Av cùng phương với v: Av = {so(tron2(lambda))}·v, v là vectơ riêng.</strong>
            ) : (
              'Av lệch khỏi đường thẳng qua v: v chưa là vectơ riêng.'
            )}
          </p>
        </div>
      }
      note="Kéo đầu mút của v (xanh dương) quanh đường tròn. Av màu tím; đường đứt là đường thẳng qua v. Khi Av rơi đúng lên đường đó, Av = λv. Đường cong mảnh là ảnh của cả đường tròn qua A."
    >
      <Plot x={[-xa, xa]} y={[-R, R]} width={600} height={450} label="Vectơ v, ảnh Av và ảnh của đường tròn qua A">
        {elip.slice(1).map((p, i) => (
          <Segment key={i} from={elip[i]!} to={p} tone="nhat" width={1} />
        ))}
        {hienPhuong &&
          !ds[0]?.moiPhuong &&
          ds.map((t, i) => <Segment key={`p${i}`} from={[-3 * R * t.vecto[0], -3 * R * t.vecto[1]]} to={[3 * R * t.vecto[0], 3 * R * t.vecto[1]]} tone="tot" width={2} dashed />)}
        <Segment from={[(-3 * R * v[0]) / BK, (-3 * R * v[1]) / BK]} to={[(3 * R * v[0]) / BK, (3 * R * v[1]) / BK]} tone={songSong ? 'tot' : 'nhat'} width={1.2} dashed />
        <Arrow to={Av} tone="nhan" />
        <Arrow to={v} tone="chinh" />
        <Label x={v[0] + 0.15} y={v[1] + 0.2} text="v" tone="chinh" />
        <Label x={Av[0] + 0.15} y={Av[1] - 0.4} text="Av" tone="nhan" />
        <DraggablePoint
          x={v[0]}
          y={v[1]}
          label="Đầu mút của v trên đường tròn"
          tone="chinh"
          step={0.1}
          constrain={(x, y) => {
            const g = Math.atan2(y, x);
            return [BK * Math.cos(g), BK * Math.sin(g)];
          }}
          onChange={(x, y) => setGoc(Math.atan2(y, x))}
        />
      </Plot>
    </Demo>
  );
}
