import { useMemo, useState } from 'preact/hooks';
import { Plot, Segment, Slider, Demo } from '../core';
import { fmt } from '../../../lib/math/format';
import { tapCantor } from './lib/do-do';

const K_MAX = 8;

/** Dựng tập Cantor: mỗi bước bỏ một phần ba mở ở giữa mọi đoạn còn lại; các hàng từ trên xuống là bước 0, 1, …, k. */
export default function TapCantor() {
  const [k, setK] = useState(3);
  const hang = useMemo(() => Array.from({ length: k + 1 }, (_, i) => tapCantor(i)), [k]);
  const L = (2 / 3) ** k;

  return (
    <Demo
      title="Tập Cantor: bỏ dần một phần ba ở giữa"
      controls={<Slider label="Số bước k" value={k} min={0} max={K_MAX} step={1} onChange={(v) => setK(Math.round(v))} format={(v) => String(Math.round(v))} />}
      readout={
        <>
          <p>
            Sau bước {k}: 2<sup>{k}</sup> = {2 ** k} đoạn, mỗi đoạn dài 1/{3 ** k}; tổng độ dài (2/3)<sup>{k}</sup> ≈ {fmt(L, 4)}.
          </p>
          <p>Tổng độ dài đã bỏ đi: 1 − (2/3)<sup>{k}</sup> ≈ {fmt(1 - L, 4)}; khi k → ∞ con số này tiến về 1.</p>
        </>
      }
      note="Tập Cantor C là giao của mọi bước. Nó nằm trong hợp 2ᵏ đoạn tổng độ dài (2/3)ᵏ với mọi k, nên độ đo bằng 0; vậy mà C không đếm được: mỗi điểm của C ứng với một dãy chữ số tam phân chỉ gồm 0 và 2, tương ứng một-một với dãy nhị phân."
    >
      <Plot x={[-0.03, 1.03]} y={[-0.6, K_MAX + 0.6]} height={300} grid={false} axes={false} label={`Các bước 0 đến ${k} dựng tập Cantor`}>
        {hang.flatMap((I, i) =>
          I.map(([a, b], j) => <Segment key={`${i}-${j}`} from={[a, K_MAX - i]} to={[b, K_MAX - i]} tone={i === k ? 'chinh' : 'nhat'} width={i === k ? 10 : 6} />),
        )}
      </Plot>
    </Demo>
  );
}
