import { useState } from 'preact/hooks';
import { Demo, Select } from '../tuong-tac/core';
import { fmt } from '../../lib/math/format';
import { SU_KIEN, TEN_PHEP_TOAN, combine, count, isIndependent, type PhepToan } from '../../lib/xac-suat/su-kien';
import './xac-suat.css';

/**
 * Lưới 6×6 các kết quả khi tung hai xúc xắc.
 *  - che_do "phep-toan": chọn A, B và phép toán, tô các ô của biến cố kết quả.
 *  - che_do "dieu-kien": biết B đã xảy ra → làm mờ ô ngoài B; đọc P(A | B) = |AB| / |B|.
 */
export default function LuoiXucXac({
  che_do = 'phep-toan',
  a: a0 = 'dau-chan',
  b: b0 = 'tong-8',
  phep: p0 = 'giao',
}: {
  che_do?: 'phep-toan' | 'dieu-kien';
  a?: string;
  b?: string;
  phep?: PhepToan;
}) {
  const [a, setA] = useState(a0);
  const [b, setB] = useState(b0);
  const [op, setOp] = useState<PhepToan>(p0);
  const A = SU_KIEN.find((e) => e.id === a)!;
  const B = SU_KIEN.find((e) => e.id === b)!;
  const cond = che_do === 'dieu-kien';
  const R = combine(op, A.test, B.test);
  const AB = combine('giao', A.test, B.test);
  const options = SU_KIEN.map((e) => ({ value: e.id, label: e.ten }));
  const nA = count(A.test);
  const nB = count(B.test);
  const nAB = count(AB);
  const nR = count(R);

  const cells = [];
  for (let j = 6; j >= 1; j--)
    for (let i = 1; i <= 6; i++) {
      let c = 'xs-o';
      if (cond) {
        if (!B.test(i, j)) c += ' xs-mo';
        if (A.test(i, j)) c += B.test(i, j) ? ' xs-chon' : ' xs-chon-2';
      } else if (R(i, j)) c += ' xs-chon';
      cells.push(
        <div class={c} key={`${i}-${j}`} title={`(${i}, ${j})`}>
          {i},{j}
        </div>,
      );
    }

  return (
    <Demo
      title={cond ? 'Xác suất có điều kiện: thu hẹp không gian mẫu' : 'Biến cố là tập con của không gian mẫu'}
      controls={
        <>
          <Select label="Biến cố A" value={a} options={options} onChange={setA} />
          <Select label={cond ? 'Điều kiện B (đã biết xảy ra)' : 'Biến cố B'} value={b} options={options} onChange={setB} />
          {!cond && (
            <Select<PhepToan>
              label="Phép toán"
              value={op}
              options={(Object.keys(TEN_PHEP_TOAN) as PhepToan[]).map((k) => ({ value: k, label: TEN_PHEP_TOAN[k] }))}
              onChange={setOp}
            />
          )}
        </>
      }
      readout={
        cond ? (
          <>
            <p>
              P(A) = {nA}/36 ≈ {fmt(nA / 36, 4)}; P(B) = {nB}/36; |AB| = {nAB}.
            </p>
            <p>
              <strong>
                P(A | B) = {nAB}/{nB} {nB > 0 && <>≈ {fmt(nAB / nB, 4)}</>}
              </strong>
              {' '}— A và B{' '}
              {isIndependent(A.test, B.test) ? (
                <span class="xs-tot">độc lập (biết B không làm đổi xác suất của A)</span>
              ) : (
                <span class="xs-canh-bao">không độc lập</span>
              )}
              .
            </p>
          </>
        ) : (
          <p>
            Số ô được tô: {nR} → xác suất cổ điển <strong>{nR}/36 ≈ {fmt(nR / 36, 4)}</strong>
          </p>
        )
      }
      note={
        cond
          ? 'Ô sẫm: thuộc cả A và B. Ô màu cam: thuộc A nhưng nằm ngoài B, bị loại khi đã biết B xảy ra. Ô mờ: ngoài B.'
          : 'Cột: mặt của xúc xắc thứ nhất (trái → phải 1…6). Hàng: mặt của xúc xắc thứ hai (dưới → trên 1…6).'
      }
    >
      <div class="xs-luoi" style={{ gridTemplateColumns: 'repeat(6, 1fr)' }} role="img" aria-label="Lưới 36 kết quả của hai xúc xắc">
        {cells}
      </div>
    </Demo>
  );
}
