/**
 * Tập mở, tập đóng trong R²: kéo điểm P, chỉnh bán kính quả cầu (hình tròn) B(P, r).
 * Minh hoạ cho biết P là điểm trong, điểm biên hay điểm ngoài, và B(P, r) có nằm trọn trong tập không.
 */
import { useState } from 'preact/hooks';
import { Plot, usePlot, Polygon, Point, DraggablePoint, Slider, Select, Toggle, Demo } from '../core';
import { fmt } from '../../../lib/math/format';
import { TAP_MAU, phanLoaiDiem, quaCauNamTrong, hutVeBien, type Diem, type HinhBien } from './lib/khong-gian';

/** Điểm cách biên dưới ngưỡng này được đưa hẳn lên biên. */
const NGUONG_HUT = 0.02;

function Bien({ h }: { h: HinhBien }) {
  const s = usePlot();
  const dash = h.thuoc ? undefined : '6 5';
  const st = { stroke: 'var(--chinh)', fill: 'none' };
  if (h.kieu === 'tron')
    return <circle cx={s.px(h.tam[0])} cy={s.py(h.tam[1])} r={s.sx(h.r)} style={st} stroke-width={2.5} stroke-dasharray={dash} />;
  if (h.kieu === 'doan')
    return <line x1={s.px(h.a[0])} y1={s.py(h.a[1])} x2={s.px(h.b[0])} y2={s.py(h.b[1])} style={st} stroke-width={2.5} stroke-dasharray={dash} />;
  return <Point x={h.p[0]} y={h.p[1]} hollow={!h.thuoc} tone="chinh" r={4} />;
}

function QuaCau({ p, r, tot }: { p: Diem; r: number; tot: boolean }) {
  const s = usePlot();
  return (
    <circle
      cx={s.px(p[0])}
      cy={s.py(p[1])}
      r={s.sx(r)}
      class={tot ? 'tt-tot' : 'tt-xau'}
      style={{ fill: 'var(--c)', fillOpacity: 0.15, stroke: 'var(--c)' }}
      stroke-width={1.5}
      stroke-dasharray="4 3"
    />
  );
}

const TEN_LOAI = { trong: 'là điểm trong', bien: 'là điểm biên', ngoai: 'là điểm ngoài' } as const;

export default function TapMoDong({ preset = 'tron-mo', presets, diem = [1, 0.5] }: { preset?: string; presets?: string[]; diem?: Diem }) {
  const list = TAP_MAU.filter((t) => !presets || presets.includes(t.id));
  const [id, setId] = useState(preset);
  const T = list.find((t) => t.id === id) ?? list[0]!;
  const [p0, setP] = useState<Diem>(diem);
  const p = hutVeBien(T, p0, NGUONG_HUT);
  const [r, setR] = useState(0.5);
  const [hienTinhChat, setHienTinhChat] = useState(false);
  const loai = phanLoaiDiem(T, p);
  const d = T.khoangCachBien(p);
  const thuoc = T.thuoc(p);
  const trongTap = quaCauNamTrong(T, p, r);
  const tinhChat = `${T.mo ? 'mở' : 'không mở'}, ${T.dong ? 'đóng' : 'không đóng'}, ${T.biChan ? 'bị chặn' : 'không bị chặn'}${T.dong && T.biChan ? ', compact' : ''}`;

  return (
    <Demo
      title="Điểm trong, điểm biên và tập mở, tập đóng"
      controls={
        <>
          <Select label="Tập" value={T.id} options={list.map((t) => ({ value: t.id, label: `${t.ten}: ${t.congThuc}` }))} onChange={setId} />
          <Slider label="bán kính r" value={r} min={0.05} max={2} step={0.05} onChange={setR} />
          <Toggle label="Hiện tính chất của tập" checked={hienTinhChat} onChange={setHienTinhChat} />
        </>
      }
      readout={
        <>
          <p>
            P = ({fmt(p[0], 2)}; {fmt(p[1], 2)}) {thuoc ? 'thuộc tập' : 'không thuộc tập'} và {TEN_LOAI[loai]}
            {loai === 'bien' ? ': mọi hình tròn tâm P đều chứa cả điểm thuộc tập lẫn điểm không thuộc tập.' : '.'}
          </p>
          <p>Khoảng cách từ P tới biên: {fmt(d, 3)}.</p>
          <p class={trongTap ? 'tt-ok' : 'tt-bad'}>
            {trongTap ? `B(P, ${fmt(r)}) nằm trọn trong tập.` : `B(P, ${fmt(r)}) chứa điểm không thuộc tập.`}
          </p>
          {hienTinhChat && (
            <p>
              Tập {T.congThuc}: {tinhChat}. {T.ghiChu}
            </p>
          )}
        </>
      }
      note="Kéo điểm P (hoặc chọn nó rồi dùng phím mũi tên). Biên liền nét thuộc tập, biên nét đứt không thuộc tập. P là điểm trong khi có ít nhất một bán kính r > 0 để hình tròn B(P, r) nằm trọn trong tập."
    >
      <Plot x={[-3.5, 3.5]} y={[-2.6, 2.6]} width={560} height={416} label={`Tập ${T.congThuc} và điểm P`}>
        <Polygon points={T.vung} tone="chinh" opacity={0.12} />
        {T.bien.map((h, i) => (
          <Bien key={i} h={h} />
        ))}
        <QuaCau p={p} r={r} tot={trongTap} />
        <DraggablePoint x={p[0]} y={p[1]} onChange={(a, b) => setP([a, b])} label="Điểm P" step={0.05} />
      </Plot>
    </Demo>
  );
}
