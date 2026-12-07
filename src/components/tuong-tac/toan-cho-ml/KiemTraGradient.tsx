/**
 * Kiểm tra gradient bằng sai phân: gradient giải tích (mũi tên liền) và gradient sai phân (nét đứt)
 * trên bản đồ đường mức; đồ thị sai số tương đối theo h cho sai phân tiến (O(h)) và trung tâm (O(h²)),
 * cùng vùng h quá nhỏ nơi sai số làm tròn lấn át.
 */
import { useMemo, useState } from 'preact/hooks';
import { Arrow, Demo, DraggablePoint, FunctionGraph, Plot, Point, Segment, Select, Slider, Tex, clamp } from '../core';
import BanDoDuongMuc from '../giai-tich-2/BanDoDuongMuc';
import { luoiMat } from '../giai-tich-2/lib/mat-cong';
import { HAM_MAU, saiPhanTien, saiPhanTrungTam, saiSoTuongDoi } from './lib/gradient-so';
import { so } from './lib/chu';

type Cach = 'tien' | 'trung-tam';

export interface KiemTraGradientProps {
  ham?: string;
  x?: [number, number];
}

const soMu = (v: number) => (v === 0 ? '0' : v.toExponential(1).replace('.', ',').replace('e', '·10^').replace('-', '−'));

export default function KiemTraGradient({ ham: h0 = 'bac-hai', x: x0 = [1, 0.5] }: KiemTraGradientProps) {
  const [ham, setHam] = useState(HAM_MAU[h0] ? h0 : 'bac-hai');
  const [x, setX] = useState<[number, number]>(x0);
  const [logH, setLogH] = useState(-5);
  const [cach, setCach] = useState<Cach>('trung-tam');
  const H = HAM_MAU[ham];
  const h = 10 ** logH;
  const g = H.grad(x);
  const sp = cach === 'tien' ? saiPhanTien(H.f, x, h) : saiPhanTrungTam(H.f, x, h);
  const e = saiSoTuongDoi(sp, g);
  // tại điểm dừng (‖g‖ ≈ 0) sai số tương đối không có nghĩa: dùng sai số tuyệt đối
  const diemDung = Math.hypot(g[0], g[1]) < 1e-9;
  const eTuyetDoi = Math.hypot(sp[0] - g[0], sp[1] - g[1]);
  const khongCatCut = H.bac === 1 || (H.bac === 2 && cach === 'trung-tam');

  const luoi = useMemo(() => luoiMat((a, b) => H.f([a, b]), H.x, H.y, 60), [ham]);
  const chuanG = Math.hypot(g[0], g[1]);
  const k = chuanG > 0 ? Math.min(1, 1.3 / chuanG) : 1;
  const dau = (v: number[]): [number, number] => [x[0] + k * v[0], x[1] + k * v[1]];

  const loi = (cachVe: Cach) => (t: number) => {
    const hh = 10 ** t;
    const s = cachVe === 'tien' ? saiPhanTien(H.f, x, hh) : saiPhanTrungTam(H.f, x, hh);
    const r = saiSoTuongDoi(s, g);
    return Math.log10(Math.max(r, 1e-17));
  };
  const loiTien = useMemo(() => loi('tien'), [ham, x[0], x[1]]);
  const loiTT = useMemo(() => loi('trung-tam'), [ham, x[0], x[1]]);
  const rang = (a: number, b: number): [number, number] => [clamp(a, H.x[0], H.x[1]), clamp(b, H.y[0], H.y[1])];

  return (
    <Demo
      title="Kiểm tra gradient bằng sai phân"
      controls={
        <>
          <Select
            label="Hàm"
            value={ham}
            options={Object.entries(HAM_MAU).map(([value, m]) => ({ value, label: m.ten }))}
            onChange={(v) => {
              setHam(v);
              setX(rang(x[0], x[1]));
            }}
          />
          <Select
            label="Cách sai phân"
            value={cach}
            options={[
              { value: 'trung-tam', label: 'trung tâm: (f(x + he) − f(x − he)) / 2h' },
              { value: 'tien', label: 'tiến: (f(x + he) − f(x)) / h' },
            ]}
            onChange={setCach}
          />
          <Slider label="log₁₀ h" value={logH} min={-14} max={0} step={0.25} onChange={setLogH} format={(v) => so(v)} />
        </>
      }
      readout={
        <div>
          <p>
            <Tex tex={H.tex} />, &nbsp; <Tex tex={H.gradTex} />
          </p>
          <p data-grad={JSON.stringify(g.map((t) => Math.round(t * 1e9) / 1e9))}>
            Tại x = ({so(x[0])}; {so(x[1])}): gradient giải tích ({so(g[0], 4)}; {so(g[1], 4)}), gradient sai phân với h = {soMu(h)}: ({so(sp[0], 4)}; {so(sp[1], 4)}).
          </p>
          <p data-sai-so={String(e)}>
            {diemDung ? (
              <>
                x là điểm dừng (gradient bằng 0) nên sai số tương đối không có nghĩa; sai số tuyệt đối ‖g_sp − g‖ = <strong>{soMu(eTuyetDoi)}</strong>
                {cach === 'tien' ? ' (sai phân tiến lệch cỡ h, đúng như định lý sai số).' : '.'}
              </>
            ) : (
              <>
                Sai số tương đối ‖g_sp − g‖ / ‖g‖ = <strong>{soMu(e)}</strong>
                {e < 1e-6 ? ' – gradient đúng.' : e < 1e-3 ? ' – chấp nhận được.' : ' – lệch rõ: hoặc h chưa hợp lý, hoặc gradient viết sai.'}
              </>
            )}
          </p>
          {khongCatCut && (
            <p>
              {H.bac === 1
                ? 'Hàm tuyến tính: cả hai cách sai phân không có sai số cắt cụt (đạo hàm cấp hai bằng 0), chỉ còn sai số làm tròn, nên đường sai số không có đoạn dốc đi xuống.'
                : 'Hàm bậc hai: sai phân trung tâm không có sai số cắt cụt (đạo hàm cấp ba bằng 0), chỉ còn sai số làm tròn. Muốn thấy độ dốc 2, chọn hàm log-sum-exp.'}
            </p>
          )}
        </div>
      }
      note="Kéo điểm x trên bản đồ đường mức: mũi tên liền là gradient giải tích (vuông góc với đường mức), chấm cuối nét đứt là gradient sai phân. Trên đồ thị phải: giảm h thì sai số giảm theo đường thẳng (độ dốc 1 với sai phân tiến, 2 với trung tâm) cho tới khi sai số làm tròn của số thực máy tính lấn át và đường đi lên lại."
    >
      <div class="ml-hai-cot">
        <BanDoDuongMuc luoi={luoi} x={H.x} y={H.y} z={[luoi.zMin, luoi.zMax]} soMuc={12} nhan="Đường mức và hai gradient">
          <Arrow from={x} to={dau(g)} tone="chinh" width={3} />
          <Segment from={x} to={dau(sp)} tone="xau" dashed width={2} />
          <Point x={dau(sp)[0]} y={dau(sp)[1]} r={4} tone="xau" hollow />
          <DraggablePoint x={x[0]} y={x[1]} label="Điểm x" tone="nhan" step={0.1} constrain={rang} onChange={(a, b) => setX([a, b])} />
        </BanDoDuongMuc>
        <Plot x={[-14, 0]} y={[-16, 1]} width={360} height={300} xLabel="log₁₀ h" yLabel="log₁₀ sai số" label="Sai số tương đối của sai phân theo h">
          <FunctionGraph f={loiTien} tone="phu" width={2} samples={300} />
          <FunctionGraph f={loiTT} tone="chinh" width={2} samples={300} />
          <Point x={logH} y={Math.log10(Math.max(e, 1e-17))} r={5} tone="nhan" />
        </Plot>
      </div>
    </Demo>
  );
}
