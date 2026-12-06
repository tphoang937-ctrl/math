import { useState } from 'preact/hooks';
import { Demo, Select } from '../core';
import { fmt } from '../../../lib/math/format';
import { chuanHoa } from './lib/roi-rac';
import { bienX, bienY, docLap, hiepPhuongSai, heSoTuongQuan, dieuKienYTheoX, type BangDongThoi as Bang } from './lib/vecto';
import './xac-suat.css';

const X = [0, 1];
const Y = [0, 1, 2];
const W0 = [
  [1, 2, 1],
  [2, 1, 3],
];

/**
 * Bảng phân phối đồng thời dạng bản đồ nhiệt: mỗi ô có trọng số chỉnh bằng nút +/−, xác suất là trọng số
 * chia tổng. Phân phối biên ở lề, kiểm tra độc lập, hiệp phương sai và phân phối có điều kiện cập nhật ngay.
 */
export default function BangDongThoi() {
  const [w, setW] = useState(W0);
  const [hang, setHang] = useState('1');
  const tong = w.flat().reduce((s, v) => s + v, 0);
  const pf = chuanHoa(w.flat());
  const b: Bang = { x: X, y: Y, p: X.map((_, i) => Y.map((_, j) => pf[i * Y.length + j])) };
  const px = bienX(b).p;
  const py = bienY(b).p;
  const dl = docLap(b, 1e-9);
  const cov = hiepPhuongSai(b);
  const rho = heSoTuongQuan(b);
  const pMax = Math.max(...pf);
  const doi = (i: number, j: number, d: number) => setW(w.map((h, a) => h.map((v, c) => (a === i && c === j ? Math.max(0, v + d) : v))));
  const lamDocLap = () => {
    // trọng số mới = tích hai biên (nhân 100 để còn chỉnh bằng nút ±1)
    setW(X.map((_, i) => Y.map((_, j) => px[i] * py[j] * 100)));
  };
  const i0 = Number(hang);
  const dk = dieuKienYTheoX(b, i0);

  return (
    <Demo
      title="Bảng phân phối đồng thời và phân phối biên"
      controls={
        <>
          <div class="xs-hang">
            <button type="button" onClick={lamDocLap}>
              Làm cho độc lập
            </button>
            <button type="button" onClick={() => setW(W0)}>
              Bảng ban đầu
            </button>
          </div>
          <Select label="Phân phối có điều kiện của Y khi" value={hang} options={X.map((v, i) => ({ value: String(i), label: `X = ${v}` }))} onChange={setHang} />
        </>
      }
      readout={
        <>
          <p>
            {dl ? <span class="xs-tot">X và Y độc lập</span> : <span class="xs-canh-bao">X và Y không độc lập</span>}: so sánh mỗi ô với tích hai xác suất biên ở lề (ví dụ ô X = 0, Y = 0: {fmt(b.p[0][0], 4)} so với {fmt(px[0], 4)} · {fmt(py[0], 4)} = {fmt(px[0] * py[0], 4)}).
          </p>
          <p>
            cov(X, Y) = {fmt(Math.abs(cov) < 1e-12 ? 0 : cov, 4)}; ρ(X, Y) = {Number.isNaN(rho) ? 'không xác định' : fmt(Math.abs(rho) < 1e-12 ? 0 : rho, 4)}
          </p>
          <p>
            P(Y = y | X = {X[i0]}): {Y.map((v, j) => `${v} ↦ ${Number.isNaN(dk[j]) ? '—' : fmt(dk[j], 4)}`).join('; ')}
          </p>
        </>
      }
      note={`Tổng trọng số hiện tại: ${fmt(tong, 3)}. Mỗi ô hiện xác suất P(X = x, Y = y); màu càng đậm xác suất càng lớn. Lề phải là phân phối biên của X (cộng theo hàng), lề dưới là của Y (cộng theo cột).`}
    >
      <div class="xs-dt" style={{ gridTemplateColumns: `3.5em repeat(${Y.length}, 1fr) 4.5em` }}>
        <div class="xs-dt-dau">X \ Y</div>
        {Y.map((v) => (
          <div key={v} class="xs-dt-dau">
            {v}
          </div>
        ))}
        <div class="xs-dt-dau">P(X)</div>
        {X.map((xv, i) => (
          <>
            <div key={`h${i}`} class="xs-dt-dau">
              {xv}
            </div>
            {Y.map((yv, j) => (
              <div key={`${i}-${j}`} class="xs-o-dt">
                <div class="xs-nen" style={{ opacity: pMax > 0 ? (0.55 * b.p[i][j]) / pMax : 0 }} />
                <div class="xs-gt">{fmt(b.p[i][j], 4)}</div>
                <button type="button" aria-label={`Giảm P(X = ${xv}, Y = ${yv})`} onClick={() => doi(i, j, -1)}>
                  −
                </button>
                <button type="button" aria-label={`Tăng P(X = ${xv}, Y = ${yv})`} onClick={() => doi(i, j, 1)}>
                  +
                </button>
              </div>
            ))}
            <div key={`b${i}`} class="xs-bien">
              {fmt(px[i], 4)}
            </div>
          </>
        ))}
        <div class="xs-dt-dau">P(Y)</div>
        {Y.map((_, j) => (
          <div key={`c${j}`} class="xs-bien">
            {fmt(py[j], 4)}
          </div>
        ))}
        <div class="xs-bien">1</div>
      </div>
    </Demo>
  );
}
