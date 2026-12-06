import { useMemo, useState } from 'preact/hooks';
import { Plot, Segment, Point, Slider, Demo } from '../core';
import { fmt } from '../../../lib/math/format';
import { doDaiHop, lietKeHuuTi } from './lib/do-do';

/**
 * Phủ N số hữu tỉ đầu tiên của [0; 1] (theo một cách liệt kê) bằng các khoảng: số thứ i được phủ bởi khoảng dài ε/2ⁱ.
 * Tổng độ dài < ε dù các số hữu tỉ dày đặc: độ đo ngoài của Q ∩ [0; 1] bằng 0.
 */
export default function PhuHuuTi() {
  const [eps, setEps] = useState(0.3);
  const [N, setN] = useState(12);
  const q = useMemo(() => lietKeHuuTi(N), [N]);
  const I = q.map((x, i): [number, number] => [x - eps / 2 ** (i + 2), x + eps / 2 ** (i + 2)]);
  const tong = eps * (1 - 2 ** -N);
  const hop = doDaiHop(I);

  return (
    <Demo
      title="Phủ các số hữu tỉ bằng khoảng có tổng độ dài nhỏ tuỳ ý"
      controls={
        <>
          <Slider label="ε (tổng độ dài cho phép)" value={eps} min={0.02} max={0.6} step={0.01} onChange={setEps} />
          <Slider label="Số điểm hữu tỉ N" value={N} min={1} max={60} step={1} onChange={(v) => setN(Math.round(v))} format={(v) => String(Math.round(v))} />
        </>
      }
      readout={
        <>
          <p>
            Tổng độ dài các khoảng phủ: ε/2 + ε/4 + … + ε/2<sup>{N}</sup> = {fmt(tong, 4)} ≤ ε = {fmt(eps, 3)}.
          </p>
          <p>Độ dài thật của hợp (các khoảng chồng nhau được gộp): {fmt(hop, 4)}.</p>
        </>
      }
      note="Tăng N bao nhiêu cũng được, kể cả liệt kê hết mọi số hữu tỉ: tổng vẫn không vượt ε. Vì ε nhỏ tuỳ ý, Q ∩ [0; 1] có độ đo 0. Lý luận chỉ dùng việc liệt kê được (đếm được), không dùng gì về vị trí các điểm. Ngược lại, mọi phủ hữu hạn của các số hữu tỉ bằng khoảng phải có tổng độ dài ≥ 1."
    >
      <Plot x={[-0.05, 1.05]} y={[-0.3, 1.2]} height={240} label={`Phủ ${N} số hữu tỉ đầu tiên bằng các khoảng`}>
        {I.map(([a, b], i) => (
          <Segment key={i} from={[a, 0.2 + (i % 5) * 0.2]} to={[b, 0.2 + (i % 5) * 0.2]} tone="chinh" width={5} />
        ))}
        {q.map((x, i) => (
          <Point key={i} x={x} y={0} tone="phu" />
        ))}
      </Plot>
    </Demo>
  );
}
