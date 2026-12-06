import { useMemo, useState } from 'preact/hooks';
import { Demo, NumberInput, Select, Slider, Tex } from '../core';
import { giaiTruyHoi, tinhDay, type LoaiNghiem } from './lib/truy-hoi';

export interface DayTruyHoiProps {
  /** hệ số của a_{n-1} */
  c1?: number;
  /** hệ số của a_{n-2} (0: hệ thức bậc một) */
  c2?: number;
  a0?: number;
  a1?: number;
  /** số số hạng hiện trong bảng (2 … 20) */
  so_hang?: number;
}

type Mau = 'tu-chon' | 'fibonacci' | 'hai-nghiem' | 'kep' | 'phuc' | 'bac-1';
const MAU: Record<Exclude<Mau, 'tu-chon'>, [number, number, number, number]> = {
  fibonacci: [1, 1, 0, 1],
  'hai-nghiem': [5, -6, 1, 4],
  kep: [6, -9, 1, 6],
  phuc: [0, -1, 1, 2],
  'bac-1': [2, 0, 3, 6],
};
const TEN_LOAI: Record<LoaiNghiem, string> = {
  'bac-1': 'hệ thức bậc một: a_n = a_0 · c₁ⁿ',
  'phan-biet': 'hai nghiệm thực phân biệt: a_n = α₁r₁ⁿ + α₂r₂ⁿ',
  kep: 'nghiệm kép: a_n = (α + βn)rⁿ',
  phuc: 'hai nghiệm phức liên hợp: dạng ρⁿ(A cos nθ + B sin nθ)',
};

const nguyen = (v: number, lo = -20, hi = 20) => Math.min(hi, Math.max(lo, Math.round(v) || 0));
const hienSo = (v: number) => {
  if (Math.abs(v - Math.round(v)) < 1e-6 * Math.max(1, Math.abs(v))) return String(Math.round(v)).replace('-', '−');
  return v.toFixed(4).replace('.', ',').replace('-', '−');
};

/** Nhập hệ số và điều kiện đầu, so dãy tính lặp với công thức nghiệm từ phương trình đặc trưng. */
export default function DayTruyHoi({ c1 = 1, c2 = 1, a0 = 0, a1 = 1, so_hang = 10 }: DayTruyHoiProps) {
  const [c, setC] = useState<[number, number, number, number]>([nguyen(c1), nguyen(c2), nguyen(a0, -99, 99), nguyen(a1, -99, 99)]);
  const [soHang, setSoHang] = useState(nguyen(so_hang, 2, 20));
  const [mau, setMau] = useState<Mau>('tu-chon');

  const [h1, h2, d0, d1] = c;
  const heSo = h2 === 0 ? [h1] : [h1, h2];
  const dau = h2 === 0 ? [d0] : [d0, d1];
  const g = useMemo(() => giaiTruyHoi(heSo, dau), [h1, h2, d0, d1]);
  const day = useMemo(() => tinhDay(heSo, dau, soHang - 1), [h1, h2, d0, d1, soHang]);

  const dat = (i: number, v: number) => {
    const moi = [...c] as typeof c;
    moi[i] = i < 2 ? nguyen(v) : nguyen(v, -99, 99);
    setC(moi);
    setMau('tu-chon');
  };
  const hethuc = h2 === 0 ? `a_n = ${h1}a_{n-1}` : `a_n = ${h1}a_{n-1} ${h2 < 0 ? '-' : '+'} ${Math.abs(h2)}a_{n-2}`;

  const controls = (
    <>
      <Select
        label="Mẫu"
        value={mau}
        options={[
          { value: 'tu-chon', label: 'tự nhập' },
          { value: 'fibonacci', label: 'Fibonacci (nghiệm vô tỉ)' },
          { value: 'hai-nghiem', label: 'hai nghiệm nguyên' },
          { value: 'kep', label: 'nghiệm kép' },
          { value: 'phuc', label: 'nghiệm phức' },
          { value: 'bac-1', label: 'bậc một' },
        ]}
        onChange={(v) => {
          setMau(v);
          if (v !== 'tu-chon') setC([...MAU[v]]);
        }}
      />
      <div class="ctrr-hang">
        <NumberInput label="c₁" value={h1} step={1} onChange={(v) => dat(0, v)} />
        <NumberInput label="c₂" value={h2} step={1} onChange={(v) => dat(1, v)} />
        <NumberInput label="a₀" value={d0} step={1} onChange={(v) => dat(2, v)} />
        <NumberInput label="a₁" value={d1} step={1} onChange={(v) => dat(3, v)} />
      </div>
      <Slider label="số số hạng" value={soHang} min={2} max={20} step={1} onChange={(v) => setSoHang(nguyen(v, 2, 20))} format={(v) => String(v)} />
    </>
  );

  const readout = (
    <div class="ctrr-truy-hoi">
      <p>
        Hệ thức <Tex tex={hethuc} />
        {h2 === 0 ? (
          <>
            {' '}
            (bậc một, chỉ cần <Tex tex="a_0" />)
          </>
        ) : null}
        .
      </p>
      <p>
        Phương trình đặc trưng{' '}
        <span data-testid="pt-dac-trung" data-tex={g.ptDacTrung}>
          <Tex tex={g.ptDacTrung} />
        </span>
        , nghiệm{' '}
        {g.nghiemTex.map((r, i) => (
          <span key={i}>
            {i > 0 && ', '}
            <Tex tex={g.nghiemTex.length > 1 ? `r_${i + 1} = ${r}` : `r = ${r}`} />
          </span>
        ))}
        .
      </p>
      <p data-testid="loai-nghiem" class="ctrr-ghi">
        {TEN_LOAI[g.loai]}
      </p>
      <div data-testid="cong-thuc-nghiem" data-tex={g.tex} class="ctrr-cong-thuc">
        <Tex tex={g.tex} display />
      </div>
    </div>
  );

  return (
    <Demo
      title="Dãy truy hồi: tính lặp và công thức nghiệm"
      controls={controls}
      readout={readout}
      note="Cột giữa tính từng số hạng bằng hệ thức; cột phải thay n vào công thức nghiệm. Hai cột trùng nhau với mọi n, đó là điều phương pháp phương trình đặc trưng bảo đảm."
    >
      <div class="ctrr-scroll">
        <table class="ctrr-bang">
          <thead>
            <tr>
              <th>n</th>
              <th>tính lặp</th>
              <th>công thức</th>
              <th>khớp</th>
            </tr>
          </thead>
          <tbody>
            {day.map((v, n) => {
              const w = g.congThuc(n);
              const ok = Math.abs(w - v) <= 1e-6 * Math.max(1, Math.abs(v));
              return (
                <tr key={n} data-testid="hang-day">
                  <td class="bien">{n}</td>
                  <td>{hienSo(v)}</td>
                  <td>{hienSo(w)}</td>
                  <td data-testid="khop" data-khop={String(ok)} class={ok ? 'dung' : 'sai'}>
                    {ok ? '✓' : '✗'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Demo>
  );
}
