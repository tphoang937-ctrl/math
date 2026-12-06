import { useMemo, useState, useEffect } from 'preact/hooks';
import { Plot, Point, Segment, HBand, Label, DraggablePoint, Slider, Select, Toggle, Demo } from '../core';
import { compileFn } from '../../../lib/expr';
import { fmt } from '../../../lib/math/format';
import { DAY_MAU, soHang, timChiSo } from './lib/day-so';
import { chiSoDuoi } from './lib/hien-thi';

type CheDo = 'tren' | 'duoi';

/**
 * Tập A = {aₙ}: kéo một "chặn trên thử" M (hoặc chặn dưới thử m) và chọn ε.
 * Kiểm tra hai điều trong đặc trưng của sup: (1) M là chặn trên; (2) với ε > 0
 * có phần tử của A lớn hơn M − ε. Props: preset (id trong DAY_MAU), presets.
 */
export default function SupInfTrenTrucSo({ preset = 'mu-2', presets }: { preset?: string; presets?: string[] }) {
  const list = DAY_MAU.filter((p) => !presets || presets.includes(p.id));
  const [id, setId] = useState(preset);
  const D = list.find((p) => p.id === id) ?? list[0]!;
  const a = useMemo(() => compileFn(D.expr, 'n'), [D.expr]);
  const N = Math.min(60, D.nKiem ?? 60);
  const v = useMemo(() => soHang(a, N), [a, N]);
  const span = D.sup - D.inf || 1;
  const lo = D.inf - span * 0.35;
  const hi = D.sup + span * 0.35;
  const [mode, setMode] = useState<CheDo>('tren');
  const [M, setM] = useState(hi - span * 0.1);
  const [eps, setEps] = useState(0.1);
  const [show, setShow] = useState(false);

  useEffect(() => {
    setM(mode === 'tren' ? hi - span * 0.1 : lo + span * 0.1);
    setShow(false);
  }, [id, mode]);

  const tren = mode === 'tren';
  // Kết luận dựa trên sup/inf đúng của dãy (không chỉ trên các số hạng đã vẽ): M là chặn trên ⇔ M ≥ sup A;
  // có số hạng > M − ε ⇔ M − ε < sup A. Chỉ số minh hoạ được tìm trên chính dãy, có thể nằm ngoài phần đã vẽ.
  const tol = 1e-12 * Math.max(1, Math.abs(D.sup), Math.abs(D.inf));
  const laChan = tren ? M >= D.sup - tol : M <= D.inf + tol;
  const viPham = laChan ? null : timChiSo(a, tren ? (x) => x > M : (x) => x < M);
  const coGan = laChan && (tren ? M - eps < D.sup : M + eps > D.inf);
  const gan = coGan ? timChiSo(a, tren ? (x) => x > M - eps : (x) => x < M + eps) : null;
  const ten = tren ? 'chặn trên' : 'chặn dưới';
  const kyHieu = tren ? 'M' : 'm';

  return (
    <Demo
      title="Chặn trên, chặn dưới và cận đúng của tập A = {aₙ}"
      controls={
        <>
          <Select label="Dãy" value={D.id} options={list.map((p) => ({ value: p.id, label: p.label }))} onChange={setId} />
          <Select
            label="Kiểm tra"
            value={mode}
            options={[
              { value: 'tren', label: 'chặn trên và sup' },
              { value: 'duoi', label: 'chặn dưới và inf' },
            ]}
            onChange={(m) => setMode(m as CheDo)}
          />
          <Slider label={`${tren ? 'Chặn trên' : 'Chặn dưới'} thử ${kyHieu}`} value={M} min={lo} max={hi} onChange={setM} />
          <Slider label="ε" value={eps} min={0.005} max={Math.max(0.5, span / 2)} onChange={setEps} />
          <Toggle label="Hiện sup, inf, max, min" checked={show} onChange={setShow} />
        </>
      }
      readout={
        <>
          <p class={laChan ? 'tt-ok' : 'tt-bad'}>
            {laChan
              ? `${kyHieu} = ${fmt(M, 4)} là một ${ten} của A: mọi số hạng đều ${tren ? '≤' : '≥'} ${kyHieu}.`
              : viPham
                ? `${kyHieu} = ${fmt(M, 4)} không phải ${ten}: a${chiSoDuoi(viPham)} = ${fmt(a(viPham), 6)} ${tren ? '>' : '<'} ${kyHieu}.`
                : `${kyHieu} = ${fmt(M, 4)} không phải ${ten}: có số hạng ${tren ? 'vượt' : 'nhỏ hơn'} ${kyHieu}, nhưng ở chỉ số rất lớn (n > 100 000).`}
          </p>
          {laChan && (
            <p class={coGan ? 'tt-ok' : 'tt-bad'}>
              {coGan
                ? `Với ε = ${fmt(eps)} có ${gan ? `a${chiSoDuoi(gan)} = ${fmt(a(gan), 6)}` : 'số hạng (chỉ số n > 100 000)'} ${tren ? '> M − ε' : '< m + ε'} = ${fmt(tren ? M - eps : M + eps, 4)}${gan && gan > N ? ' (ngoài phần đã vẽ)' : ''}: không ${tren ? 'hạ M xuống' : 'nâng m lên'} quá ε được.`
                : `Không có số hạng nào ${tren ? 'lớn hơn M − ε' : 'nhỏ hơn m + ε'} = ${fmt(tren ? M - eps : M + eps, 4)}: ${kyHieu} chưa phải cận ${tren ? 'trên' : 'dưới'} đúng (còn ${ten} ${tren ? 'nhỏ' : 'lớn'} hơn).`}
            </p>
          )}
          {show && (
            <>
              <p>
                sup A = {D.nhan.sup}; inf A = {D.nhan.inf}
              </p>
              <p>{D.max === null ? 'max A: không có' : `max A = ${D.nhan.max}`}</p>
              <p>{D.min === null ? 'min A: không có' : `min A = ${D.nhan.min}`}</p>
            </>
          )}
        </>
      }
      note={
        show
          ? D.note
          : `Một số là ${tren ? 'sup' : 'inf'} A khi nó là ${tren ? 'chặn trên' : 'chặn dưới'} và với MỌI ε > 0 đều có số hạng ${tren ? 'vượt M − ε' : 'nhỏ hơn m + ε'}. Thử thu nhỏ ε.`
      }
    >
      <Plot x={[0, N + 1]} y={[lo, hi]} label={`Các số hạng của dãy ${D.label}`} xLabel="n" yLabel="aₙ">
        <HBand y0={tren ? M - eps : M} y1={tren ? M : M + eps} tone="tot" />
        <Segment from={[0, M]} to={[N + 1, M]} tone="nhan" width={2} />
        <Label x={N * 0.82} y={M + (hi - lo) * 0.03} text={`${kyHieu} = ${fmt(M, 3)}`} tone="nhan" />
        {show && (
          <>
            <Segment from={[0, D.sup]} to={[N + 1, D.sup]} tone="tot" dashed />
            <Segment from={[0, D.inf]} to={[N + 1, D.inf]} tone="tot" dashed />
          </>
        )}
        {v.map((y, i) => {
          const vuot = tren ? y > M : y < M;
          const trongDai = tren ? y > M - eps && !vuot : y < M + eps && !vuot;
          return <Point key={i} x={i + 1} y={y} r={3.5} tone={vuot ? 'xau' : trongDai ? 'tot' : 'chinh'} />;
        })}
        <DraggablePoint
          x={N * 0.92}
          y={M}
          label={`Kéo ${kyHieu} lên xuống`}
          constrain={(_, y) => [N * 0.92, Math.min(hi, Math.max(lo, y))]}
          onChange={(_, y) => setM(y)}
        />
      </Plot>
    </Demo>
  );
}
