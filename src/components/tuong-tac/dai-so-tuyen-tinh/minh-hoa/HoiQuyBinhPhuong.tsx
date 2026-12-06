import { useState } from 'preact/hooks';
import { Demo, DraggablePoint, Line, Plot, Polygon, Segment, Slider, Tex, Toggle, clamp } from '../../core';
import { hoiQuyDon, tongBinhPhuongSaiSo } from '../lib/euclid';
import { so } from './chung/chu';

type D = [number, number];

export interface HoiQuyBinhPhuongProps {
  /** các điểm dữ liệu (x; y), toạ độ trong [−1; 9] */
  diem?: D[];
}

const MIN = -1;
const MAX = 9;
const MAC_DINH: D[] = [
  [1, 1.6],
  [2, 2.2],
  [3, 3.9],
  [4, 3.4],
  [5, 5.6],
  [6, 5.1],
  [7, 7.3],
];
const lam = (x: number, k = 1000) => Math.round(x * k) / k + 0;
const texSo = (x: number) => String(lam(x)).replace('.', '{,}');
const bat = (x: number, y: number): D => [clamp(lam(x, 10), MIN, MAX), clamp(lam(y, 10), MIN, MAX)];

/**
 * Hồi quy tuyến tính đơn bằng bình phương tối thiểu: kéo các điểm, đường ŷ = a + bx và các phần dư cập nhật.
 * Chế độ tự chỉnh cho phép chọn a, b bằng tay để so tổng bình phương phần dư với đường tối ưu.
 */
export default function HoiQuyBinhPhuong({ diem: d0 = MAC_DINH }: HoiQuyBinhPhuongProps) {
  const [diem, setDiem] = useState<D[]>(d0.map((p) => [...p] as D));
  const [tuChinh, setTuChinh] = useState(false);
  const [binhPhuong, setBinhPhuong] = useState(false);
  const [ab, setAb] = useState<[number, number]>([0, 0]);

  const xs = diem.map((p) => p[0]);
  const ys = diem.map((p) => p[1]);
  const n = diem.length;
  const r = hoiQuyDon(xs, ys);
  const tong = (f: (p: D) => number) => diem.reduce((s, p) => s + f(p), 0);

  // đường đang hiển thị phần dư: đường tự chỉnh hoặc đường tối ưu
  const [aV, bV] = tuChinh ? ab : r ? [r.a, r.b] : [0, 0];
  const coDuong = tuChinh || r !== null;
  const sseTu = tongBinhPhuongSaiSo(xs, ys, ab[0], ab[1]);

  const batTuChinh = (b: boolean) => {
    setTuChinh(b);
    if (b) setAb([lam(ys.reduce((s, y) => s + y, 0) / n, 10), 0]);
  };

  return (
    <Demo
      title="Đường thẳng bình phương tối thiểu và phần dư"
      controls={
        <>
          <button
            type="button"
            onClick={() => setDiem([...diem, bat(((n * 37) % 80) / 10, ((n * 53) % 80) / 10)])}
          >
            Thêm điểm
          </button>
          <button type="button" disabled={n <= 2} onClick={() => setDiem(diem.slice(0, -1))}>
            Bớt điểm
          </button>
          <button type="button" onClick={() => setDiem(d0.map((p) => [...p] as D))}>
            Đặt lại dữ liệu
          </button>
          <Toggle label="Vẽ hình vuông có cạnh là phần dư" checked={binhPhuong} onChange={setBinhPhuong} />
          <Toggle label="Tự chỉnh đường thẳng" checked={tuChinh} onChange={batTuChinh} />
          {tuChinh && (
            <>
              <Slider label="Hệ số chặn a" value={ab[0]} min={-10} max={15} step={0.1} format={(v) => so(lam(v))} onChange={(a) => setAb([lam(a), ab[1]])} />
              <Slider label="Hệ số góc b" value={ab[1]} min={-5} max={5} step={0.05} format={(v) => so(lam(v))} onChange={(b) => setAb([ab[0], lam(b)])} />
              {r && (
                <button type="button" onClick={() => setAb([lam(r.a), lam(r.b)])}>
                  Đặt về đường tối ưu
                </button>
              )}
            </>
          )}
        </>
      }
      readout={
        r ? (
          <div>
            <p data-a={String(lam(r.a))} data-b={String(lam(r.b))}>
              Đường bình phương tối thiểu: <Tex tex={`\\hat y = ${texSo(r.a)} ${r.b < 0 ? '-' : '+'} ${texSo(Math.abs(r.b))}\\,x`} />.
            </p>
            <p>
              Phương trình chuẩn{' '}
              <Tex
                tex={`\\begin{pmatrix} n & \\sum x_i \\\\ \\sum x_i & \\sum x_i^2 \\end{pmatrix}\\begin{pmatrix} a \\\\ b\\end{pmatrix} = \\begin{pmatrix} \\sum y_i \\\\ \\sum x_iy_i\\end{pmatrix}:\\ \\begin{pmatrix} ${n} & ${texSo(tong((p) => p[0]))} \\\\ ${texSo(tong((p) => p[0]))} & ${texSo(tong((p) => p[0] ** 2))} \\end{pmatrix}\\begin{pmatrix} a \\\\ b\\end{pmatrix} = \\begin{pmatrix} ${texSo(tong((p) => p[1]))} \\\\ ${texSo(tong((p) => p[0] * p[1]))}\\end{pmatrix}`}
              />
            </p>
            <p data-sse={String(lam(r.sse))}>
              Tổng bình phương phần dư SSE = Σ eᵢ² = <strong>{so(lam(r.sse))}</strong>; R² = 1 − SSE/SST = {so(lam(r.r2))}.
            </p>
            <p
              data-tong-du={String(lam(tong((p) => p[1] - r.a - r.b * p[0]), 1e6))}
              data-tong-x-du={String(lam(tong((p) => p[0] * (p[1] - r.a - r.b * p[0])), 1e6))}
            >
              Với đường tối ưu: Σ eᵢ = 0 và Σ xᵢeᵢ = 0. Vectơ phần dư e = (e₁, …, eₙ) vuông góc với cột (1, …, 1) và cột (x₁, …, xₙ): ŷ là hình chiếu của y lên không gian cột.
            </p>
            {tuChinh && (
              <p data-sse-tu-chinh={String(lam(sseTu))} class={sseTu - r.sse < 1e-6 ? 'tt-ok' : undefined}>
                Đường của bạn: y = {so(ab[0])} {ab[1] < 0 ? '−' : '+'} {so(Math.abs(ab[1]))}x, SSE = {so(lam(sseTu))}
                {sseTu - r.sse < 1e-6 ? ' — trùng đường tối ưu.' : ` (lớn hơn mức nhỏ nhất ${so(lam(r.sse))} một lượng ${so(lam(sseTu - r.sse))}).`}
              </p>
            )}
          </div>
        ) : (
          <div>
            <p class="tt-bad">
              Mọi điểm có cùng hoành độ: cột x cùng phương với cột 1, ma trận AᵀA suy biến, đường hồi quy y = a + bx không xác định (duy nhất).
            </p>
            {tuChinh && <p data-sse-tu-chinh={String(lam(sseTu))}>Đường của bạn: SSE = {so(lam(sseTu))}.</p>}
          </div>
        )
      }
      note="Kéo các điểm (hoặc chọn rồi dùng phím mũi tên). Đoạn đỏ là phần dư eᵢ = yᵢ − ŷᵢ; bật hình vuông để thấy chính đại lượng được cực tiểu hoá: tổng diện tích các hình vuông."
    >
      <Plot x={[MIN, MAX]} y={[MIN, MAX]} width={520} height={520} label="Các điểm dữ liệu, đường hồi quy và phần dư">
        {coDuong && (
          <>
            {tuChinh && r && <Line x0={0} y0={r.a} m={r.b} tone="nhat" dashed />}
            <Line x0={0} y0={aV} m={bV} tone={tuChinh ? 'phu' : 'tot'} />
            {diem.map(([x, y], i) => {
              const yh = aV + bV * x;
              const e = y - yh;
              return (
                <g key={`e${i}`}>
                  {binhPhuong && (
                    <Polygon
                      points={[
                        [x, yh],
                        [x, y],
                        [x + Math.abs(e), y],
                        [x + Math.abs(e), yh],
                      ]}
                      tone="xau"
                      opacity={0.15}
                    />
                  )}
                  <Segment from={[x, yh]} to={[x, y]} tone="xau" width={2} />
                </g>
              );
            })}
          </>
        )}
        {diem.map(([x, y], i) => (
          <DraggablePoint
            key={i}
            x={x}
            y={y}
            label={`Điểm dữ liệu ${i + 1}`}
            tone="chinh"
            r={6}
            step={0.5}
            constrain={bat}
            onChange={(a, b) => setDiem(diem.map((p, j) => (j === i ? [a, b] : p)))}
          />
        ))}
      </Plot>
    </Demo>
  );
}
