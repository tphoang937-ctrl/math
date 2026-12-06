import { useState } from 'preact/hooks';
import { Arrow, Demo, DraggablePoint, Label, Plot, Point, Segment, Select, Slider, clamp } from '../../core';
import { triRieng2 } from '../lib/tri-rieng';
import { diem, so } from './chung/chu';

type V2 = [number, number];
type M2 = [[number, number], [number, number]];
export type MauLuyThua = 'markov' | 'tang-giam' | 'dao-dau';

export interface LuyThuaMaTranProps {
  mau?: MauLuyThua;
}

const MAU: Record<MauLuyThua, { ten: string; A: M2; x0: V2; R: number; buoc: number; ghiChu: string }> = {
  markov: {
    ten: 'Chuỗi Markov (0,8 0,3; 0,2 0,7)',
    A: [[0.8, 0.3], [0.2, 0.7]],
    x0: [1, 0],
    R: 1.5,
    buoc: 0.1,
    ghiChu: 'λ₁ = 1, |λ₂| < 1: thành phần theo v₂ tắt dần, xₖ tiến về c₁v₁, phân phối dừng của chuỗi Markov.',
  },
  'tang-giam': {
    ten: 'Một hướng giãn, một hướng co (1,25 0,75; 0,75 1,25)',
    A: [[1.25, 0.75], [0.75, 1.25]],
    x0: [1, -0.5],
    R: 6,
    buoc: 0.5,
    ghiChu: 'λ₁ = 2 > 1 > λ₂ = 0,5: thành phần theo v₁ nhân đôi mỗi bước, thành phần theo v₂ giảm một nửa; hướng của xₖ tiến về v₁.',
  },
  'dao-dau': {
    ten: 'Trị riêng âm (0,5 1; 1 0,5)',
    A: [[0.5, 1], [1, 0.5]],
    x0: [1.5, 0.5],
    R: 6,
    buoc: 0.5,
    ghiChu: 'λ₂ = −0,5 < 0: thành phần theo v₂ đổi dấu mỗi bước nên xₖ đi zíc zắc quanh đường span{v₁}.',
  },
};

const ap = (A: M2, v: V2): V2 => [A[0][0] * v[0] + A[0][1] * v[1], A[1][0] * v[0] + A[1][1] * v[1]];
const tron = (x: number, n = 2) => Math.round(x * 10 ** n) / 10 ** n + 0;
const chiSoDuoi = ['₁', '₂'];
const mu = (n: number) => String(n).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]!);

/**
 * Luỹ thừa ma trận qua chéo hoá: x₀ = c₁v₁ + c₂v₂ ⇒ Aᵏx₀ = c₁λ₁ᵏv₁ + c₂λ₂ᵏv₂.
 * Quỹ đạo x₀, Ax₀, A²x₀, … và hai phương riêng; trị riêng trội quyết định hướng dài hạn.
 */
export default function LuyThuaMaTran({ mau: mau0 = 'markov' }: LuyThuaMaTranProps) {
  const [mau, setMau] = useState<MauLuyThua>(mau0);
  const info = MAU[mau];
  const [x0, setX0] = useState<V2>(info.x0);
  const [k, setK] = useState(0);
  const A = info.A;

  // vectơ riêng chuẩn hoá cho dễ đọc: thành phần có trị tuyệt đối lớn nhất bằng 1
  const ds = triRieng2(A).map((t) => {
    const m = Math.abs(t.vecto[0]) >= Math.abs(t.vecto[1]) ? t.vecto[0] : t.vecto[1];
    return { l: t.gia_tri, v: [t.vecto[0] / m + 0, t.vecto[1] / m + 0] as V2 };
  });
  const [e1, e2] = ds as [{ l: number; v: V2 }, { l: number; v: V2 }];
  const det = e1.v[0] * e2.v[1] - e1.v[1] * e2.v[0];
  const c1 = (x0[0] * e2.v[1] - x0[1] * e2.v[0]) / det;
  const c2 = (e1.v[0] * x0[1] - e1.v[1] * x0[0]) / det;

  const quyDao: V2[] = [x0];
  for (let i = 1; i <= k; i++) quyDao.push(ap(A, quyDao[i - 1]!));
  const xk = quyDao[k]!;
  const p1: V2 = [c1 * e1.l ** k * e1.v[0], c1 * e1.l ** k * e1.v[1]];
  const p2: V2 = [c2 * e2.l ** k * e2.v[0], c2 * e2.l ** k * e2.v[1]];
  const R = info.R;
  const xa = (R * 4) / 3;
  const trongKhung = (p: V2) => Math.abs(p[0]) <= 3 * xa && Math.abs(p[1]) <= 3 * R;
  const vTex = (v: V2) => diem(v.map((x) => tron(x)));

  return (
    <Demo
      title="Luỹ thừa ma trận nhìn qua vectơ riêng"
      controls={
        <>
          <Select
            label="Ma trận A"
            value={mau}
            options={(Object.keys(MAU) as MauLuyThua[]).map((x) => ({ value: x, label: MAU[x].ten }))}
            onChange={(m) => {
              setMau(m);
              setX0(MAU[m].x0);
              setK(0);
            }}
          />
          <Slider label="Số lần nhân k" value={k} min={0} max={10} step={1} onChange={setK} />
        </>
      }
      readout={
        <div>
          <p>
            {ds.map((t, i) => (
              <span key={i}>
                λ{chiSoDuoi[i]} = {so(tron(t.l))}, v{chiSoDuoi[i]} = {vTex(t.v)}
                {i === 0 ? '; ' : '.'}
              </span>
            ))}
          </p>
          <p>
            x₀ = c₁v₁ + c₂v₂ với c₁ = {so(tron(c1))}, c₂ = {so(tron(c2))}.
          </p>
          <p data-xk={xk.map((x) => tron(x, 4)).join(',')}>
            A{k === 1 ? '' : <sup>{k}</sup>}x₀ = c₁·({so(tron(e1.l))})<sup>{k}</sup>·v₁ + c₂·({so(tron(e2.l))})<sup>{k}</sup>·v₂ = {vTex(p1)} + {vTex(p2)} ={' '}
            <strong>{vTex(xk)}</strong>.
          </p>
          <p>{info.ghiChu}</p>
        </div>
      }
      note="Kéo x₀. Hai đường đứt là hai phương riêng. Các chấm nối nhau là x₀, Ax₀, A²x₀, …; mũi tên mảnh là hai thành phần c₁λ₁ᵏv₁ và c₂λ₂ᵏv₂ của Aᵏx₀. Tăng k và theo dõi thành phần nào lấn át."
    >
      <Plot x={[-xa, xa]} y={[-R, R]} width={600} height={450} label={`Quỹ đạo Aᵏx₀ với A là ${info.ten}`}>
        {ds.map((t, i) => (
          <Segment key={i} from={[-4 * xa * t.v[0], -4 * xa * t.v[1]]} to={[4 * xa * t.v[0], 4 * xa * t.v[1]]} tone={i === 0 ? 'tot' : 'phu'} width={1.5} dashed />
        ))}
        {quyDao.slice(1).map((p, i) => (trongKhung(p) && trongKhung(quyDao[i]!) ? <Segment key={`q${i}`} from={quyDao[i]!} to={p} tone="nhat" width={1.2} /> : null))}
        {quyDao.map((p, i) => (trongKhung(p) ? <Point key={`d${i}`} x={p[0]} y={p[1]} r={3} tone="nhat" /> : null))}
        {trongKhung(p1) && <Arrow to={p1} tone="tot" width={1.5} />}
        {trongKhung(p2) && <Arrow from={p1} to={xk} tone="phu" width={1.5} />}
        {trongKhung(xk) && <Arrow to={xk} tone="nhan" />}
        {trongKhung(xk) && <Label x={xk[0] + 0.05 * R} y={xk[1] + 0.06 * R} text={k === 0 ? 'x₀' : `A${k === 1 ? '' : mu(k)}x₀`} tone="nhan" />}
        <Label x={e1.v[0] * R * 0.9} y={e1.v[1] * R * 0.9 + 0.05 * R} text="span{v₁}" tone="tot" />
        <Label x={e2.v[0] * R * 0.9} y={e2.v[1] * R * 0.9 + 0.05 * R} text="span{v₂}" tone="phu" />
        <DraggablePoint
          x={x0[0]}
          y={x0[1]}
          label="Điểm đầu x₀"
          tone="chinh"
          step={info.buoc}
          constrain={(x, y) => [clamp(Math.round(x / info.buoc) * info.buoc, -xa, xa), clamp(Math.round(y / info.buoc) * info.buoc, -R, R)]}
          onChange={(x, y) => setX0([tron(x), tron(y)])}
        />
      </Plot>
    </Demo>
  );
}
