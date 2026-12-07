/**
 * Bảng dữ liệu ↔ đám điểm: ma trận X (hàng là mẫu, cột là đặc trưng) đồng bộ với các điểm trong ℝ².
 * Ba dạng: gốc, định tâm X_c = HX, chuẩn hoá Z = X_cD⁻¹. Đọc vectơ trung bình, S, R,
 * khoảng cách và độ tương tự cosin giữa hai mẫu được chọn.
 */
import { useState } from 'preact/hooks';
import { Demo, DraggablePoint, Plot, Point, Segment, Label, Select, Tex, clamp } from '../core';
import { trungBinhCot, dinhTam, chuanHoa, hiepPhuongSai, tuongQuan, khoangCach, doTuongTuCosin, type V2 } from './lib/du-lieu';
import { so, maTranTex, vectoTex } from './lib/chu';

type CheDo = 'goc' | 'dinh-tam' | 'chuan-hoa';

export interface BangDuLieuProps {
  diem?: V2[];
  ten?: [string, string];
  che_do?: CheDo;
}

const MAC_DINH: V2[] = [
  [2, 5],
  [3, 6],
  [5, 6.5],
  [6, 8],
  [7, 7.5],
  [9, 9],
];

const CHE_DO: { value: CheDo; label: string }[] = [
  { value: 'goc', label: 'Gốc X' },
  { value: 'dinh-tam', label: 'Định tâm X_c = X − 1x̄ᵀ' },
  { value: 'chuan-hoa', label: 'Chuẩn hoá Z (chia độ lệch chuẩn)' },
];

export default function BangDuLieu({ diem: d0 = MAC_DINH, ten = ['đặc trưng 1', 'đặc trưng 2'], che_do = 'goc' }: BangDuLieuProps) {
  const [goc, setGoc] = useState<V2[]>(d0);
  const [cheDo, setCheDo] = useState<CheDo>(che_do);
  const [chon, setChon] = useState<[number, number]>([0, 1]);

  const X = (cheDo === 'goc' ? goc : cheDo === 'dinh-tam' ? dinhTam(goc) : chuanHoa(goc)) as V2[];
  const tb = trungBinhCot(X);
  const S = hiepPhuongSai(X);
  const R = tuongQuan(goc);
  const coCotHang = R.some((h) => h.some((v) => Number.isNaN(v)));
  const [i, j] = chon;
  const kc = khoangCach(X[i], X[j]);
  const cos = doTuongTuCosin(X[i], X[j]);

  const xs = X.map((p) => p[0]).concat(0);
  const ys = X.map((p) => p[1]).concat(0);
  const lo = Math.floor(Math.min(...xs, ...ys) - 1);
  const hi = Math.ceil(Math.max(...xs, ...ys) + 1);
  const mien: [number, number] = cheDo === 'goc' ? [-1, 11] : [lo, hi];

  const bam = (k: number) =>
    setChon(([a, b]) => {
      if (k === a || k === b) return [a, b];
      return [b, k];
    });
  const keo = (k: number) => (x: number, y: number) => setGoc((ds) => ds.map((q, t) => (t === k ? [x, y] : q)));
  const rang = (x: number, y: number): V2 => [clamp(Math.round(x * 4) / 4, -1, 11), clamp(Math.round(y * 4) / 4, -1, 11)];

  return (
    <Demo
      title="Dữ liệu là ma trận, cũng là đám điểm"
      controls={
        <>
          <Select label="Dạng dữ liệu" value={cheDo} options={CHE_DO} onChange={setCheDo} />
          <button type="button" onClick={() => setGoc(d0)}>
            Đặt lại dữ liệu
          </button>
        </>
      }
      readout={
        <div>
          <p data-tb={JSON.stringify(tb)}>
            Vectơ trung bình <Tex tex={`\\bar x = \\tfrac1n X^T\\mathbf 1 = ${vectoTex(tb)}`} />
          </p>
          <p data-s={JSON.stringify(S)}>
            Ma trận hiệp phương sai của dạng đang xem <Tex tex={`S = \\tfrac{1}{n-1}X_c^TX_c = ${maTranTex(S)}`} />
          </p>
          <p data-r={JSON.stringify(R)}>
            {coCotHang ? (
              'Ma trận tương quan của dữ liệu gốc không xác định: có một đặc trưng hằng (độ lệch chuẩn bằng 0), không chia được cho nó.'
            ) : (
              <>
                Ma trận tương quan của dữ liệu gốc <Tex tex={`R = ${maTranTex(R)}`} />
              </>
            )}
          </p>
          {coCotHang && cheDo === 'chuan-hoa' && (
            <p>Có đặc trưng có độ lệch chuẩn bằng 0 nên phép chuẩn hoá không xác định cho đặc trưng đó; cột của nó đang được vẽ tạm bằng 0.</p>
          )}
          <p data-chon={JSON.stringify(chon)} data-kc={String(kc)} data-cos={String(cos)}>
            Mẫu {i + 1} và mẫu {j + 1}: khoảng cách <strong>{so(kc)}</strong>, độ tương tự cosin <strong>{so(cos, 3)}</strong>.
          </p>
        </div>
      }
      note={
        cheDo === 'goc'
          ? 'Kéo các điểm: hàng tương ứng trong bảng đổi theo. Bấm tên mẫu trong bảng để chọn hai mẫu đem so.'
          : 'Ở dạng này các điểm được tính từ dữ liệu gốc; về dạng gốc để kéo điểm. So sánh: khoảng cách giữa hai mẫu có đổi không? Cosin thì sao?'
      }
    >
      <div class="ml-hai-cot">
        <Plot x={mien} y={mien} width={360} height={360} xLabel={ten[0]} yLabel={ten[1]} label="Đám điểm của dữ liệu">
          <Segment from={X[i]} to={X[j]} tone="phu" dashed />
          {cheDo !== 'goc' && <Point x={0} y={0} r={3} tone="nhat" />}
          <Point x={tb[0]} y={tb[1]} r={5} tone="nhan" />
          <Label x={tb[0] + 0.15} y={tb[1] - 0.35} text="x̄" tone="nhan" />
          {X.map((q, k) =>
            cheDo === 'goc' ? (
              <DraggablePoint key={k} x={q[0]} y={q[1]} label={`Điểm của mẫu ${k + 1}`} tone={k === i || k === j ? 'phu' : 'chinh'} step={0.25} r={6} constrain={rang} onChange={keo(k)} />
            ) : (
              <Point key={k} x={q[0]} y={q[1]} r={5} tone={k === i || k === j ? 'phu' : 'chinh'} />
            ),
          )}
          {X.map((q, k) => (
            <Label key={`n${k}`} x={q[0] + 0.15} y={q[1] + 0.3} text={String(k + 1)} tone="nhat" />
          ))}
        </Plot>
        <table class="ml-bang">
          <caption>Ma trận {cheDo === 'goc' ? 'X' : cheDo === 'dinh-tam' ? 'X_c' : 'Z'} ({X.length} × 2)</caption>
          <thead>
            <tr>
              <th scope="col">Mẫu</th>
              <th scope="col">{ten[0]}</th>
              <th scope="col">{ten[1]}</th>
            </tr>
          </thead>
          <tbody>
            {X.map((q, k) => (
              <tr key={k} data-duoc-chon={k === i || k === j ? '1' : undefined}>
                <th scope="row">
                  <button type="button" aria-pressed={k === i || k === j} onClick={() => bam(k)}>
                    Mẫu {k + 1}
                  </button>
                </th>
                <td>{so(q[0])}</td>
                <td>{so(q[1])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Demo>
  );
}
