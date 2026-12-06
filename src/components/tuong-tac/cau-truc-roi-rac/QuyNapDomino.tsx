import { useMemo, useState } from 'preact/hooks';
import katex from 'katex';
import { Demo, Select, Slider } from '../core';
import { dayDomino, PRESET_QUY_NAP } from './lib/quy-nap';

export interface QuyNapDominoProps {
  preset?: string;
  bat_dau?: number;
  den?: number;
  tieu_de?: string;
}

const TEN: Record<string, string> = {
  'tong-n': '1 + 2 + … + n = n(n+1)/2',
  'tong-binh-phuong': '1² + … + n² = n(n+1)(2n+1)/6',
  'tong-i-i1': 'Σ i(i+1) = n(n+1)(n+2)/3',
  'hai-mu-n': '2ⁿ > n²',
  'nghich-dao-binh-phuong': 'Σ 1/k² ≤ 2 − 1/n',
  'sai-co-so': '1 + … + n = (n² + n + 2)/2 (?)',
  'euler-41': 'n² + n + 41 là số nguyên tố (?)',
};

const so = (x: number) => (Number.isInteger(x) ? String(x) : x.toFixed(4).replace('.', ','));

export default function QuyNapDomino({ preset = 'tong-n', bat_dau, den = 10, tieu_de }: QuyNapDominoProps) {
  const [id, setId] = useState(PRESET_QUY_NAP[preset] ? preset : 'tong-n');
  const p = PRESET_QUY_NAP[id]!;
  const [n0, setN0] = useState(bat_dau ?? p.n0);
  const [N, setN] = useState(den);
  const [day, setDay] = useState(false);

  const doi = (v: string) => {
    setId(v);
    setN0(PRESET_QUY_NAP[v]!.n0);
    setN(v === 'euler-41' ? 42 : den);
    setDay(false);
  };
  const ds = useMemo(() => dayDomino(p, n0, Math.max(N, n0)), [p, n0, N]);
  const html = useMemo(() => katex.renderToString(`P(n):\\ ${p.menh_de}`, { throwOnError: false }), [p]);

  let thongBao = 'Bấm "Đẩy quân đầu" để xem chuỗi domino đổ tới đâu.';
  if (day) {
    const gay = ds.find((x) => !x.dung);
    if (!gay) thongBao = `Mọi quân từ ${n0} tới ${ds[ds.length - 1]!.n} đều đổ: P(n) đúng với các n này.`;
    else if (gay.n === n0) thongBao = `P(${n0}) sai: bước cơ sở hỏng nên không quân nào đổ, dù bước quy nạp có đúng.`;
    else thongBao = `Đổ tới quân ${gay.n - 1} rồi dừng vì P(${gay.n}) sai: bước "P(k) đúng ⇒ P(k+1) đúng" hỏng tại k = ${gay.n - 1}.`;
  }

  const w = 34;
  const width = Math.max(ds.length * w + 20, 200);
  return (
    <Demo
      title={tieu_de ?? 'Quy nạp: chuỗi domino'}
      controls={
        <>
          <Select label="Mệnh đề P(n)" value={id} options={Object.keys(PRESET_QUY_NAP).map((k) => ({ value: k, label: TEN[k] ?? k }))} onChange={doi} />
          <Slider label="Bắt đầu từ n₀" value={n0} min={1} max={8} step={1} onChange={(v) => (setN0(Math.round(v)), setDay(false))} />
          <Slider label="Tới n" value={N} min={4} max={45} step={1} onChange={(v) => (setN(Math.round(v)), setDay(false))} />
          <div class="tt-buttons">
            <button type="button" onClick={() => setDay(true)}>
              Đẩy quân đầu
            </button>
            <button type="button" onClick={() => setDay(false)}>
              Dựng lại
            </button>
          </div>
        </>
      }
      readout={
        <>
          <p data-testid="thong-bao" aria-live="polite">{thongBao}</p>
          <p class="tt-note">{p.ghi_chu}</p>
        </>
      }
    >
      <p class="ctrr-cong-thuc" dangerouslySetInnerHTML={{ __html: html }} />
      <div class="ctrr-scroll">
        <svg class="ctrr-svg ctrr-domino" viewBox={`0 0 ${width} 90`} style={{ minWidth: `${Math.min(width, 900)}px` }} role="img" aria-label="Dãy domino">
          <line x1="0" y1="70" x2={width} y2="70" class="nen" />
          {ds.map((x, i) => {
            const cx = 16 + i * w;
            const lop = `domino ${x.dung ? 'dung' : 'sai'} ${day && x.do ? 'do' : ''}`;
            return (
              <g key={x.n}>
                <rect class={lop} x={cx} y="22" width="10" height="48" rx="2" transform={day && x.do ? `rotate(62 ${cx + 10} 70)` : undefined} />
                <text x={cx + 5} y="86" text-anchor="middle">
                  {x.n}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <div class="ctrr-scroll">
        <table class="ctrr-bang">
          <thead>
            <tr>
              <th>n</th>
              {ds.slice(0, 12).map((x) => (
                <th key={x.n} class="bien">{x.n}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {p.so_sanh !== 'nguyen-to' ? (
              <>
                <tr>
                  <th>Vế trái</th>
                  {ds.slice(0, 12).map((x) => (
                    <td key={x.n}>{so(x.trai)}</td>
                  ))}
                </tr>
                <tr>
                  <th>Vế phải</th>
                  {ds.slice(0, 12).map((x) => (
                    <td key={x.n}>{so(x.phai)}</td>
                  ))}
                </tr>
              </>
            ) : (
              <tr>
                <th>n² + n + 41</th>
                {ds.slice(0, 12).map((x) => (
                  <td key={x.n}>{x.trai}</td>
                ))}
              </tr>
            )}
            <tr>
              <th>P(n)</th>
              {ds.slice(0, 12).map((x) => (
                <td key={x.n} class={x.dung ? 'dung' : 'sai'}>{x.dung ? 'đúng' : 'sai'}</td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </Demo>
  );
}
