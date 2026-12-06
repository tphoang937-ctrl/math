import { useMemo, useState } from 'preact/hooks';
import { Demo, Select, Slider, Toggle } from '../core';
import { cayLuaChon, giaiThua } from './lib/dem';

export interface CayLuaChonProps {
  /** số nhánh của từng bước (các bước độc lập: quy tắc nhân) */
  cac_buoc?: number[];
  /** nếu có: chọn lần lượt không lặp từ tập gồm khong_lap phần tử (chỉnh hợp) */
  khong_lap?: number;
  so_buoc?: number;
  tieu_de?: string;
}

const CHU = 'ABCDEF';
const TOI_DA_VE = 60;

export default function CayLuaChon({ cac_buoc = [3, 2], khong_lap, so_buoc = 2, tieu_de }: CayLuaChonProps) {
  const [kieu, setKieu] = useState<'tu-do' | 'khong-lap'>(khong_lap !== undefined ? 'khong-lap' : 'tu-do');
  const [buoc, setBuoc] = useState<number[]>(cac_buoc);
  const [n, setN] = useState(khong_lap ?? 4);
  const [k, setK] = useState(Math.min(so_buoc, khong_lap ?? 4));
  const [gop, setGop] = useState(false);
  const [chon, setChon] = useState<number | null>(null);

  const la = useMemo(
    () => (kieu === 'tu-do' ? cayLuaChon({ cac_buoc: buoc }) : cayLuaChon({ khong_lap: n, so_buoc: k })),
    [kieu, buoc, n, k],
  );
  const nhan = (d: number, v: number) => (kieu === 'tu-do' ? String(v + 1) : CHU[v]!);
  const bo = (t: number[]) => `(${t.map((v, d) => nhan(d, v)).join(', ')})`;
  const tapCua = (t: number[]) => `{${[...t].sort((a, b) => a - b).map((v) => CHU[v]).join(', ')}}`;
  const thuaSo = kieu === 'tu-do' ? buoc : Array.from({ length: k }, (_, i) => n - i);
  const N = la.length;
  const coGop = kieu === 'khong-lap' && gop;
  const laChon = chon !== null ? la[chon] : undefined;
  const cungTap = (t: number[]) => coGop && laChon !== undefined && tapCua(t) === tapCua(laChon);

  const doiKieu = (v: 'tu-do' | 'khong-lap') => (setKieu(v), setChon(null));
  const doiBuoc = (i: number, v: number) => (setBuoc(buoc.map((b, j) => (j === i ? v : b))), setChon(null));
  const doiSoBuoc = (s: number) => {
    setBuoc(Array.from({ length: s }, (_, i) => buoc[i] ?? 2));
    setChon(null);
  };

  // bố cục: gốc bên trái, mỗi bước một cột, lá xếp dọc bên phải
  const soCot = thuaSo.length;
  const W = 380;
  const dong = 20;
  const H = Math.max(N, 1) * dong + 20;
  const xCot = (d: number) => 22 + (d * (W - (coGop ? 150 : 110))) / Math.max(soCot, 1);
  const yLa = (i: number) => 18 + i * dong;
  const nut = new Map<string, { d: number; y: number[]; v: number; cha: string }>();
  la.forEach((t, i) => {
    for (let d = 0; d <= t.length; d++) {
      const key = t.slice(0, d).join(',');
      const e = nut.get(key) ?? { d, y: [], v: t[d - 1] ?? -1, cha: t.slice(0, d - 1).join(',') };
      e.y.push(yLa(i));
      nut.set(key, e);
    }
  });
  const yNut = (key: string) => {
    const e = nut.get(key)!;
    return (Math.min(...e.y) + Math.max(...e.y)) / 2;
  };
  const trenDuong = (key: string) => laChon !== undefined && laChon.slice(0, key ? key.split(',').length : 0).join(',') === key;

  return (
    <Demo
      title={tieu_de ?? 'Cây lựa chọn: mỗi lá là một cách làm'}
      controls={
        <>
          <Select
            label="Kiểu lựa chọn"
            value={kieu}
            onChange={doiKieu}
            options={[
              { value: 'tu-do', label: 'Các bước độc lập (quy tắc nhân)' },
              { value: 'khong-lap', label: 'Chọn lần lượt, không lặp (chỉnh hợp)' },
            ]}
          />
          {kieu === 'tu-do' ? (
            <>
              <Slider label="Số bước" value={buoc.length} min={1} max={4} step={1} onChange={doiSoBuoc} format={String} />
              {buoc.map((b, i) => (
                <Slider key={i} label={`Số cách ở bước ${i + 1}`} value={b} min={1} max={4} step={1} onChange={(v) => doiBuoc(i, v)} format={String} />
              ))}
            </>
          ) : (
            <>
              <Slider label="Số phần tử n" value={n} min={2} max={5} step={1} onChange={(v) => (setN(v), setK(Math.min(k, v)), setChon(null))} format={String} />
              <Slider label="Số lần chọn k" value={k} min={1} max={n} step={1} onChange={(v) => (setK(v), setChon(null))} format={String} />
              <Toggle label="Gộp các bộ cùng tập (bỏ thứ tự)" checked={gop} onChange={setGop} />
            </>
          )}
        </>
      }
      readout={
        <>
          <p data-testid="so-la">
            Số lá = {thuaSo.join(' × ')} = <strong>{N}</strong>
            {kieu === 'tu-do' ? ' (quy tắc nhân).' : ` = A(${n}, ${k}) (chỉnh hợp chập ${k} của ${n}).`}
          </p>
          {coGop && (
            <p data-testid="gop">
              Mỗi tập {k} phần tử xuất hiện ở đúng {k}! = {giaiThua(k)} lá (mọi thứ tự của nó), nên số tập là {N} : {k}! = <strong>{N / giaiThua(k)}</strong> = C({n},{' '}
              {k}).
            </p>
          )}
          <p data-testid="bo-chon">
            {laChon !== undefined
              ? `Lá đang chọn ứng với bộ ${bo(laChon)}${coGop ? `, thuộc tập ${tapCua(laChon)}` : ''}.`
              : 'Bấm một lá để xem bộ lựa chọn của nó.'}
          </p>
        </>
      }
      note="Đổi số bước, số cách ở mỗi bước và đếm lá. Ở chế độ không lặp, số nhánh giảm dần một sau mỗi bước vì phần tử đã chọn không được chọn lại."
    >
      {N > TOI_DA_VE ? (
        <p class="dem-ghi-chu">Cây có {N} lá, quá nhiều để vẽ; hãy giảm số bước hoặc số cách. Công thức vẫn đúng: số lá là tích số nhánh.</p>
      ) : (
        <svg class="ctrr-svg dem-cay" viewBox={`0 0 ${W} ${H}`} style={{ maxWidth: '460px', margin: '0 auto' }}>
          {[...nut.entries()]
            .filter(([key]) => key !== '')
            .map(([key, e]) => (
              <g key={`c${key}`}>
                <line x1={xCot(e.d - 1)} y1={yNut(e.cha)} x2={xCot(e.d)} y2={yNut(key)} class={`canh ${trenDuong(key) ? 'chon' : ''}`} />
                <text x={xCot(e.d) - 4} y={yNut(key) - 4} text-anchor="end" class="nhan-canh">
                  {nhan(e.d - 1, e.v)}
                </text>
              </g>
            ))}
          <circle cx={xCot(0)} cy={yNut('')} r="5" class="goc" />
          {la.map((t, i) => (
            <g
              key={i}
              data-la={i}
              role="button"
              tabIndex={0}
              aria-label={`Lá ${bo(t)}`}
              aria-pressed={chon === i}
              class={`la ${chon === i ? 'chon' : ''} ${cungTap(t) ? 'cung-tap' : ''}`}
              onClick={() => setChon(chon === i ? null : i)}
              onKeyDown={(ev) => (ev.key === 'Enter' || ev.key === ' ') && (ev.preventDefault(), setChon(chon === i ? null : i))}
            >
              <rect x={xCot(soCot) + 2} y={yLa(i) - 9} width={coGop ? 136 : 96} height="18" rx="4" />
              <text x={xCot(soCot) + 8} y={yLa(i) + 5}>
                {bo(t)}
                {coGop ? `  ${tapCua(t)}` : ''}
              </text>
            </g>
          ))}
        </svg>
      )}
    </Demo>
  );
}
