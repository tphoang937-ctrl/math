import { useState } from 'preact/hooks';
import { Demo, Slider, Toggle } from '../core';
import { toHop } from './lib/dem';

export interface SaoVachProps {
  /** tổng n (số viên kẹo giống nhau) */
  n?: number;
  /** số biến k (số em nhận kẹo) */
  k?: number;
  tieu_de?: string;
}

/** Vạch ban đầu dồn về cuối: nghiệm (n', 0, …, 0). */
const vachDau = (tu: number, k: number) => Array.from({ length: k - 1 }, (_, i) => tu + i);

export default function SaoVach({ n = 5, k = 3, tieu_de }: SaoVachProps) {
  const [N, setN] = useState(n);
  const [K, setK] = useState(k);
  const [duoi1, setDuoi1] = useState(false);
  const d = duoi1 ? 1 : 0;
  const tuDo = Math.max(N - K * d, 0);
  const [vach, setVach] = useState<number[]>(vachDau(tuDo, K));

  const datLai = (nn: number, kk: number, dd: boolean) => {
    const td = Math.max(nn - kk * (dd ? 1 : 0), 0);
    setN(nn);
    setK(kk);
    setDuoi1(dd);
    setVach(vachDau(td, kk));
  };
  const L = tuDo + K - 1;
  const laVach = (i: number) => vach.includes(i);
  const bam = (i: number) => {
    if (laVach(i)) return;
    let gan = vach[0]!;
    for (const v of vach) if (Math.abs(v - i) < Math.abs(gan - i)) gan = v;
    setVach(vach.map((v) => (v === gan ? i : v)).sort((a, b) => a - b));
  };
  const ngauNhien = () => {
    const vt = Array.from({ length: L }, (_, i) => i);
    for (let i = vt.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [vt[i], vt[j]] = [vt[j]!, vt[i]!];
    }
    setVach(vt.slice(0, K - 1).sort((a, b) => a - b));
  };
  // đọc nghiệm: số sao giữa các vạch liên tiếp, cộng cận dưới
  const moc = [-1, ...vach, L];
  const x = moc.slice(1).map((v, i) => v - moc[i]! - 1 + d);
  const hopLe = N >= K * d;
  const bien = Array.from({ length: K }, (_, i) => `x${i + 1}`);

  return (
    <Demo
      title={tieu_de ?? 'Sao và vạch: chia n viên kẹo giống nhau cho k em'}
      controls={
        <>
          <Slider label="Tổng n" value={N} min={1} max={10} step={1} onChange={(v) => datLai(v, K, duoi1 && v >= K)} format={String} />
          <Slider label="Số biến k" value={K} min={2} max={5} step={1} onChange={(v) => datLai(N, v, duoi1 && N >= v)} format={String} />
          <Toggle label="Mỗi biến ≥ 1 (mỗi em ít nhất một viên)" checked={duoi1} onChange={(v) => datLai(N, K, v && N >= K)} />
          <div class="tt-buttons">
            <button type="button" onClick={ngauNhien}>
              Ngẫu nhiên
            </button>
          </div>
        </>
      }
      readout={
        <>
          <p data-testid="nghiem">
            ({bien.join(', ')}) = ({x.join(', ')}), tổng {x.reduce((a, b) => a + b, 0)}.
          </p>
          <p data-testid="tong-so">
            {duoi1 ? `Phát trước mỗi em 1 viên, còn ${tuDo} viên chia tự do. ` : ''}
            Một nghiệm ↔ một cách đặt {K - 1} vạch vào {L} vị trí, nên số nghiệm là C({L}, {K - 1}) = <strong>{toHop(L, K - 1)}</strong>.
          </p>
          {!hopLe && <p class="tt-bad">n nhỏ hơn k thì không thể cho mỗi em ít nhất một viên.</p>}
        </>
      }
      note="Bấm vào một ngôi sao: vạch gần nhất nhảy tới đó. Mỗi dãy gồm sao và vạch cho đúng một nghiệm, và ngược lại."
    >
      <div class="dem-sao-vach" role="group" aria-label="Dãy sao và vạch">
        {duoi1 && (
          <div class="phat-truoc" aria-label="Phần phát trước">
            {bien.map((b) => (
              <span key={b} class="the">
                {b}: ★
              </span>
            ))}
          </div>
        )}
        <div class="day">
          {Array.from({ length: L }, (_, i) => (
            <button
              key={i}
              type="button"
              class={laVach(i) ? 'vach' : 'sao'}
              aria-label={`Vị trí ${i + 1}: ${laVach(i) ? 'vạch' : 'sao'}`}
              onClick={() => bam(i)}
            >
              {laVach(i) ? '|' : '★'}
            </button>
          ))}
        </div>
      </div>
    </Demo>
  );
}
