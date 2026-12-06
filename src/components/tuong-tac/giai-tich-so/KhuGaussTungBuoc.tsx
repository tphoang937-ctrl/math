import { useMemo, useState } from 'preact/hooks';
import { Select, Demo } from '../core';
import { fmt } from '../../../lib/math/format';
import { khuGauss, type ChonTru, type Mat } from './lib/he-tuyen-tinh';
import { NutBuoc } from './BangLap';

const PRESET: { id: string; ten: string; A: Mat; b: number[] }[] = [
  {
    id: 'vi-du',
    ten: '2x₁ + x₂ − x₃ = 8, −3x₁ − x₂ + 2x₃ = −11, −2x₁ + x₂ + 2x₃ = −3',
    A: [
      [2, 1, -1],
      [-3, -1, 2],
      [-2, 1, 2],
    ],
    b: [8, -11, -3],
  },
  {
    id: 'thap-phan',
    ten: 'Hệ số thập phân 3 ẩn (dạng đề thi)',
    A: [
      [2.75, 1.78, 1.11],
      [3.28, 0.71, 1.15],
      [1.15, 2.7, 3.58],
    ],
    b: [13.62, 17.98, 39.72],
  },
  {
    id: 'bon-an',
    ten: 'Hệ 4 ẩn (2, 6, 2, 8 | 16 …)',
    A: [
      [2, 6, 2, 8],
      [1, 4, 2, 2],
      [1, 1, 2, 4],
      [1, 1, 1, 1],
    ],
    b: [16, 5, 9, 2],
  },
];

const TRU: { value: ChonTru; label: string }[] = [
  { value: 'khong', label: 'Không chọn trụ' },
  { value: 'cot', label: 'Trụ theo cột (một phần)' },
  { value: 'toan-phan', label: 'Trụ toàn phần (phần tử trụ tối đại)' },
  { value: 'ty-le', label: 'Trụ theo cột có tỷ lệ' },
];

const CHI_SO = '₀₁₂₃₄₅₆₇₈₉';
const an = (j: number) => 'x' + String(j + 1).replace(/\d/g, (d) => CHI_SO[Number(d)]!);

/**
 * Khử Gauss từng bước trên ma trận bổ sung [A | b]: ô trụ được tô, kèm mô tả phép đổi hàng/cột và
 * các hệ số nhân. Bước cuối: thế ngược ra nghiệm.
 */
export default function KhuGaussTungBuoc({ preset = 'vi-du', tru = 'cot', buoc = 0 }: { preset?: string; tru?: ChonTru; buoc?: number }) {
  const [id, setId] = useState(preset);
  const [cach, setCach] = useState<ChonTru>(tru);
  const [k, setK] = useState(buoc);
  const P = PRESET.find((p) => p.id === id) ?? PRESET[0]!;
  const n = P.A.length;
  const kq = useMemo(() => khuGauss(P.A, P.b, { tru: cach }), [P, cach]);
  const dungLai = kq.x === null ? kq.buoc.length : n; // gặp trụ 0 thì dừng sớm
  const kk = Math.min(k, dungLai);
  const banDau = P.A.map((h, i) => [...h, P.b[i]!]);
  const daLam = Math.min(kk, kq.buoc.length);
  const maTran = daLam === 0 ? banDau : kq.buoc[daLam - 1]!.maTran;
  const thuTu = daLam === 0 ? Array.from({ length: n }, (_, j) => j) : kq.buoc[daLam - 1]!.thuTuAn;
  const b = kk < kq.buoc.length ? kq.buoc[kk] : undefined;
  const xong = kk >= n || (kq.x === null && kk >= kq.buoc.length);
  const truHang = b ? b.hangTru : kk === n - 1 ? n - 1 : -1;
  const truCot = b ? b.cotTru : kk === n - 1 ? n - 1 : -1;

  let moTa = '';
  if (xong && kq.x) moTa = 'Ma trận đã có dạng tam giác trên. Thế ngược từ hàng cuối lên được nghiệm.';
  else if (xong) moTa = 'Gặp trụ bằng 0: không chọn trụ thì thuật toán dừng (hoặc ma trận suy biến). Thử cách chọn trụ khác.';
  else if (b) {
    const doi: string[] = [];
    if (b.hangTru !== kk) doi.push(`đổi hàng ${kk + 1} ↔ ${b.hangTru + 1}`);
    if (b.cotTru !== kk) doi.push(`đổi cột ${an(thuTu[kk]!)} ↔ ${an(thuTu[b.cotTru]!)}`);
    const nhan = b.heSo.map((m, i) => `m${String(kk + i + 2).replace(/\d/g, (d) => CHI_SO[Number(d)]!)} = ${fmt(m, 5)}`).join('; ');
    moTa = `Bước ${kk + 1}: trụ ${fmt(b.tru, 5)}${doi.length ? ', ' + doi.join(', ') : ''}. Lấy hàng i trừ mᵢ lần hàng trụ: ${nhan}.`;
  } else if (kk === n - 1) moTa = `Hàng cuối chỉ còn một ẩn. Bấm "Bước tiếp" để thế ngược.`;

  const hienSo = (v: number) => fmt(Math.abs(v) < 1e-12 ? 0 : v, 5);

  return (
    <Demo
      title="Khử Gauss từng bước"
      controls={
        <>
          <Select
            label="Hệ"
            value={P.id}
            options={PRESET.map((p) => ({ value: p.id, label: p.ten }))}
            onChange={(v) => {
              setId(v);
              setK(0);
            }}
          />
          <Select
            label="Chọn trụ"
            value={cach}
            options={TRU}
            onChange={(v) => {
              setCach(v as ChonTru);
              setK(0);
            }}
          />
          <NutBuoc k={kk} setK={setK} max={dungLai} />
        </>
      }
      readout={
        <>
          <p>{moTa}</p>
          {xong && kq.x && (
            <p>
              Nghiệm:{' '}
              <strong data-ket-qua="nghiem">
                ({kq.x.map((v) => hienSo(v)).join('; ')})
              </strong>
            </p>
          )}
        </>
      }
      note="Ô viền đậm là phần tử trụ của bước sắp làm. Trụ toàn phần có thể đổi cột, khi đó thứ tự ẩn ở tiêu đề cột đổi theo; nhớ trả ẩn về đúng chỗ khi đọc nghiệm."
    >
      <div style={{ overflowX: 'auto', padding: 'var(--k-3)' }}>
        <table class="tt-table" style={{ fontVariantNumeric: 'tabular-nums', margin: '0 auto' }}>
          <thead>
            <tr>
              {thuTu.map((j) => (
                <th key={j} scope="col" style={{ textAlign: 'right' }}>
                  {an(j)}
                </th>
              ))}
              <th scope="col" style={{ textAlign: 'right', borderLeft: '1px solid var(--vien-dieu-khien)', paddingLeft: 'var(--k-3)' }}>
                b
              </th>
            </tr>
          </thead>
          <tbody>
            {maTran.map((h, i) => (
              <tr key={i} data-hang={i} style={{ opacity: !xong && i < kk ? 0.65 : 1 }}>
                {h.map((v, j) => {
                  const laTru = !xong && i === truHang && j === truCot;
                  return (
                    <td
                      key={j}
                      data-tru={laTru ? '' : undefined}
                      style={{
                        textAlign: 'right',
                        padding: '4px 10px',
                        ...(j === n ? { borderLeft: '1px solid var(--vien-dieu-khien)' } : {}),
                        ...(laTru ? { outline: '2px solid var(--chinh)', background: 'var(--nen-2)', fontWeight: 700 } : {}),
                      }}
                    >
                      {hienSo(v)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Demo>
  );
}
