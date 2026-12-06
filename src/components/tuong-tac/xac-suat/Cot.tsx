import { Polygon } from '../core';

type Tone = 'chinh' | 'phu' | 'tot' | 'xau' | 'nhat' | 'nhan';

/** Các cột P(X = xᵢ) của một phân phối rời rạc; `to(i)` chọn màu từng cột. */
export default function Cot({
  x,
  p,
  rong = 0.8,
  to,
  opacity = 0.65,
}: {
  x: number[];
  p: number[];
  rong?: number;
  to?: (i: number) => Tone;
  opacity?: number;
}) {
  const h = rong / 2;
  return (
    <>
      {x.map((v, i) => (
        <Polygon
          key={i}
          tone={to ? to(i) : 'phu'}
          opacity={opacity}
          points={[
            [v - h, 0],
            [v - h, p[i]],
            [v + h, p[i]],
            [v + h, 0],
          ]}
        />
      ))}
    </>
  );
}
