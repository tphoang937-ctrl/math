import { useState } from 'preact/hooks';
import { Arrow, Demo, DraggablePoint, Label, Plot, Segment, Select, Tex, clamp } from '../../core';
import { docPhanSo, laKhong, toNumber, toText, type PhanSo } from '../lib/phan-so';
import { nghichDao, nhanMaTran, toTexMaTran, type MaTran } from '../lib/ma-tran';
import { tuThapPhan } from './chung/thap-phan';

type V2 = [number, number];
export type AnhXa2D = 'doi-xung' | 'chieu' | 'co-gian';

export interface MaTranTheoCoSoProps {
  anh_xa?: AnhXa2D;
  b1?: V2;
  b2?: V2;
}

/** moTa[λ]: vectơ cơ sở là vectơ riêng ứng với trị riêng λ thì nằm ở đâu, bị f làm gì. */
const MAU: Record<AnhXa2D, { ten: string; A: string[][]; b1: V2; b2: V2; moTa: Record<string, string> }> = {
  'doi-xung': {
    ten: 'Đối xứng qua đường y = x/2',
    A: [
      ['3/5', '4/5'],
      ['4/5', '-3/5'],
    ],
    b1: [2, 1],
    b2: [-1, 2],
    moTa: { '1': 'nằm trên trục đối xứng nên giữ nguyên', '-1': 'vuông góc với trục nên đổi hướng' },
  },
  chieu: {
    ten: 'Chiếu vuông góc lên đường y = x/2',
    A: [
      ['4/5', '2/5'],
      ['2/5', '1/5'],
    ],
    b1: [2, 1],
    b2: [-1, 2],
    moTa: { '1': 'nằm trên đường chiếu nên giữ nguyên', '0': 'vuông góc với đường chiếu nên bị ép về 0' },
  },
  'co-gian': {
    ten: 'Co giãn hệ số 2 theo (1; 1), hệ số 3 theo (1; 2)',
    A: [
      ['1', '1'],
      ['-2', '4'],
    ],
    b1: [1, 1],
    b2: [1, 2],
    moTa: { '2': 'nằm trên phương (1; 1) nên bị giãn hệ số 2', '3': 'nằm trên phương (1; 2) nên bị giãn hệ số 3' },
  },
};

const R = 4;
const luoi = (x: number, y: number): V2 => [clamp(Math.round(x * 2) / 2, -R, R), clamp(Math.round(y * 2) / 2, -R * 0.75, R * 0.75)];
const maTranChu = (M: MaTran) => M.map((h) => h.map((x) => toText(x).replace('−', '-')).join(',')).join(';');

/**
 * Cùng một ánh xạ tuyến tính f của mặt phẳng, viết ma trận theo hai cơ sở: chính tắc E và B = (b₁, b₂).
 * [f]_B = P⁻¹ [f]_E P với P = (b₁ b₂); cột j của [f]_B là toạ độ của f(b_j) theo B.
 */
export default function MaTranTheoCoSo({ anh_xa = 'doi-xung', b1: b10 = [1, 0], b2: b20 = [0, 1] }: MaTranTheoCoSoProps) {
  const [t, setT] = useState<AnhXa2D>(anh_xa);
  const [b1, setB1] = useState<V2>(b10);
  const [b2, setB2] = useState<V2>(b20);
  const info = MAU[t];
  const AE: MaTran = info.A.map((h) => h.map((s) => docPhanSo(s)!));
  const P: MaTran = [
    [tuThapPhan(b1[0]), tuThapPhan(b2[0])],
    [tuThapPhan(b1[1]), tuThapPhan(b2[1])],
  ];
  const Pinv = nghichDao(P);
  const AB = Pinv ? nhanMaTran(nhanMaTran(Pinv, AE), P) : null;
  const cheo = AB !== null && laKhong(AB[0]![1]!) && laKhong(AB[1]![0]!);
  const ap = (v: V2): V2 => [
    toNumber(AE[0]![0]!) * v[0] + toNumber(AE[0]![1]!) * v[1],
    toNumber(AE[1]![0]!) * v[0] + toNumber(AE[1]![1]!) * v[1],
  ];
  const fb1 = ap(b1);
  const fb2 = ap(b2);
  const cot = (j: number): PhanSo[] => (AB ? [AB[0]![j]!, AB[1]![j]!] : []);
  // Ma trận chéo thì b_j là vectơ riêng ứng với phần tử chéo thứ j; giải thích theo đúng thứ tự đó.
  const giaiThich = cheo
    ? [0, 1].map((j) => `b${j === 0 ? '₁' : '₂'} ${info.moTa[toText(AB![j]![j]!).replace('−', '-')] ?? ''}`).join(', ') + '.'
    : '';

  const duong: [V2, V2][] = [];
  if (Pinv)
    for (let k = -8; k <= 8; k++) {
      duong.push([
        [k * b1[0] - 12 * b2[0], k * b1[1] - 12 * b2[1]],
        [k * b1[0] + 12 * b2[0], k * b1[1] + 12 * b2[1]],
      ]);
      duong.push([
        [k * b2[0] - 12 * b1[0], k * b2[1] - 12 * b1[1]],
        [k * b2[0] + 12 * b1[0], k * b2[1] + 12 * b1[1]],
      ]);
    }

  return (
    <Demo
      title="Một ánh xạ, hai ma trận: đổi cơ sở"
      controls={
        <>
          <Select
            label="Ánh xạ f"
            value={t}
            options={(Object.keys(MAU) as AnhXa2D[]).map((x) => ({ value: x, label: MAU[x].ten }))}
            onChange={setT}
          />
          <button
            type="button"
            onClick={() => {
              setB1(info.b1);
              setB2(info.b2);
            }}
          >
            Chọn cơ sở thích hợp
          </button>
          <button
            type="button"
            onClick={() => {
              setB1([1, 0]);
              setB2([0, 1]);
            }}
          >
            Về cơ sở chính tắc
          </button>
        </>
      }
      readout={
        <div>
          <p data-ma-tran-e={maTranChu(AE)}>
            Theo cơ sở chính tắc:
            <Tex tex={`[f]_E = ${toTexMaTran(AE)}`} display />
          </p>
          {AB && Pinv ? (
            <>
              <p data-ma-tran-b={maTranChu(AB)}>
                Theo cơ sở B:
                <Tex display tex={`[f]_B = P^{-1}[f]_E\\,P = ${toTexMaTran(Pinv)}${toTexMaTran(AE)}${toTexMaTran(P)} = ${toTexMaTran(AB)}`} />
              </p>
              <p>
                Cột 1 của [f]_B là toạ độ của f(b₁) theo B: f(b₁) = {toText(cot(0)[0]!)}·b₁ + ({toText(cot(0)[1]!)})·b₂; cột 2: f(b₂) ={' '}
                {toText(cot(1)[0]!)}·b₁ + ({toText(cot(1)[1]!)})·b₂.
              </p>
              <p>
                {cheo
                  ? `Theo cơ sở B, ma trận chéo: f chỉ co giãn dọc b₁ và b₂. ${giaiThich}`
                  : 'Ma trận theo B chưa chéo. Kéo b₁, b₂ (hoặc bấm “Chọn cơ sở thích hợp”) để tìm cơ sở làm ma trận đơn giản nhất.'}
              </p>
            </>
          ) : (
            <p>B = (b₁, b₂) không phải cơ sở: hai vectơ cùng phương, P không khả nghịch.</p>
          )}
        </div>
      }
      note="Kéo b₁, b₂. Lưới mảnh là lưới toạ độ của B. Mũi tên mảnh là f(b₁), f(b₂): đọc toạ độ của chúng trên lưới B được hai cột của [f]_B."
    >
      <Plot x={[-R, R]} y={[-R * 0.75, R * 0.75]} width={600} height={450} label={`Ánh xạ ${info.ten} và cơ sở B`}>
        {duong.map(([p, q], i) => (
          <Segment key={i} from={p} to={q} tone="phu" width={0.7} />
        ))}
        {t !== 'co-gian' && <Segment from={[-8, -4]} to={[8, 4]} tone="nhat" width={2} dashed />}
        <Arrow to={fb1} tone="chinh" width={1.8} />
        <Arrow to={fb2} tone="nhan" width={1.8} />
        <Arrow to={b1} tone="chinh" />
        <Arrow to={b2} tone="nhan" />
        <Label x={b1[0] + 0.15} y={b1[1] - 0.35} text="b₁" tone="chinh" />
        <Label x={b2[0] + 0.15} y={b2[1] + 0.15} text="b₂" tone="nhan" />
        <Label x={fb1[0] + 0.15} y={fb1[1] + 0.2} text="f(b₁)" tone="chinh" />
        <Label x={fb2[0] + 0.15} y={fb2[1] - 0.35} text="f(b₂)" tone="nhan" />
        <DraggablePoint x={b1[0]} y={b1[1]} label="Đầu vectơ b₁" tone="chinh" step={0.5} constrain={luoi} onChange={(x, y) => setB1([x, y])} />
        <DraggablePoint x={b2[0]} y={b2[1]} label="Đầu vectơ b₂" tone="nhan" step={0.5} constrain={luoi} onChange={(x, y) => setB2([x, y])} />
      </Plot>
    </Demo>
  );
}
