import { useState } from 'preact/hooks';
import { Demo, Select, Toggle, usePlayer, PlayerControls } from '../core';
import { Tex } from '../core';
import { fallen, CONG_THUC_QUY_NAP } from './lib/domino';
import './co-so-toan.css';

/**
 * Quy nạp như hàng domino: bước cơ sở đẩy quân đầu, bước quy nạp bảo đảm quân k đổ thì quân k + 1 đổ.
 * Tắt bước cơ sở hoặc làm gãy bước quy nạp tại một k để thấy lập luận hỏng ở đâu.
 * Bên dưới: kiểm một công thức bằng số với vài n đầu (kiểm số không thay cho chứng minh).
 */
export default function DominoQuyNap({ so_quan = 12, cong_thuc = 'tong-le' }: { so_quan?: number; cong_thuc?: string }) {
  const [base, setBase] = useState(true);
  const [broken, setBroken] = useState<string>('khong');
  const [ct, setCt] = useState(cong_thuc);
  const player = usePlayer({ duration: 2400 });
  const k = broken === 'khong' ? null : Number(broken);
  const f = fallen(so_quan, base, k);
  const shown = Math.floor(player.t * so_quan + 1e-9);

  const c = CONG_THUC_QUY_NAP.find((x) => x.id === ct) ?? CONG_THUC_QUY_NAP[0];
  const rows = [];
  for (let n = c.n0; n < c.n0 + 6; n++) rows.push(n);

  const W = 40;
  const H = 64;
  let readout;
  if (!base) readout = <p>Thiếu bước cơ sở: quân đầu không bị đẩy nên <strong>không quân nào đổ</strong>, dù bước quy nạp đúng.</p>;
  else if (k !== null)
    readout = (
      <p>
        Bước quy nạp gãy tại k = {k}: P({k}) đúng nhưng không suy ra được P({k + 1}). Các quân 1…{k} đổ, từ quân {k + 1} trở đi đứng yên.
      </p>
    );
  else readout = <p>Bước cơ sở và bước quy nạp đều đúng: quân 1 đổ, rồi quân 2, quân 3, … — P(n) đúng với mọi n ≥ 1.</p>;

  return (
    <Demo
      title="Quy nạp toán học như hàng domino"
      controls={
        <>
          <div class="cst-hang">
            <Toggle label="Bước cơ sở: P(1) đúng" checked={base} onChange={setBase} />
            <Select
              label="Bước quy nạp P(k) ⇒ P(k + 1)"
              value={broken}
              options={[
                { value: 'khong', label: 'đúng với mọi k ≥ 1' },
                ...Array.from({ length: so_quan - 1 }, (_, i) => ({ value: String(i + 1), label: `gãy tại k = ${i + 1}` })),
              ]}
              onChange={setBroken}
            />
          </div>
          <div class="cst-hang">
            <PlayerControls player={player} label="Đẩy quân đầu" />
            <button type="button" class="cst-nut" onClick={() => player.setT(1)}>
              Đổ ngay
            </button>
          </div>
        </>
      }
      readout={readout}
    >
      <svg viewBox={`0 0 ${so_quan * W + 20} ${H + 30}`} class="cst-domino-hang" role="img" aria-label="Hàng quân domino">
        <line x1="0" y1={H + 6} x2={so_quan * W + 20} y2={H + 6} stroke="var(--vien)" stroke-width="2" />
        {f.map((will, i) => {
          const down = will && i < shown;
          const x = 14 + i * W;
          return (
            <g key={i} class={`cst-domino${down ? ' cst-do' : ''}`} transform={`rotate(${down ? 62 : 0} ${x + 8} ${H + 6})`}>
              <rect x={x} y={6} width={9} height={H} rx="2" />
              {k === i + 1 && !down && <title>mắt xích gãy</title>}
            </g>
          );
        })}
        {k !== null && <text x={14 + k * W - 14} y={H + 26} class="cst-gay">✂</text>}
        {f.map((_, i) => (
          <text key={i} x={14 + i * W + 4} y={H + 24} class="cst-so">
            {i + 1}
          </text>
        ))}
      </svg>
      <div class="cst-hang" style="justify-content:center; margin-top:8px">
        <Select label="Kiểm công thức" value={ct} options={CONG_THUC_QUY_NAP.map((x) => ({ value: x.id, label: x.id }))} onChange={setCt} />
        <Tex class="cst-tex" tex={c.tex} />
      </div>
      <div class="cst-cuon">
        <table class="cst-bang cst-kiem">
          <thead>
            <tr>
              <th>n</th>
              <th>vế trái</th>
              <th>vế phải</th>
              <th>P(n)</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((n) => (
              <tr key={n}>
                <td>{n}</td>
                <td>{c.vt(n)}</td>
                <td>{c.vp(n)}</td>
                <td class={c.check(n) ? 'cst-tot' : 'cst-loi'}>{c.check(n) ? '✓' : '✗'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Demo>
  );
}
