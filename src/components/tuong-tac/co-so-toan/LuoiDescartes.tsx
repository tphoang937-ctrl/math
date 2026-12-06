import { useState } from 'preact/hooks';
import { Demo } from '../core';
import { maNhiPhan, tapCon, tich, tuMa, vietCap, vietTapHuuHan } from './lib/descartes';
import './co-so-toan.css';

export interface LuoiDescartesProps {
  che_do?: 'tich' | 'tap-con';
  A?: string[];
  B?: string[];
  X?: string[];
}

const lat = (S: string[], x: string, goc: string[]) => (S.includes(x) ? S.filter((y) => y !== x) : goc.filter((y) => y === x || S.includes(y)));

function ChonPhanTu({ ten, ds, S, doi }: { ten: string; ds: string[]; S: string[]; doi: (x: string) => void }) {
  return (
    <div class="cst-hang">
      <span class="cst-ten-chon">{ten}</span>
      <div class="cst-goi-y" role="group" aria-label={`Chọn phần tử của ${ten}`}>
        {ds.map((x) => (
          <button type="button" key={x} class="cst-nut" aria-pressed={S.includes(x)} onClick={() => doi(x)}>
            {x}
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * che_do "tich": A × B là lưới ô; chọn A′ ⊂ A, B′ ⊂ B thì A′ × B′ sáng lên thành một "hình chữ nhật" (có thể rời).
 * che_do "tap-con": bảng 2ⁿ xâu nhị phân ↔ tập con của X; chọn phần tử hoặc bấm một dòng.
 */
export default function LuoiDescartes({ che_do = 'tich', A = ['a', 'b', 'c'], B = ['1', '2', '3', '4'], X = ['a', 'b', 'c'] }: LuoiDescartesProps) {
  return che_do === 'tap-con' ? <TapCon X={X} /> : <Tich A={A} B={B} />;
}

function Tich({ A, B }: { A: string[]; B: string[] }) {
  const [SA, setSA] = useState<string[]>([]);
  const [SB, setSB] = useState<string[]>([]);
  const con = tich(SA, SB);
  const coChon = SA.length > 0 || SB.length > 0;
  return (
    <Demo
      title="Tích Descartes A × B"
      controls={
        <>
          <ChonPhanTu ten="A′ ⊂ A" ds={A} S={SA} doi={(x) => setSA((S) => lat(S, x, A))} />
          <ChonPhanTu ten="B′ ⊂ B" ds={B} S={SB} doi={(x) => setSB((S) => lat(S, x, B))} />
        </>
      }
      readout={
        <>
          <p>
            |A × B| = {A.length} · {B.length} = {A.length * B.length}: mỗi ô là một cặp (a, b), a đọc theo cột, b theo hàng.
          </p>
          {coChon && (
            <p>
              A′ = {vietTapHuuHan(SA)}, B′ = {vietTapHuuHan(SB)}; |A′ × B′| = {SA.length} · {SB.length} = {con.length}.{' '}
              {con.length ? `A′ × B′ = {${con.map(vietCap).join(', ')}}.` : 'A′ × B′ = ∅ (chỉ cần một trong hai tập rỗng).'}
            </p>
          )}
        </>
      }
      note="Bấm các phần tử để chọn A′ và B′. Hàng và cột được chọn tô nhạt; ô nằm ở giao của hàng chọn và cột chọn thuộc A′ × B′."
    >
      <div class="cst-cuon">
        <table class="cst-luoi cst-luoi-tich">
          <thead>
            <tr>
              <th>B \ A</th>
              {A.map((a) => (
                <th key={a} class={SA.includes(a) ? 'cst-chon' : ''}>
                  {a}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[...B].reverse().map((b) => (
              <tr key={b}>
                <th class={SB.includes(b) ? 'cst-chon' : ''}>{b}</th>
                {A.map((a) => {
                  const inA = SA.includes(a);
                  const inB = SB.includes(b);
                  return (
                    <td key={a} class={`cst-o-cap${inA && inB ? ' cst-dung' : inA || inB ? ' cst-nhat' : ''}`} title={`(${a}, ${b})`}>
                      <span class="cst-cap-chu">
                        ({a}, {b})
                      </span>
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

function TapCon({ X }: { X: string[] }) {
  const [S, setS] = useState<string[]>([]);
  const ma = maNhiPhan(X, S);
  const P = tapCon(X);
  const n = X.length;
  return (
    <Demo
      title="Tập các tập con và xâu nhị phân"
      controls={<ChonPhanTu ten="S ⊂ X" ds={X} S={S} doi={(x) => setS((T) => lat(T, x, X))} />}
      readout={
        <p>
          |P(X)| = 2^{n} = {2 ** n}. S = {vietTapHuuHan(S)} ứng với xâu <strong>{ma || '(rỗng)'}</strong>: mỗi phần tử của X được hỏi “có thuộc S không?”, trả lời 1 hoặc 0.
        </p>
      }
      note="Bấm phần tử để đưa vào S hoặc bỏ ra, hoặc bấm một xâu trong bảng. Mỗi xâu độ dài n ứng với đúng một tập con và ngược lại."
    >
      <div class="cst-cuon cst-bang-cao">
        <table class="cst-bang">
          <thead>
            <tr>
              {X.map((x) => (
                <th key={x}>{x}</th>
              ))}
              <th>Xâu</th>
              <th>Tập con</th>
            </tr>
          </thead>
          <tbody>
            {P.map((T) => {
              const m = maNhiPhan(X, T);
              return (
                <tr key={m} class={m === ma ? 'cst-chon' : ''}>
                  {[...m].map((c, i) => (
                    <td key={i} class={c === '0' ? 'cst-0' : ''}>
                      {c}
                    </td>
                  ))}
                  <td>
                    <button type="button" class="cst-nut" onClick={() => setS(tuMa(X, m))}>
                      {m}
                    </button>
                  </td>
                  <td>{vietTapHuuHan(T)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Demo>
  );
}
