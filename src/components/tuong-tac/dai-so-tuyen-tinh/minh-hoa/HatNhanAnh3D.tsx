import { useState } from 'preact/hooks';
import { Demo, NumberInput, Select, Slider, Tex } from '../../core';
import { ps, toNumber, toTex, type PhanSo } from '../lib/phan-so';
import { coSoKhongGianNghiem, coSoTuHe } from '../lib/khong-gian';
import { chuyenVi, hang, type MaTran } from '../lib/ma-tran';
import { diem } from './chung/chu';
import Khung3D, { type Tone } from './chung/Khung3D';

type V3 = [number, number, number];

export interface HatNhanAnh3DProps {
  /** ma trận chính tắc 3×3 (số nguyên) của f: ℝ³ → ℝ³, f(x) = Ax */
  A?: V3[];
  tieuDe?: string;
}

const MAU: Record<string, { ten: string; A: V3[] }> = {
  'hang-2': { ten: 'Hạng 2: ép ℝ³ xuống một mặt phẳng', A: [[1, 0, 1], [0, 1, 1], [1, 1, 2]] },
  'hang-1': { ten: 'Hạng 1: ép ℝ³ xuống một đường thẳng', A: [[1, 2, 3], [2, 4, 6], [1, 2, 3]] },
  chieu: { ten: 'Chiếu lên mặt phẳng Oxy', A: [[1, 0, 0], [0, 1, 0], [0, 0, 0]] },
  'kha-nghich': { ten: 'Khả nghịch (đẳng cấu)', A: [[1, 1, 0], [0, 1, 1], [1, 0, 1]] },
};

const vTex = (v: PhanSo[]) => `\\begin{pmatrix} ${v.map(toTex).join(' \\\\ ')} \\end{pmatrix}`;
const nhanMT = (A: V3[], x: number[]): V3 => A.map((h) => h[0] * x[0]! + h[1] * x[1]! + h[2] * x[2]!) as V3;

/**
 * Hạt nhân và ảnh của f(x) = Ax trên ℝ³, hai khung cạnh nhau: miền xác định (tô Ker) và miền ảnh (tô Im).
 * Điểm thử x₀ + t·k (k ∈ Ker) trượt dọc một đường song song với Ker mà ảnh đứng yên.
 */
export default function HatNhanAnh3D({ A: A0 = MAU['hang-2']!.A, tieuDe }: HatNhanAnh3DProps) {
  const [A, setA] = useState<V3[]>(A0.map((h) => [...h] as V3));
  const [mau, setMau] = useState('');
  const [quay, setQuay] = useState(0.6);
  const [nghieng, setNghieng] = useState(0.35);
  const [t, setT] = useState(0);
  const xoay = (q: number, n: number) => {
    setQuay(q);
    setNghieng(n);
  };

  const P: MaTran = A.map((h) => h.map((x) => ps(x)));
  const r = hang(P);
  const ker = coSoKhongGianNghiem(P);
  const cot = chuyenVi(P);
  const imChiSo = coSoTuHe(cot).chiSo;
  const kerSo = ker.map((v) => v.map(toNumber));
  const imSo = imChiSo.map((j) => cot[j]!.map(toNumber));
  const dimKer = 3 - r;

  // điểm thử: vectơ đầu tiên (trong ba vectơ độc lập) có ảnh khác 0, để thấy ảnh đứng yên khi trượt dọc Ker
  const ungVien: V3[] = [[2, 1, 0], [1, 2, 1], [0, 1, 2]];
  const x0: V3 = ungVien.find((u) => nhanMT(A, u).some((y) => y !== 0)) ?? ungVien[0]!;
  const huong = kerSo[0] ?? [0, 0, 0];
  const xt = x0.map((a, i) => a + t * huong[i]!) as V3;
  const fx = nhanMT(A, xt);
  const R = Math.max(3, ...A.flat().map((x) => Math.abs(x) * 1.2), ...fx.map(Math.abs)) + 0.5;

  const sua = (i: number, j: number, x: number) => {
    setMau('');
    setA(A.map((h, a) => (a === i ? (h.map((y, b) => (b === j ? Math.round(x) : y)) as V3) : h)));
  };
  const loaiKer = dimKer === 0 ? 'chỉ gồm vectơ 0' : dimKer === 1 ? 'một đường thẳng qua gốc' : dimKer === 2 ? 'một mặt phẳng qua gốc' : 'cả ℝ³';
  const loaiIm = r === 0 ? 'chỉ gồm vectơ 0' : r === 1 ? 'một đường thẳng qua gốc' : r === 2 ? 'một mặt phẳng qua gốc' : 'cả ℝ³';
  const tinhChat = r === 3 ? 'f là đẳng cấu (vừa đơn cấu vừa toàn cấu).' : 'f không đơn cấu (Ker ≠ {0}) và không toàn cấu (Im ≠ ℝ³).';
  const ATex = `A = \\begin{pmatrix} ${A.map((h) => h.join(' & ')).join(' \\\\ ')} \\end{pmatrix}`;

  const khung = (mien: 'nguon' | 'dich') => {
    const nguon = mien === 'nguon';
    return (
      <Khung3D
        quay={quay}
        nghieng={nghieng}
        onXoay={xoay}
        R={R}
        kichThuoc={360}
        nhan={nguon ? `Miền xác định: Ker f là ${loaiKer}` : `Miền ảnh: Im f là ${loaiIm}`}
        matPhang={
          nguon
            ? dimKer === 2
              ? [{ coSo: kerSo, tone: 'phu' as Tone, doDuc: 0.3 }]
              : []
            : r === 2
              ? [{ coSo: imSo, tone: 'tot' as Tone, doDuc: 0.25 }]
              : []
        }
        duongThang={[
          ...(nguon && dimKer === 1 ? [{ huong: kerSo[0]!, tone: 'phu' as Tone, net: 4 }] : []),
          ...(!nguon && r === 1 ? [{ huong: imSo[0]!, tone: 'tot' as Tone, net: 4 }] : []),
          ...(nguon && dimKer > 0 ? [{ huong: huong, tone: 'nhat' as Tone, dut: true, net: 1.5 }] : []),
        ]}
        toCaKhoi={nguon ? (dimKer === 3 ? 'phu' : undefined) : r === 3 ? 'tot' : undefined}
        vecto={
          nguon
            ? [
                ...kerSo.map((v, i) => ({ to: v, tone: 'phu' as Tone, nhan: `k${i + 1}` })),
                { to: xt, tone: 'nhan' as Tone, nhan: 'x' },
              ]
            : [
                ...[0, 1, 2].map((j) => ({ to: cot[j]!.map(toNumber), tone: 'chinh' as Tone, nhan: `f(e${j + 1})`, net: 2 })),
                { to: fx, tone: 'nhan' as Tone, nhan: 'f(x)' },
              ]
        }
        diem={nguon && dimKer === 0 ? [{ p: [0, 0, 0], tone: 'phu', nhan: 'Ker = {0}' }] : []}
      />
    );
  };

  return (
    <Demo
      title={tieuDe ?? 'Hạt nhân và ảnh của f(x) = Ax trên ℝ³'}
      controls={
        <>
          <Select
            label="Ma trận mẫu"
            value={mau}
            options={[{ value: '', label: '(chọn để nạp)' }, ...Object.entries(MAU).map(([k, m]) => ({ value: k, label: m.ten }))]}
            onChange={(k) => {
              setMau(k);
              setT(0);
              if (k) setA(MAU[k]!.A.map((h) => [...h] as V3));
            }}
          />
          <Slider label="Điểm thử x = x₀ + t·k₁, trượt dọc Ker: t" value={t} min={-2} max={2} step={0.25} onChange={setT} />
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
          <Tex tex={ATex} display />
          <p data-dim-ker={dimKer}>
            Ker f = N(A) là <strong>{loaiKer}</strong>, dim Ker f = <strong>{dimKer}</strong>
            {ker.length > 0 && (
              <>
                , cơ sở:{' '}
                {ker.map((v, i) => (
                  <span key={i}>
                    <Tex tex={`k_{${i + 1}} = ${vTex(v)}`} />
                    {i < ker.length - 1 ? ', ' : ''}
                  </span>
                ))}
              </>
            )}
            .
          </p>
          <p data-dim-im={r}>
            Im f = span các cột của A là <strong>{loaiIm}</strong>, dim Im f = r(A) = <strong>{r}</strong> (cột trụ:{' '}
            {imChiSo.map((j) => `f(e${j + 1})`).join(', ') || 'không có'}).
          </p>
          <p>
            Định lý số chiều: dim Ker f + dim Im f = {dimKer} + {r} = 3 = dim ℝ³. {tinhChat}
          </p>
          <p data-anh-thu={fx.join(',')}>
            Điểm thử x = {diem(xt)} có ảnh f(x) = {diem(fx)}
            {dimKer > 0 ? ': kéo t, x chạy trên đường song song với Ker nhưng f(x) đứng yên.' : '.'}
          </p>
        </div>
      }
      note="Trái: miền xác định, Ker tô cam (các vectơ bị ép về 0). Phải: miền ảnh, Im tô xanh lá, các mũi tên f(e₁), f(e₂), f(e₃) là các cột của A. Kéo một khung để xoay cả hai."
    >
      <div class="dstt-hai-khung">
        {khung('nguon')}
        {khung('dich')}
      </div>
    </Demo>
  );
}
