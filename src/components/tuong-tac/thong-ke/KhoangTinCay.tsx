import { useMemo, useState } from 'preact/hooks';
import { Demo, Plot, Segment, Point, Label, Slider, Toggle, Tex } from '../core';
import { fmt } from '../../../lib/math/format';
import { khoangTrungBinh, moPhongKhoang } from './lib/uoc-luong';
import './thong-ke.css';

const tex = (v: number, d = 3) => fmt(v, d).replace(',', '{,}').replace('−', '-');

export interface KhoangTinCayProps {
  che_do?: 'cong-thuc' | 'mo-phong';
  xbar?: number;
  s?: number;
  n?: number;
  do_tin_cay?: number;
  /** chế độ mô phỏng: tổng thể N(μ; σ²) */
  mu?: number;
  sigma?: number;
  hat_giong?: number;
}

function CongThuc({ xbar: x0 = 44.2, s: s0 = 22.749, n: n0 = 100, do_tin_cay: c0 = 0.95 }: KhoangTinCayProps) {
  const [n, setN] = useState(n0);
  const [s, setS] = useState(s0);
  const [c, setC] = useState(c0);
  const [bietSigma, setBiet] = useState(false);
  const k = khoangTrungBinh(bietSigma ? { xbar: x0, sigma: s, n, doTinCay: c } : { xbar: x0, s, n, doTinCay: c });
  const r = s0 * 1.2;
  const ky = bietSigma ? `z_{${tex((1 - c) / 2, 4)}}` : `t_{${tex((1 - c) / 2, 4)};\\,${n - 1}}`;
  return (
    <Demo
      title="Khoảng tin cậy cho trung bình: độ rộng phụ thuộc gì?"
      controls={
        <>
          <Slider label="Cỡ mẫu n" value={n} min={2} max={400} step={1} onChange={(v) => setN(Math.round(v))} />
          <Slider label={bietSigma ? 'σ (đã biết)' : 'Độ lệch chuẩn mẫu S'} value={s} min={s0 / 5} max={s0 * 2} step={s0 / 100} onChange={setS} format={(v) => fmt(v, 3)} />
          <Slider label="Độ tin cậy 1 − α" value={c} min={0.8} max={0.999} step={0.001} onChange={setC} format={(v) => fmt(v, 3)} />
          <Toggle label="Đã biết σ (dùng z thay cho t)" checked={bietSigma} onChange={setBiet} />
        </>
      }
      readout={
        <>
          <p>
            <Tex tex={`\\bar x \\pm ${ky}\\cdot\\frac{${bietSigma ? '\\sigma' : 'S'}}{\\sqrt n} = ${tex(x0)} \\pm ${tex(k.toiHan)}\\cdot\\frac{${tex(s)}}{\\sqrt{${n}}} = ${tex(x0)} \\pm ${tex(k.epsilon)}`} />
          </p>
          <p class="tk-so">
            <strong>
              Khoảng tin cậy {fmt(100 * c, 1)}%: ({fmt(k.duoi, 3)}; {fmt(k.tren, 3)})
            </strong>{' '}
            · sai số chuẩn SE = {fmt(k.se, 4)} · độ rộng = {fmt(2 * k.epsilon, 3)}
          </p>
        </>
      }
      note="Khoảng rộng ra khi tăng độ tin cậy hoặc khi dữ liệu phân tán hơn (S lớn); hẹp lại theo 1/√n khi tăng cỡ mẫu. Với n nhỏ, t lớn hơn z rõ rệt nên khoảng t rộng hơn khoảng z."
    >
      <Plot x={[x0 - r, x0 + r]} y={[-1, 1]} width={560} height={110} label="Khoảng tin cậy trên trục số" xLabel="μ" yLabel="" grid={false}>
        <Segment from={[Math.max(k.duoi, x0 - r), 0]} to={[Math.min(k.tren, x0 + r), 0]} tone="chinh" width={6} />
        <Point x={x0} y={0} tone="xau" r={5} />
        <Label x={x0} y={0.45} text="x̄" anchor="middle" tone="xau" />
      </Plot>
    </Demo>
  );
}

function MoPhong({ mu = 50, sigma = 10, n: n0 = 20, do_tin_cay: c0 = 0.95, hat_giong = 1 }: KhoangTinCayProps) {
  const [n, setN] = useState(n0);
  const [c, setC] = useState(c0);
  const [luot, setLuot] = useState(0);
  const ks = useMemo(() => moPhongKhoang({ mu, sigma, n, soKhoang: 100, doTinCay: c, seed: hat_giong + luot }), [n, c, luot]);
  const trung = ks.filter((k) => k.trung).length;
  const r = 3.2 * sigma;
  return (
    <Demo
      title="Ý nghĩa của độ tin cậy: 100 khoảng tin cậy từ 100 mẫu"
      controls={
        <>
          <Slider label="Cỡ mẫu n" value={n} min={3} max={100} step={1} onChange={(v) => setN(Math.round(v))} />
          <Slider label="Độ tin cậy 1 − α" value={c} min={0.5} max={0.99} step={0.01} onChange={setC} format={(v) => fmt(v, 2)} />
          <div class="tk-hang">
            <button type="button" onClick={() => setLuot((l) => l + 1)}>
              Mô phỏng 100 mẫu khác
            </button>
          </div>
        </>
      }
      readout={
        <p>
          <strong>{trung}/100 khoảng chứa μ</strong> = {fmt(mu)} (kỳ vọng khoảng {fmt(100 * c, 0)}); {100 - trung} khoảng trượt (tô đỏ).
        </p>
      }
      note="Mỗi đoạn ngang là khoảng tin cậy t tính từ một mẫu cỡ n lấy từ N(μ; σ²); đường dọc là μ thật. μ cố định, khoảng mới là thứ ngẫu nhiên: độ tin cậy 95% nghĩa là khoảng 95% số khoảng dựng theo cách này chứa μ, không phải 'μ nằm trong khoảng này với xác suất 95%'."
    >
      <Plot x={[mu - r, mu + r]} y={[0, 101]} width={560} height={360} label="100 khoảng tin cậy" xLabel="" yLabel="" grid={false}>
        {ks.map((k, i) => (
          <Segment key={i} from={[Math.max(k.duoi, mu - r), i + 1]} to={[Math.min(k.tren, mu + r), i + 1]} tone={k.trung ? 'chinh' : 'xau'} width={k.trung ? 1.5 : 2.5} />
        ))}
        <Segment from={[mu, 0]} to={[mu, 101]} tone="tot" />
      </Plot>
    </Demo>
  );
}

/** Khoảng tin cậy cho trung bình: chế độ thay số theo công thức, hoặc mô phỏng 100 khoảng. */
export default function KhoangTinCay(p: KhoangTinCayProps) {
  return p.che_do === 'mo-phong' ? <MoPhong {...p} /> : <CongThuc {...p} />;
}
