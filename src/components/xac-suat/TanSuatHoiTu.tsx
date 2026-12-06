import { useMemo, useState } from 'preact/hooks';
import { Demo, Plot, Segment, Select, Label } from '../tuong-tac/core';
import { fmt } from '../../lib/math/format';
import { simulateBernoulli, runningMean } from '../../lib/xac-suat/mo-phong';
import Duong, { thin } from './Duong';
import './xac-suat.css';

const PHEP_THU = {
  'dong-xu': { ten: 'Tung đồng xu – biến cố "ra mặt ngửa"', p: 1 / 2, pText: '1/2' },
  'xuc-xac': { ten: 'Tung xúc xắc – biến cố "ra mặt 6"', p: 1 / 6, pText: '1/6' },
  'hai-xuc-xac': { ten: 'Tung hai xúc xắc – biến cố "tổng bằng 8"', p: 5 / 36, pText: '5/36' },
} as const;
type Loai = keyof typeof PHEP_THU;

/** Tần suất xuất hiện của một biến cố sau n lần thử, vẽ theo n: dao động mạnh lúc đầu rồi ổn định quanh xác suất. */
export default function TanSuatHoiTu({ hat_giong = 2026 }: { hat_giong?: number }) {
  const [loai, setLoai] = useState<Loai>('dong-xu');
  const [n, setN] = useState(0);
  const [seed, setSeed] = useState(hat_giong);
  const pt = PHEP_THU[loai];
  const freq = useMemo(() => runningMean(simulateBernoulli(seed, pt.p, n)), [seed, loai, n]);
  const last = freq[n - 1];
  const count = last === undefined ? 0 : Math.round(last * n);
  const xMax = Math.max(10, n);
  const pts = thin(freq.map((f, i) => [i + 1, f] as [number, number]));

  return (
    <Demo
      title="Tần suất tiến về xác suất"
      controls={
        <>
          <Select<Loai>
            label="Phép thử"
            value={loai}
            options={(Object.keys(PHEP_THU) as Loai[]).map((k) => ({ value: k, label: PHEP_THU[k].ten }))}
            onChange={(v) => {
              setLoai(v);
              setN(0);
            }}
          />
          <div class="xs-hang">
            {[10, 100, 1000].map((k) => (
              <button type="button" onClick={() => setN(Math.min(20000, n + k))}>
                Tung thêm {k}
              </button>
            ))}
            <button type="button" onClick={() => setN(0)}>
              Đặt lại
            </button>
            <button
              type="button"
              onClick={() => {
                setSeed(seed + 1);
                setN(0);
              }}
            >
              Lượt mô phỏng khác
            </button>
          </div>
        </>
      }
      readout={
        <p>
          n = {n}; số lần biến cố xảy ra: {count}; tần suất f = {n ? fmt(last!, 4) : '—'}; xác suất lý thuyết p = {pt.pText} ≈ {fmt(pt.p, 4)}
          {n > 0 && <> ; |f − p| = {fmt(Math.abs(last! - pt.p), 4)}</>}
        </p>
      }
      note="Đường ngang đứt nét là xác suất lý thuyết. Mỗi lượt mô phỏng dùng một hạt giống cố định nên bấm lại cho đúng dãy kết quả cũ."
    >
      <Plot x={[0, xMax * 1.02]} y={[-0.05, 1.05]} label={`Tần suất sau ${n} lần thử`} xLabel="n" yLabel="f">
        <Segment from={[0, pt.p]} to={[xMax * 1.02, pt.p]} tone="xau" dashed width={2} />
        <Label x={xMax * 0.9} y={pt.p + 0.05} text={`p = ${pt.pText}`} tone="xau" />
        <Duong pts={pts} />
      </Plot>
    </Demo>
  );
}
