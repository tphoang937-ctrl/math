import { useState } from 'preact/hooks';
import { Demo, NumberInput, Select, Tex } from '../../core';
import { ps, toNumber, toTex, toText, type PhanSo } from '../lib/phan-so';
import { toTexMaTran, type MaTran } from '../lib/ma-tran';
import { daThucTex } from '../lib/bieu-thuc-m';
import { phanTichCheoHoa } from '../lib/tri-rieng';
import { chuan, nhanSo } from '../lib/vecto-so';
import Khung3D, { type Tone } from './chung/Khung3D';

type V3 = [number, number, number];

export interface CheoHoa3DProps {
  /** ma trận 3×3 số nguyên */
  A?: V3[];
  tieuDe?: string;
}

const MAU: Record<string, { ten: string; A: V3[] }> = {
  'phan-biet': { ten: 'Ba trị riêng phân biệt', A: [[2, 0, 0], [0, 3, 4], [0, 4, -3]] },
  'boi-hai-cheo-duoc': { ten: 'Trị riêng bội 2, không gian riêng 2 chiều', A: [[4, 0, 1], [2, 3, 2], [1, 0, 4]] },
  'khong-cheo-duoc': { ten: 'Trị riêng bội 2, không gian riêng 1 chiều', A: [[2, 1, 0], [0, 2, 0], [0, 0, 3]] },
  'doi-xung': { ten: 'Ma trận đối xứng', A: [[2, 1, 1], [1, 2, 1], [1, 1, 2]] },
  quay: { ten: 'Quay quanh trục Oz một góc 90°', A: [[0, -1, 0], [1, 0, 0], [0, 0, 1]] },
};

const TONE: Tone[] = ['chinh', 'nhan', 'tot'];
const vTex = (v: PhanSo[]) => `\\begin{pmatrix} ${v.map(toTex).join(' \\\\ ')} \\end{pmatrix}`;
const ascii = (x: PhanSo) => toText(x).replace('−', '-');

/**
 * Chéo hoá ma trận 3×3 chính xác: đa thức đặc trưng, trị riêng (bội đại số), không gian riêng (bội hình học),
 * kết luận và P, D. Khung 3D vẽ các không gian riêng; mỗi vectơ riêng p bị A giãn thành λp.
 */
export default function CheoHoa3D({ A: A0 = MAU['boi-hai-cheo-duoc']!.A, tieuDe }: CheoHoa3DProps) {
  const [A, setA] = useState<V3[]>(A0.map((h) => [...h] as V3));
  const [mau, setMau] = useState('');
  const [quay, setQuay] = useState(0.6);
  const [nghieng, setNghieng] = useState(0.35);

  const M: MaTran = A.map((h) => h.map((x) => ps(x)));
  const kq = phanTichCheoHoa(M);
  const trangThai = kq.cheoHoaDuoc ? 'co' : kq.duNghiemHuuTi ? 'khong' : 'thieu-nghiem';
  const dsVecto = kq.triRieng.flatMap((t, i) =>
    t.coSo.map((v) => {
      const so = v.map(toNumber);
      const p = nhanSo(1.5 / chuan(so), so);
      return { p, lp: nhanSo(toNumber(t.gia_tri), p), tone: TONE[i % 3]!, l: t.gia_tri };
    }),
  );
  const R = Math.max(3, ...dsVecto.map((d) => chuan(d.lp))) + 0.5;

  const sua = (i: number, j: number, x: number) => {
    setMau('');
    setA(A.map((h, a) => (a === i ? (h.map((y, b) => (b === j ? Math.round(x) : y)) as V3) : h)));
  };

  const ketLuan =
    trangThai === 'co'
      ? 'Mỗi trị riêng có bội hình học bằng bội đại số và tổng các bội bằng 3: A chéo hoá được.'
      : trangThai === 'khong'
        ? `A không chéo hoá được: ${kq.triRieng
            .filter((t) => t.coSo.length < t.boiDaiSo)
            .map((t) => `λ = ${toText(t.gia_tri)} có bội hình học ${t.coSo.length} < bội đại số ${t.boiDaiSo}`)
            .join('; ')}, nên không có đủ 3 vectơ riêng độc lập.`
        : 'Đa thức đặc trưng có nghiệm không hữu tỉ (vô tỉ hoặc phức), công cụ này chỉ tìm nghiệm hữu tỉ. Nếu có nghiệm phức, A không chéo hoá được trên ℝ.';

  return (
    <Demo
      title={tieuDe ?? 'Chéo hoá ma trận 3×3: trị riêng, không gian riêng, P và D'}
      controls={
        <>
          <Select
            label="Ma trận mẫu"
            value={mau}
            options={[{ value: '', label: '(chọn để nạp)' }, ...Object.entries(MAU).map(([k, m]) => ({ value: k, label: m.ten }))]}
            onChange={(k) => {
              setMau(k);
              if (k) setA(MAU[k]!.A.map((h) => [...h] as V3));
            }}
          />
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
          <Tex display tex={`A = ${toTexMaTran(M)},\\qquad \\det(A - \\lambda I) = ${daThucTex(kq.daThuc, '\\lambda')}`} />
          <ul data-tri-rieng={kq.triRieng.map((t) => `${ascii(t.gia_tri)}:${t.boiDaiSo}:${t.coSo.length}`).join(';')}>
            {kq.triRieng.map((t, i) => (
              <li key={i}>
                <Tex tex={`\\lambda = ${toTex(t.gia_tri)}`} />: bội đại số {t.boiDaiSo}, không gian riêng{' '}
                <Tex tex={`E(${toTex(t.gia_tri)}) = N(A - ${toTex(t.gia_tri)}I)`} /> có số chiều (bội hình học) {t.coSo.length}, cơ sở{' '}
                {t.coSo.map((v, j) => (
                  <span key={j}>
                    <Tex tex={vTex(v)} />
                    {j < t.coSo.length - 1 ? ', ' : ''}
                  </span>
                ))}
                .
              </li>
            ))}
          </ul>
          <p data-cheo-hoa={trangThai}>{ketLuan}</p>
          {kq.P && kq.D && <Tex display tex={`P = ${toTexMaTran(kq.P)},\\quad D = P^{-1}AP = ${toTexMaTran(kq.D)}`} />}
        </div>
      }
      note="Mỗi màu là một không gian riêng (đường thẳng hoặc mặt phẳng qua gốc). Mũi tên mảnh là vectơ riêng p, mũi tên đậm là Ap = λp: A chỉ co giãn (hoặc lật) dọc các phương riêng. Kéo khung để xoay."
    >
      <Khung3D
        quay={quay}
        nghieng={nghieng}
        onXoay={(q, n) => {
          setQuay(q);
          setNghieng(n);
        }}
        R={R}
        nhan="Các không gian riêng của A"
        matPhang={kq.triRieng.flatMap((t, i) => (t.coSo.length === 2 ? [{ coSo: t.coSo.map((v) => v.map(toNumber)), tone: TONE[i % 3]!, doDuc: 0.22 }] : []))}
        duongThang={kq.triRieng.flatMap((t, i) => (t.coSo.length === 1 ? [{ huong: t.coSo[0]!.map(toNumber), tone: TONE[i % 3]!, net: 2, dut: true }] : []))}
        toCaKhoi={kq.triRieng.some((t) => t.coSo.length === 3) ? TONE[0] : undefined}
        vecto={dsVecto.flatMap((d) => [
          { to: d.lp, tone: d.tone, net: 3.5, nhan: `${toText(d.l)}p` },
          { to: d.p, tone: d.tone, net: 1.5 },
        ])}
      />
    </Demo>
  );
}
