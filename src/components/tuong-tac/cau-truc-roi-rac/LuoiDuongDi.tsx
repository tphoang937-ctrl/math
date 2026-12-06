import { useMemo, useState } from 'preact/hooks';
import { Demo, Slider, Toggle } from '../core';
import { bangDuongDi, toHop } from './lib/dem';

export interface LuoiDuongDiProps {
  /** số bước sang phải m */
  rong?: number;
  /** số bước lên n */
  cao?: number;
  tieu_de?: string;
}

type Diem = [number, number];
const bang = (a: Diem, b: Diem) => a[0] === b[0] && a[1] === b[1];

export default function LuoiDuongDi({ rong = 3, cao = 2, tieu_de }: LuoiDuongDiProps) {
  const [m, setM] = useState(rong);
  const [n, setN] = useState(cao);
  const [cheDoCam, setCheDoCam] = useState(false);
  const [qua, setQua] = useState<Diem | null>(null);
  const [cam, setCam] = useState<Diem[]>([]);
  const [duong, setDuong] = useState<string | null>(null);

  const b = useMemo(() => bangDuongDi(m, n, cam), [m, n, cam]);
  const tuQua = useMemo(() => {
    if (!qua) return null;
    const camDoi = cam.flatMap(([i, j]) => (i >= qua[0] && j >= qua[1] ? [[i - qua[0], j - qua[1]] as Diem] : []));
    return bangDuongDi(m - qua[0], n - qua[1], camDoi)[m - qua[0]]![n - qua[1]]!;
  }, [qua, cam, m, n]);
  const tong = b[m]![n]!;
  const tongQua = qua && tuQua !== null ? b[qua[0]]![qua[1]]! * tuQua : null;

  const doiKichThuoc = (mm: number, nn: number) => {
    setM(mm);
    setN(nn);
    setQua(null);
    setCam([]);
    setDuong(null);
  };
  const bam = (p: Diem) => {
    setDuong(null);
    if (cheDoCam) {
      if ((p[0] === 0 && p[1] === 0) || (p[0] === m && p[1] === n)) return;
      setCam(cam.some((c) => bang(c, p)) ? cam.filter((c) => !bang(c, p)) : [...cam, p]);
      if (qua && bang(qua, p)) setQua(null);
    } else {
      setQua(qua && bang(qua, p) ? null : p);
    }
  };
  /** Đường hợp lệ ngẫu nhiên (đều trên mọi đường thoả điều kiện): thử xáo trộn xâu bước. */
  const ngauNhien = () => {
    const goc = [...'→'.repeat(m), ...'↑'.repeat(n)];
    for (let lan = 0; lan < 2000; lan++) {
      const x = [...goc];
      for (let i = x.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [x[i], x[j]] = [x[j]!, x[i]!];
      }
      let p: Diem = [0, 0];
      let ok = true;
      let quaDiem = !qua || bang(qua, p);
      for (const s of x) {
        p = s === '→' ? [p[0] + 1, p[1]] : [p[0], p[1] + 1];
        if (cam.some((c) => bang(c, p))) ok = false;
        if (qua && bang(qua, p)) quaDiem = true;
      }
      if (ok && quaDiem) return setDuong(x.join(''));
    }
    setDuong('');
  };

  const o = 46;
  const le = 26;
  const W = le * 2 + m * o;
  const H = le * 2 + n * o;
  const X = (i: number) => le + i * o;
  const Y = (j: number) => H - le - j * o;
  const diemDuong: Diem[] = [];
  if (duong) {
    let p: Diem = [0, 0];
    diemDuong.push(p);
    for (const s of duong) {
      p = s === '→' ? [p[0] + 1, p[1]] : [p[0], p[1] + 1];
      diemDuong.push(p);
    }
  }

  return (
    <Demo
      title={tieu_de ?? 'Đường đi trên lưới: chỉ sang phải hoặc lên trên'}
      controls={
        <>
          <Slider label="Số bước sang phải m" value={m} min={1} max={6} step={1} onChange={(v) => doiKichThuoc(v, n)} format={String} />
          <Slider label="Số bước lên n" value={n} min={1} max={5} step={1} onChange={(v) => doiKichThuoc(m, v)} format={String} />
          <Toggle label="Cấm điểm (bấm nút lưới để cấm hoặc bỏ cấm)" checked={cheDoCam} onChange={setCheDoCam} />
          <div class="tt-buttons">
            <button type="button" onClick={ngauNhien}>
              Đường ngẫu nhiên
            </button>
            <button type="button" onClick={() => (setQua(null), setCam([]), setDuong(null))}>
              Xoá điểm qua và điểm cấm
            </button>
          </div>
        </>
      }
      readout={
        <>
          <p data-testid="so-duong">
            {tongQua !== null && qua ? (
              <>
                Số đường đi qua điểm ({qua[0]}, {qua[1]}): (số đường tới điểm đó) × (số đường từ điểm đó tới đích) = {b[qua[0]]![qua[1]]} × {tuQua} ={' '}
                <strong>{tongQua}</strong>.
              </>
            ) : (
              <>
                Số đường đi từ gốc tới đích: <strong>{tong}</strong>
                {cam.length === 0 ? `, đúng bằng C(${m + n}, ${n}) = ${toHop(m + n, n)}: chọn ${n} trong ${m + n} bước là bước lên.` : ' (đã trừ các đường qua điểm cấm).'}
              </>
            )}
          </p>
          <p data-testid="xau">
            {duong === null
              ? 'Bấm "Đường ngẫu nhiên" để xem một đường đi và xâu bước của nó.'
              : duong === ''
                ? 'Không có đường nào thoả điều kiện.'
                : `Xâu bước: ${duong}`}
          </p>
        </>
      }
      note="Số trong mỗi nút là số đường đi từ gốc tới nút đó: bằng tổng hai số ở nút bên trái và nút bên dưới (hằng đẳng thức Pascal). Bấm một nút để bắt buộc đi qua nó; bật chế độ cấm để chặn nút."
    >
      <svg class="ctrr-svg dem-luoi" viewBox={`0 0 ${W} ${H}`} style={{ maxWidth: `${Math.min(460, W * 1.3)}px`, margin: '0 auto' }}>
        {Array.from({ length: n + 1 }, (_, j) => (
          <line key={`h${j}`} x1={X(0)} y1={Y(j)} x2={X(m)} y2={Y(j)} class="ke" />
        ))}
        {Array.from({ length: m + 1 }, (_, i) => (
          <line key={`v${i}`} x1={X(i)} y1={Y(0)} x2={X(i)} y2={Y(n)} class="ke" />
        ))}
        {diemDuong.length > 1 && <polyline points={diemDuong.map(([i, j]) => `${X(i)},${Y(j)}`).join(' ')} class="duong" />}
        {Array.from({ length: m + 1 }, (_, i) =>
          Array.from({ length: n + 1 }, (_, j) => {
            const p: Diem = [i, j];
            const laCam = cam.some((c) => bang(c, p));
            const laQua = qua !== null && bang(qua, p);
            const dau = i === 0 && j === 0;
            const cuoi = i === m && j === n;
            return (
              <g
                key={`${i},${j}`}
                data-o={`${i},${j}`}
                role="button"
                tabIndex={0}
                aria-label={`Nút (${i}, ${j}): ${b[i]![j]} đường${laCam ? ', bị cấm' : ''}${laQua ? ', bắt buộc đi qua' : ''}`}
                class={`nut-luoi ${laCam ? 'cam' : ''} ${laQua ? 'qua' : ''} ${dau || cuoi ? 'mut' : ''}`}
                onClick={() => bam(p)}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), bam(p))}
              >
                <circle cx={X(i)} cy={Y(j)} r="14" />
                <text x={X(i)} y={Y(j) + 4} text-anchor="middle">
                  {laCam ? '×' : b[i]![j]}
                </text>
              </g>
            );
          }),
        )}
      </svg>
    </Demo>
  );
}
