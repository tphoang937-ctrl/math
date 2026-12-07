import { useMemo, useState } from 'preact/hooks';
import { Select, Slider, Demo, KhungCho, KetQuaCho } from '../core';
import { fmt } from '../../../lib/math/format';
import { useOHam, OHamSo } from './OHam';
import { NutBuoc } from './BangLap';
import { bangRomberg, soChuSoDung, tichPhanThamChieu } from './lib/tich-phan-so';

const PRESET = [
  { id: 'exp', ten: 'eˣ trên [0; 1]', f: 'exp(x)', a: 0, b: 1 },
  { id: 'pi', ten: '4/(1 + x²) trên [0; 1] (bằng π)', f: '4/(1+x^2)', a: 0, b: 1 },
  { id: 'gauss', ten: 'e^(−x²) trên [0; 1]', f: 'exp(-x^2)', a: 0, b: 1 },
  { id: 'sin', ten: 'sin x trên [0; π]', f: 'sin(x)', a: 0, b: Math.PI },
  { id: 'can', ten: '√x trên [0; 1] (không trơn tại 0)', f: 'sqrt(x)', a: 0, b: 1 },
];

const CHI_SO = '₀₁₂₃₄₅₆₇₈₉';
const r = (k: number, j: number) => `R${CHI_SO[k]}${CHI_SO[j]}`;

/** Vị trí (hàng k, cột j) của ô thứ c khi điền theo hàng: R₀₀, R₁₀, R₁₁, R₂₀, … */
function viTri(c: number): [number, number] {
  let k = 0;
  while (((k + 1) * (k + 2)) / 2 <= c) k++;
  return [k, c - (k * (k + 1)) / 2];
}

/**
 * Bảng Romberg điền từng ô: cột đầu là hình thang với 1, 2, 4, … đoạn; mỗi cột sau là ngoại suy Richardson
 * của cột trước. Màu ô đậm dần theo số chữ số đúng.
 */
export default function BangRomberg({ preset = 'exp', so_hang = 5, buoc = 1 }: { preset?: string; so_hang?: number; buoc?: number }) {
  const P0 = PRESET.find((p) => p.id === preset) ?? PRESET[0]!;
  const [id, setId] = useState(P0.id);
  const P = PRESET.find((p) => p.id === id)!;
  const { a, b } = P;
  const o = useOHam(P0.f, a, b, true);
  const f = o.f ?? (() => 0);
  const [m, setM] = useState(so_hang);
  const tong = (m * (m + 1)) / 2;
  const [c, setC] = useState(Math.min(tong, Math.max(1, buoc)) - 1);
  const cc = Math.min(c, tong - 1);

  const { R, I } = useMemo(() => ({ R: bangRomberg(f, a, b, m), I: tichPhanThamChieu(f, a, b) }), [f, a, b, m]);
  const [kc, jc] = viTri(cc);
  const v = R[kc]![jc]!;

  const congThuc =
    jc === 0
      ? kc === 0
        ? `${r(0, 0)} = (b − a)/2·[f(a) + f(b)] = ${fmt(v, 8)}`
        : `${r(kc, 0)} = ${r(kc - 1, 0)}/2 + h·(tổng f tại ${2 ** (kc - 1)} mốc mới), h = ${fmt((b - a) / 2 ** kc, 6)}: ${fmt(v, 8)}`
      : `${r(kc, jc)} = ${r(kc, jc - 1)} + (${r(kc, jc - 1)} − ${r(kc - 1, jc - 1)})/${4 ** jc - 1} = ${fmt(R[kc]![jc - 1]!, 8)} + (${fmt(R[kc]![jc - 1]!, 8)} − ${fmt(R[kc - 1]![jc - 1]!, 8)})/${4 ** jc - 1} = ${fmt(v, 8)}`;
  const kd = jc === kc ? kc : kc - 1;
  const uocLuong = kd >= 1 ? Math.abs(R[kd]![kd]! - R[kd - 1]![kd - 1]!) : NaN;

  return (
    <Demo
      title="Bảng Romberg"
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
          <Slider
            label="Số hàng"
            value={m}
            min={3}
            max={7}
            step={1}
            onChange={(v) => {
              setM(v);
              setC((v * (v + 1)) / 2 - 1);
            }}
            format={(v) => String(v)}
          />
          <NutBuoc k={cc} setK={setC} max={tong - 1} />
          <div class="tt-buttons">
            <button type="button" onClick={() => setC(tong - 1)}>
              Điền hết bảng
            </button>
          </div>
        </>
      }
      readout={
        <KetQuaCho dang_cho={o.dangCho} loi={o.loi} co_hinh_cu={o.f !== null}>
          <p>
            Ô vừa điền: <span data-ket-qua="cong-thuc">{congThuc}</span>.
          </p>
          <p>
            Giá trị tham chiếu {fmt(I, 12)}; ô này đúng <strong data-ket-qua="chu-so">{soChuSoDung(v, I)}</strong> chữ số. Số lần tính f tới hàng này: {2 ** kc + 1}.
            {Number.isFinite(uocLuong) && (
              <>
                {' '}
                Ước lượng sai số thực hành |{r(kd, kd)} − {r(kd - 1, kd - 1)}| = <strong data-ket-qua="uoc-luong">{fmt(uocLuong, 2)}</strong> (sai số thật{' '}
                {fmt(Math.abs(R[kd]![kd]! - I), 2)}).
              </>
            )}
          </p>
        </KetQuaCho>
      }
      note="Mỗi ô ghi giá trị và số chữ số đúng (c/s) so với giá trị tham chiếu; màu xanh đậm dần theo số chữ số đúng, ô viền đậm là ô vừa điền. Cột j khử số hạng h²ʲ của khai triển sai số; với √x khai triển đó không còn đúng nên các cột sau không khá hơn bao nhiêu."
    >
      <KhungCho dang_cho={o.dangCho}>
        <div style={{ overflowX: 'auto' }}>
          <table class="tt-table" style={{ fontVariantNumeric: 'tabular-nums', fontSize: '0.92em' }}>
            <caption style={{ textAlign: 'left', paddingBottom: '4px' }}>
              Hàng k: hình thang với n = 2ᵏ đoạn ở cột 0, ngoại suy Richardson ở các cột sau
            </caption>
            <thead>
              <tr>
                <th scope="col">k</th>
                <th scope="col">n</th>
                {Array.from({ length: m }, (_, j) => (
                  <th key={j} scope="col">
                    {j === 0 ? 'Hình thang' : j === 1 ? 'Cột 1 (Simpson)' : j === 2 ? 'Cột 2 (Boole)' : `Cột ${j}`}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {R.map((hang, k) => (
                <tr key={k}>
                  <th scope="row">{k}</th>
                  <td>{2 ** k}</td>
                  {Array.from({ length: m }, (_, j) => {
                    const so = (k * (k + 1)) / 2 + j;
                    if (j > k || so > cc) return <td key={j} />;
                    const cs = soChuSoDung(hang[j]!, I);
                    const moi = so === cc;
                    return (
                      <td
                        key={j}
                        data-o-romberg={`${k}-${j}`}
                        data-chu-so={cs}
                        style={{
                          background: `color-mix(in srgb, var(--tot) ${Math.round(4 + cs * 2.6)}%, transparent)`,
                          outline: moi ? '2px solid var(--chinh)' : undefined,
                          outlineOffset: '-2px',
                        }}
                      >
                        {fmt(hang[j]!, 6)} <small style={{ color: 'var(--chu-nhat)' }}>({cs} c/s)</small>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </KhungCho>
    </Demo>
  );
}
