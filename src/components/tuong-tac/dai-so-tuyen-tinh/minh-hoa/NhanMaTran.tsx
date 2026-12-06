import { useState } from 'preact/hooks';
import { Demo } from '../../core';
import { tuSo, nhanMaTran, co, type MaTran } from '../lib/ma-tran';
import { toText } from '../lib/phan-so';
import { BangMaTran } from './chung/BangMaTran';
import { chiSo, thuaSo } from './chung/chu';

/**
 * Phép nhân ma trận "hàng × cột": bấm một ô của tích để thấy hàng nào của ma trận trái
 * nhân với cột nào của ma trận phải, và tổng các tích được cộng ra sao.
 * Nút "Đổi thứ tự" tính BA để thấy phép nhân không giao hoán (thậm chí khác cỡ).
 */
export interface NhanMaTranProps {
  A: number[][];
  B: number[][];
}

export default function NhanMaTran({ A, B }: NhanMaTranProps) {
  const [dao, setDao] = useState(false);
  const [sel, setSel] = useState<[number, number] | null>(null);
  const [tenP, tenQ] = dao ? ['B', 'A'] : ['A', 'B'];
  const P: MaTran = tuSo(dao ? B : A);
  const Q: MaTran = tuSo(dao ? A : B);
  const [m, n] = co(P);
  const [p, q] = co(Q);
  const ok = n === p;
  const C = ok ? nhanMaTran(P, Q) : null;
  const ten = `${tenP}${tenQ}`;

  let khaiTrien = '';
  if (C && sel) {
    const [i, j] = sel;
    const terms = P[i]!.map((a, k) => `${thuaSo(toText(a))}·${thuaSo(toText(Q[k]![j]!))}`);
    khaiTrien = `c${chiSo(i + 1)}${chiSo(j + 1)} = ${terms.join(' + ')} = ${toText(C[i]![j]!)}`;
  }

  return (
    <Demo
      title="Nhân ma trận: hàng của ma trận trái × cột của ma trận phải"
      controls={
        <div class="tt-buttons">
          <button
            type="button"
            onClick={() => {
              setDao(!dao);
              setSel(null);
            }}
          >
            Đổi thứ tự ({dao ? 'về AB' : 'tính BA'})
          </button>
        </div>
      }
      readout={
        <>
          <p>
            Cỡ: {tenP} là {m}×{n}, {tenQ} là {p}×{q}
            {ok ? (
              <>
                {' '}
                → {ten} là {m}×{q}.
              </>
            ) : (
              <span class="tt-bad">
                {' '}
                → không nhân được {ten}: số cột của {tenP} ({n}) khác số hàng của {tenQ} ({p}).
              </span>
            )}
          </p>
          {ok && <p>{khaiTrien || `Bấm vào một ô của ${ten} để xem cách tính.`}</p>}
        </>
      }
      note="Phần tử hàng i, cột j của tích bằng tổng các tích từng cặp: phần tử thứ k của hàng i (ma trận trái) nhân phần tử thứ k của cột j (ma trận phải)."
    >
      <div class="dstt-nhan">
        <div>
          <div class="dstt-ten">{tenP}</div>
          <BangMaTran maTran={P} nhan={`Ma trận ${tenP}`} danhDau={(i) => (sel && i === sel[0] ? 'hang' : undefined)} />
        </div>
        <span class="dstt-dau">×</span>
        <div>
          <div class="dstt-ten">{tenQ}</div>
          <BangMaTran maTran={Q} nhan={`Ma trận ${tenQ}`} danhDau={(_, j) => (sel && j === sel[1] ? 'cot' : undefined)} />
        </div>
        {C && (
          <>
            <span class="dstt-dau">=</span>
            <div>
              <div class="dstt-ten">{ten}</div>
              <table class="dstt-mt" aria-label={`Ma trận ${ten}`}>
                <tbody>
                  {C.map((h, i) => (
                    <tr key={i}>
                      {h.map((x, j) => (
                        <td key={j} data-to={sel && sel[0] === i && sel[1] === j ? 'chon' : undefined}>
                          <button
                            type="button"
                            class="dstt-o"
                            aria-label={`ô hàng ${i + 1}, cột ${j + 1} của ${ten}`}
                            aria-pressed={!!sel && sel[0] === i && sel[1] === j}
                            onClick={() => setSel([i, j])}
                          >
                            {toText(x)}
                          </button>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </Demo>
  );
}
