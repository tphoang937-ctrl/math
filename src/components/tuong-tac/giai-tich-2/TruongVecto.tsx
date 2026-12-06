/**
 * Trường vectơ phẳng: lưới mũi tên, hạt trôi theo trường, div và rot tại một điểm kéo được,
 * tô màu toàn khung theo div (nguồn/hút) hoặc rot (xoáy).
 */
import { useMemo, useState } from 'preact/hooks';
import { Demo, DraggablePoint, Plot, Point, PlayerControls, Select, Slider, Toggle, Arrow, clamp, usePlayer } from '../core';
import { DuongGapKhuc, gon } from './ve2d';
import { LopMau, LuoiMuiTen } from './VeTruong2D';
import type { Diem2 } from './lib/mat-cong';
import { TRUONG_MAU, bienDichTruong2, divSo, quyDao, rotSo } from './lib/truong-vecto';

const KHUNG: Diem2 = [-3, 3];
const SO_BUOC = 240;

export default function TruongVecto({ preset = 'quay', presets, diem = [1.5, 0.5] }: { preset?: string; presets?: string[]; diem?: Diem2 }) {
  const list = TRUONG_MAU.filter((m) => !presets || presets.includes(m.id));
  const [id, setId] = useState(preset);
  const M = list.find((m) => m.id === id) ?? list[0]!;
  const F = useMemo(() => bienDichTruong2(M.P, M.Q), [M.P, M.Q]);
  const [p, setP] = useState<Diem2>(diem);
  const [toMau, setToMau] = useState<'khong' | 'div' | 'rot'>('khong');
  const [nhieuHat, setNhieuHat] = useState(false);
  const [thoiGian, setThoiGian] = useState(3);
  const player = usePlayer({ duration: 6000 });
  const h = thoiGian / SO_BUOC;
  const khung: [Diem2, Diem2] = [KHUNG, KHUNG];
  const qd = useMemo(() => quyDao(F, p, h, SO_BUOC, khung), [F, p[0], p[1], h]);
  const hat = useMemo(() => {
    if (!nhieuHat) return [];
    const seeds: Diem2[] = [];
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) seeds.push([-2.4 + i * 1.2, -2.4 + j * 1.2]);
    return seeds.map((s) => quyDao(F, s, h, SO_BUOC, khung));
  }, [F, nhieuHat, h]);
  const viTri = (ds: Diem2[]) => ds[Math.min(ds.length - 1, Math.round(player.t * SO_BUOC))]!;
  const v = F(p[0], p[1]);
  const dv = divSo(F, p);
  const rt = rotSo(F, p);
  const gMau = useMemo(() => (toMau === 'div' ? (x: number, y: number) => divSo(F, [x, y]) : (x: number, y: number) => rotSo(F, [x, y])), [F, toMau]);
  const nhanDiv = Math.abs(dv) < 1e-6 ? 'không có nguồn hay hút tại P' : dv > 0 ? 'P là chỗ trường "toả ra" (nguồn)' : 'P là chỗ trường "hút vào"';
  const nhanRot = Math.abs(rt) < 1e-6 ? 'bánh xe nhỏ đặt tại P không quay' : rt > 0 ? 'bánh xe nhỏ tại P quay ngược chiều kim đồng hồ' : 'bánh xe nhỏ tại P quay cùng chiều kim đồng hồ';

  return (
    <Demo
      title="Trường vectơ, hạt trôi theo trường, div và rot"
      controls={
        <>
          {list.length > 1 && <Select label="Trường" value={M.id} options={list.map((m) => ({ value: m.id, label: m.ten }))} onChange={(s) => { setId(s); player.reset(); }} />}
          <Select
            label="Tô màu"
            value={toMau}
            options={[
              { value: 'khong', label: 'Không tô' },
              { value: 'div', label: 'Theo div F (xanh dương: nguồn, cam: hút)' },
              { value: 'rot', label: 'Theo rot F (xanh dương: quay ngược chiều kim đồng hồ, cam: cùng chiều)' },
            ]}
            onChange={(s) => setToMau(s as 'khong' | 'div' | 'rot')}
          />
          <Slider label="thời gian trôi" value={thoiGian} min={0.5} max={8} step={0.1} onChange={setThoiGian} />
          <Toggle label="Thả 25 hạt khắp khung" checked={nhieuHat} onChange={setNhieuHat} />
          <PlayerControls player={player} label="Cho hạt trôi" />
        </>
      }
      readout={
        <>
          <p>
            P = ({gon(p[0], 2)}; {gon(p[1], 2)}), F(P) = ({gon(v[0])}; {gon(v[1])}), ‖F(P)‖ ≈ {gon(Math.hypot(v[0], v[1]))}.
          </p>
          <p>
            div F(P) ≈ {gon(dv)}: {nhanDiv}. rot F(P) ≈ {gon(rt)}: {nhanRot}.
          </p>
          <p>{M.ghiChu}</p>
        </>
      }
      note="Kéo điểm P: đường cong là quỹ đạo của hạt thả tại P (giải r′ = F(r) bằng Runge–Kutta), mũi tên đậm là F(P). Bấm “Cho hạt trôi” để xem hạt chạy; bật tô màu để thấy div hoặc rot trên cả khung."
    >
      <Plot x={KHUNG} y={KHUNG} width={520} height={520} label={`Trường vectơ F = (${M.P}; ${M.Q}) và quỹ đạo hạt`}>
        {toMau !== 'khong' && <LopMau g={gMau} x={KHUNG} y={KHUNG} n={36} />}
        <LuoiMuiTen F={F} x={KHUNG} y={KHUNG} n={15} />
        {hat.map((ds, i) => (
          <g key={i}>
            <DuongGapKhuc diem={ds.slice(0, Math.max(2, Math.round(player.t * SO_BUOC) + 1))} tone="phu" net={1.5} />
            <Point x={viTri(ds)[0]} y={viTri(ds)[1]} r={4} tone="phu" />
          </g>
        ))}
        <DuongGapKhuc diem={qd} tone="nhan" net={2.5} />
        {v.every(Number.isFinite) && <Arrow from={p} to={[p[0] + 0.5 * v[0] / Math.max(1, Math.hypot(v[0], v[1])), p[1] + 0.5 * v[1] / Math.max(1, Math.hypot(v[0], v[1]))]} tone="tot" />}
        {player.t > 0 && <Point x={viTri(qd)[0]} y={viTri(qd)[1]} r={6} tone="nhan" />}
        <DraggablePoint x={p[0]} y={p[1]} onChange={(a, b) => setP([clamp(a, -2.9, 2.9), clamp(b, -2.9, 2.9)])} label="Điểm thả hạt P" step={0.05} />
      </Plot>
    </Demo>
  );
}
