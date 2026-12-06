import { Demo, PlayerControls, usePlayer } from '../core';
import { thuTuZigzag, ucln } from './lib/luc-luong';
import './co-so-toan.css';

export interface DemHuuTiProps {
  /** lưới N × N ô p/q, p, q = 1..N */
  N?: number;
}

const O = 48; // cạnh một ô (đơn vị SVG)
const LE = 28; // lề cho nhãn p, q

const viet = (p: number, q: number) => (q === 1 ? String(p) : `${p}/${q}`);

/** Lưới p/q (p cột, q hàng); đi theo đường zigzag qua các đường chéo p + q = 2, 3…, bỏ qua phân số chưa tối giản. */
export default function DemHuuTi({ N = 6 }: DemHuuTiProps) {
  const M = (N * (N + 1)) / 2; // số ô có p + q ≤ N + 1: đi hết các đường chéo trọn vẹn trong lưới
  const duong = thuTuZigzag(M);
  const player = usePlayer({ steps: M + 1, duration: 600 * (M + 1) });
  const k = player.step;
  const daDi = duong.slice(0, k);
  const thuTu = new Map<string, number>(); // ô tối giản đã đếm → số thứ tự trong dãy
  const day: string[] = [];
  for (const { p, q } of daDi) {
    if (ucln(p, q) === 1) {
      day.push(viet(p, q));
      thuTu.set(`${p},${q}`, day.length);
    }
  }
  const boQua = new Set(daDi.filter(({ p, q }) => ucln(p, q) > 1).map(({ p, q }) => `${p},${q}`));
  const lopO = (p: number, q: number) => {
    const khoa = `${p},${q}`;
    return thuTu.has(khoa) ? ' cst-dung' : boQua.has(khoa) ? ' cst-bo' : p + q > N + 1 ? ' cst-xa' : '';
  };
  const tam = (v: number) => LE + (v - 1) * O + O / 2;
  const W = LE + N * O + 4;

  let loiO;
  if (k === 0) loiO = <p>Bấm ▶| để đi ô đầu tiên 1/1. Đường đi quét lần lượt các đường chéo p + q = 2, 3, 4…, mỗi đường chéo chỉ có hữu hạn ô.</p>;
  else {
    const { p, q } = duong[k - 1];
    const g = ucln(p, q);
    loiO =
      g > 1 ? (
        <p>
          Ô thứ {k}: {p}/{q} = {viet(p / g, q / g)} đã đếm rồi, bỏ qua.
        </p>
      ) : (
        <p>
          Ô thứ {k}: {viet(p, q)} tối giản, là số thứ {thuTu.get(`${p},${q}`)} của dãy.
        </p>
      );
  }

  return (
    <Demo
      title="Đếm số hữu tỉ dương theo đường zigzag"
      controls={<PlayerControls player={player} stepped label="Đi" />}
      readout={
        <>
          {loiO}
          <p>
            Dãy đã đếm: {day.length ? day.join(', ') : '(chưa có)'}
            {k === M ? ', …' : ''}
          </p>
        </>
      }
      note="Ô ở cột p, hàng q là phân số p/q. Ô xanh đã được đếm (số nhỏ là thứ tự trong dãy), ô gạch là phân số chưa tối giản bị bỏ qua. Mọi số hữu tỉ dương nằm trên một đường chéo nào đó, nên sớm muộn cũng được đếm."
    >
      <svg class="cst-zigzag" viewBox={`0 0 ${W} ${W}`} role="img" aria-label="Lưới các phân số p/q và đường zigzag">
        {Array.from({ length: N }, (_, i) => (
          <g key={`n${i}`}>
            <text class="cst-nhan-moc" x={tam(i + 1)} y={LE - 10}>
              {i + 1}
            </text>
            <text class="cst-nhan-moc" x={LE / 2} y={tam(i + 1) + 4}>
              {i + 1}
            </text>
          </g>
        ))}
        <text class="cst-ten-hang" x={4} y={14}>
          q\p
        </text>
        {Array.from({ length: N * N }, (_, idx) => {
          const p = (idx % N) + 1;
          const q = Math.floor(idx / N) + 1;
          return <rect key={`o${idx}`} class={`cst-o-pq${lopO(p, q)}`} x={LE + (p - 1) * O + 2} y={LE + (q - 1) * O + 2} width={O - 4} height={O - 4} rx={5} />;
        })}
        {k > 1 && <polyline class="cst-duong-zigzag" points={daDi.map(({ p, q }) => `${tam(p)},${tam(q)}`).join(' ')} />}
        {Array.from({ length: N * N }, (_, idx) => {
          const p = (idx % N) + 1;
          const q = Math.floor(idx / N) + 1;
          const khoa = `${p},${q}`;
          return (
            <g key={`c${idx}`} class={`cst-chu-pq${lopO(p, q)}`}>
              <text x={tam(p)} y={tam(q) + 5}>
                {p}/{q}
              </text>
              {thuTu.has(khoa) && (
                <text class="cst-stt" x={LE + (p - 1) * O + 6} y={LE + (q - 1) * O + 13}>
                  {thuTu.get(khoa)}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </Demo>
  );
}
