import { useState } from 'preact/hooks';
import { Demo, Slider } from '../core';
import { dirichlet, phanBoDeu } from './lib/dem';

export interface ChuongBoCauProps {
  /** số vật (chim) N */
  N?: number;
  /** số hộp (chuồng) k */
  k?: number;
  tieu_de?: string;
}

export default function ChuongBoCau({ N = 7, k = 3, tieu_de }: ChuongBoCauProps) {
  const [n, setN] = useState(N);
  const [h, setH] = useState(k);
  const [dem, setDem] = useState<number[]>(Array(k).fill(0));

  const daTha = dem.reduce((a, b) => a + b, 0);
  const conLai = n - daTha;
  const q = dirichlet(n, h);
  const max = Math.max(...dem);
  const datLai = (nn: number, hh: number) => (setN(nn), setH(hh), setDem(Array(hh).fill(0)));
  const tha = (i: number) => conLai > 0 && setDem(dem.map((c, j) => (j === i ? c + 1 : c)));
  const thaNgauNhien = () => {
    const d = [...dem];
    for (let t = 0; t < conLai; t++) d[Math.floor(Math.random() * h)]! += 1;
    setDem(d);
  };

  const o = 22;
  const rongHop = Math.max(34, Math.min(60, 340 / h));
  const W = h * (rongHop + 8) + 8;
  const caoToiDa = Math.max(q, max, 3);
  const H = caoToiDa * o + 40;

  return (
    <Demo
      title={tieu_de ?? 'Nguyên lý Dirichlet: N vật vào k hộp'}
      controls={
        <>
          <Slider label="Số vật N" value={n} min={1} max={30} step={1} onChange={(v) => datLai(v, h)} format={String} />
          <Slider label="Số hộp k" value={h} min={1} max={10} step={1} onChange={(v) => datLai(n, v)} format={String} />
          <div class="tt-buttons">
            <button type="button" onClick={() => setDem(phanBoDeu(n, h))}>
              Xếp đều nhất
            </button>
            <button type="button" onClick={thaNgauNhien} disabled={conLai === 0}>
              Thả ngẫu nhiên phần còn lại
            </button>
            <button type="button" onClick={() => setDem(Array(h).fill(0))}>
              Làm lại
            </button>
          </div>
          <div class="tt-buttons dem-tha" role="group" aria-label="Thả từng vật">
            {dem.map((_, i) => (
              <button key={i} type="button" onClick={() => tha(i)} disabled={conLai === 0}>
                Thả vào hộp {i + 1}
              </button>
            ))}
          </div>
        </>
      }
      readout={
        <>
          <p data-testid="dam-bao">
            Đảm bảo: {n} vật vào {h} hộp thì có hộp chứa ít nhất ⌈{n}/{h}⌉ = <strong>{q}</strong> vật, dù xếp thế nào.
          </p>
          <p data-testid="nhieu-nhat">
            Đã thả {daTha}/{n}; hộp nhiều nhất đang có {max} vật.
            {conLai === 0 && (max === q ? ' Cách xếp này đạt đúng mức đảm bảo: không thể làm tốt hơn.' : ' Có hộp vượt mức đảm bảo; thử "Xếp đều nhất" để thấy mức tối thiểu.')}
          </p>
        </>
      }
      note="Cố xếp sao cho hộp đông nhất có ít vật nhất có thể: bạn sẽ thấy không thể xuống dưới ⌈N/k⌉. Cách xếp đều nhất cho thấy ⌈N/k⌉ không thể thay bằng số lớn hơn."
    >
      <svg class="ctrr-svg dem-chuong" viewBox={`0 0 ${W} ${H}`} style={{ maxWidth: `${Math.min(520, W * 1.4)}px`, margin: '0 auto' }}>
        <line x1="0" x2={W} y1={H - 20 - q * o} y2={H - 20 - q * o} class="muc" />
        <text x={W - 4} y={H - 24 - q * o} text-anchor="end" class="nhan-muc">
          mức ⌈N/k⌉ = {q}
        </text>
        {dem.map((c, i) => {
          const x = 8 + i * (rongHop + 8);
          return (
            <g key={i} class={`hop ${conLai === 0 && c >= q ? 'dat' : ''}`}>
              <rect x={x} y={14} width={rongHop} height={H - 34} rx="4" />
              {Array.from({ length: c }, (_, t) => (
                <circle key={t} cx={x + rongHop / 2} cy={H - 20 - o / 2 - t * o} r={o / 2 - 3} class="vat" />
              ))}
              <text x={x + rongHop / 2} y={H - 4} text-anchor="middle">
                {i + 1}
              </text>
            </g>
          );
        })}
      </svg>
    </Demo>
  );
}
