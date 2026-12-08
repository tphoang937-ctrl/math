import { useRef, useState } from 'preact/hooks';
import { useIdTT } from '../core/useIdTT';
import { BanPhimKyHieu, KY_HIEU, Demo, KhungCho, Slider, Tex, useHopLeGanNhat } from '../core';
import { buocGanCan2, dauBinhPhuongTru2, docHuuTi, phanSoTrongKhoang, vietHuuTi, vietThapPhan, xapXiCan2, type HuuTi } from './lib/so-thuc';
import './co-so-toan.css';

export interface SoThucHuuTiProps {
  che_do?: 'lo-hong' | 'tru-mat';
  /** lo-hong: số hữu tỉ dương ban đầu, dạng "3/2" hoặc "1,5" */
  r?: string;
  /** tru-mat: khoảng (a, b) ban đầu */
  a?: number;
  b?: number;
}

/**
 * che_do "lo-hong": tập S = {x ∈ Q : x > 0, x² < 2} bị chặn trên trong Q nhưng không có cận trên đúng hữu tỉ:
 * bảng xấp xỉ thập phân của √2 và phép lặp r ↦ (2r + 2)/(r + 2) luôn cho chặn trên hữu tỉ nhỏ hơn.
 * che_do "tru-mat": dựng phân số m/n trong khoảng (a, b) theo chứng minh "Q trù mật trong R".
 */
export default function SoThucHuuTi({ che_do = 'lo-hong', r = '3/2', a = 0.3, b = 0.35 }: SoThucHuuTiProps) {
  return che_do === 'tru-mat' ? <TruMat a0={a} b0={b} /> : <LoHong r0={r} />;
}

const thapPhan = (v: number, d: number) => v.toFixed(d).replace('.', ',');
const CHU_SO_BINH_PHUONG = 8;

function LoHong({ r0 }: { r0: string }) {
  const id = useIdTT('nhap');
  const oNhap = useRef<HTMLInputElement>(null);
  const [k, setK] = useState(3);
  const [chu, setChu] = useState(r0);
  const [day, setDay] = useState<HuuTi[]>([]);

  const rMoi = docHuuTi(chu);
  let loi = '';
  if (!rMoi) loi = 'Không đọc được số hữu tỉ: viết dạng 3/2, 1,5 hoặc 2.';
  else if (rMoi.p <= 0n) loi = 'Minh hoạ chỉ xét r > 0.';
  // gõ dở r: giữ dãy của số hợp lệ gần nhất (không mất, trang không nhảy)
  const { giaTri: r, dangCho } = useHopLeGanNhat(rMoi && !loi ? rMoi : null);
  const dayDu = r ? [r, ...day] : [];
  const cuoi = dayDu[dayDu.length - 1];

  const hang = Array.from({ length: k + 1 }, (_, i) => ({ i, ...xapXiCan2(i) }));
  const binhPhuong = (x: HuuTi) => vietThapPhan({ p: x.p * x.p, q: x.q * x.q }, CHU_SO_BINH_PHUONG);
  const loai = (x: HuuTi) => (dauBinhPhuongTru2(x) > 0 ? 'chặn trên của S' : 'phần tử của S');

  return (
    <Demo
      title="Lỗ hổng của Q tại √2"
      controls={
        <>
          <Slider label="Số chữ số thập phân k" value={k} min={0} max={12} step={1} onChange={(v) => setK(Math.round(v))} format={(v) => String(Math.round(v))} />
          <div class="cst-hang">
            <div class="cst-nhap">
              <label for={id}>Số hữu tỉ dương r</label>
              <input
                ref={oNhap}
                id={id}
                type="text"
                spellcheck={false}
                autocomplete="off"
                value={chu}
                onInput={(e) => {
                  setChu((e.target as HTMLInputElement).value);
                  setDay([]);
                }}
              />
            </div>
            <button type="button" class="cst-nut" disabled={dangCho || !cuoi || day.length >= 8} onClick={() => cuoi && setDay([...day, buocGanCan2(cuoi)])}>
              Bước tiếp
            </button>
            <button type="button" class="cst-nut" onClick={() => setDay([])}>
              Làm lại
            </button>
          </div>
          <BanPhimKyHieu ky_hieu={[KY_HIEU.phanSo]} o_nhap={oNhap} />
        </>
      }
      readout={
        <KhungCho dang_cho={dangCho} loi={loi}>
            <ol class="cst-day-buoc">
              {dayDu.map((x, i) => (
                <li key={i}>
                  <Tex tex={i === 0 ? 'r' : `r_{${i}}`} /> = {vietHuuTi(x)} ≈ {vietThapPhan(x, 10)}; bình phương ≈ {binhPhuong(x)}:{' '}
                  <strong class={dauBinhPhuongTru2(x) > 0 ? '' : 'cst-tot'}>{loai(x)}</strong>
                </li>
              ))}
            </ol>
            <p>
              {cuoi && dauBinhPhuongTru2(cuoi) > 0
                ? `${vietHuuTi(cuoi)} là một chặn trên hữu tỉ của S, nhưng bước tiếp luôn cho một chặn trên hữu tỉ nhỏ hơn: không có chặn trên hữu tỉ nhỏ nhất.`
                : `${cuoi ? vietHuuTi(cuoi) : ''} là phần tử của S, và bước tiếp luôn cho một phần tử lớn hơn vẫn trong S: S không có phần tử lớn nhất.`}
            </p>
        </KhungCho>
      }
      note="S = {x ∈ Q : x > 0, x² < 2}. Bảng: a_k là xấp xỉ thiếu của √2 với k chữ số (thuộc S), b_k = a_k + 10^(−k) là xấp xỉ thừa (chặn trên hữu tỉ). Nhập r rồi bấm Bước tiếp để áp dụng r ↦ (2r + 2)/(r + 2): dãy dồn về √2 nhưng không bao giờ chạm, vì √2 không có trong Q."
    >
      <div class="cst-cuon cst-bang-cao">
        <table class="cst-bang">
          <thead>
            <tr>
              <th>k</th>
              <th>
                <Tex tex="a_k" />
              </th>
              <th>
                <Tex tex="a_k^2" />
              </th>
              <th>
                <Tex tex="b_k" />
              </th>
              <th>
                <Tex tex="b_k^2" />
              </th>
            </tr>
          </thead>
          <tbody>
            {hang.map((h) => (
              <tr key={h.i}>
                <td>{h.i}</td>
                <td class="cst-kq">{h.duoi}</td>
                <td>{binhPhuong(h.a)}</td>
                <td>{h.tren}</td>
                <td>{binhPhuong(h.b)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Demo>
  );
}

const W = 560;
const X0 = 24;
const X1 = W - 24;

function TruMat({ a0, b0 }: { a0: number; b0: number }) {
  const [a, setA] = useState(a0);
  const [d, setD] = useState(b0 - a0);
  const b = a + d;
  const { n, m } = phanSoTrongKhoang(a, b);
  const lo = a - d;
  const hi = b + d;
  const sx = (v: number) => X0 + ((v - lo) / (hi - lo)) * (X1 - X0);
  const rang: number[] = [];
  for (let j = Math.ceil(lo * n); j <= Math.floor(hi * n); j++) rang.push(j);
  const chuSo = Math.min(6, Math.max(2, Math.ceil(-Math.log10(d)) + 2));

  return (
    <Demo
      title="Q trù mật trong R"
      controls={
        <>
          <Slider label="a" value={a} min={-2} max={2} step={0.01} onChange={(v) => setA(Math.round(v * 100) / 100)} format={(v) => thapPhan(v, 2)} />
          <Slider label="Độ dài b − a" value={d} min={0.001} max={1} log onChange={setD} format={(v) => thapPhan(v, Math.max(3, Math.ceil(-Math.log10(v)) + 1))} />
        </>
      }
      readout={
        <>
          <p>
            Khoảng <Tex tex={`(a, b) = (${thapPhan(a, chuSo).replace(',', '{,}')};\\ ${thapPhan(b, chuSo).replace(',', '{,}')})`} />.
          </p>
          <p>
            Archimedes: n = {n} là số tự nhiên nhỏ nhất với n(b − a) &gt; 1, nên bước lưới 1/n ≈ {thapPhan(1 / n, chuSo + 1)} ngắn hơn b − a.
          </p>
          <p>
            m = {m} (bằng ⌊na⌋ + 1), và <Tex tex={`\\dfrac{m}{n} = \\dfrac{${m}}{${n}} \\approx ${thapPhan(m / n, chuSo + 1).replace(',', '{,}')}`} /> nằm trong (a, b).
          </p>
        </>
      }
      note="Các vạch là lưới k/n. Vì bước lưới ngắn hơn độ dài khoảng nên lưới không thể 'bước qua' khoảng: vạch đầu tiên bên phải a rơi vào trong. Thu hẹp khoảng: n lớn lên nhưng luôn tồn tại."
    >
      <div class="cst-cuon">
        <svg class="cst-truc-so" viewBox={`0 0 ${W} 90`} role="img" aria-label={`Phân số ${m}/${n} nằm trong khoảng (a, b)`}>
          <line x1={X0} x2={X1} y1={45} y2={45} class="cst-truc-nen" />
          <line x1={sx(a)} x2={sx(b)} y1={45} y2={45} class="cst-doan" />
          <circle cx={sx(a)} cy={45} r={5} class="cst-mut cst-mo" />
          <circle cx={sx(b)} cy={45} r={5} class="cst-mut cst-mo" />
          <text x={sx(a)} y={80} class="cst-nhan-moc cst-nhan-lon">
            a
          </text>
          <text x={sx(b)} y={80} class="cst-nhan-moc cst-nhan-lon">
            b
          </text>
          {rang.map((j) => (
            <line key={j} x1={sx(j / n)} x2={sx(j / n)} y1={34} y2={56} class={j === m ? 'cst-vach cst-mn' : 'cst-vach'} />
          ))}
          <text x={sx(m / n)} y={22} class="cst-nhan-moc cst-nhan-lon cst-nhan-mn">
            {m}/{n}
          </text>
        </svg>
      </div>
    </Demo>
  );
}
