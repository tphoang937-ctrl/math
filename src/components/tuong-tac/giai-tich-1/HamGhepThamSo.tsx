import { useMemo, useState, useEffect } from 'preact/hooks';
import { Plot, FunctionGraph, Point, Segment, Slider, Select, Toggle, Demo } from '../core';
import { compile } from '../../../lib/expr';
import { fmt } from '../../../lib/math/format';
import { HAM_GHEP_MAU, danhGiaHamGhep } from './lib/gioi-han';

/**
 * Hàm ghép có tham số m (dạng hay gặp trong câu Thực chiến): kéo m, xem giới hạn trái/phải,
 * f(a), tính liên tục; bật "Xét đạo hàm một phía" để so hệ số góc hai nhánh tại a.
 */
export default function HamGhepThamSo({ preset = 'binh-phuong-3', presets }: { preset?: string; presets?: string[] }) {
  const list = HAM_GHEP_MAU.filter((p) => !presets || presets.includes(p.id));
  const [id, setId] = useState(preset);
  const H = list.find((p) => p.id === id) ?? list[0]!;
  const [m, setM] = useState(1);
  const [daoHam, setDaoHam] = useState(false);
  useEffect(() => setM(1), [id]);

  const cT = useMemo(() => compile(H.trai, ['x', 'm']), [H.trai]);
  const cP = useMemo(() => compile(H.phai, ['x', 'm']), [H.phai]);
  const fT = useMemo(() => (x: number) => cT({ x, m }), [cT, m]);
  const fP = useMemo(() => (x: number) => cP({ x, m }), [cP, m]);
  const r = danhGiaHamGhep(H, m);
  const a = H.a;
  const A = fmt(a, 4);
  const [x0, x1] = H.view.x;
  const d = (x1 - x0) * 0.18;

  return (
    <Demo
      title="Hàm ghép có tham số: liên tục và khả vi tại điểm nối"
      controls={
        <>
          <Select label="Hàm" value={H.id} options={list.map((p) => ({ value: p.id, label: p.label }))} onChange={setId} />
          <Slider label="m" value={m} min={-3} max={3} step={0.01} onChange={setM} format={(v) => fmt(v, 4)} />
          <Toggle label="Xét đạo hàm một phía" checked={daoHam} onChange={setDaoHam} />
          <div class="tt-buttons">
            <button type="button" onClick={() => setM(H.mLienTuc === 'moi-m' ? m : H.mLienTuc[0]!)}>
              Đặt m làm f liên tục
            </button>
            <button type="button" onClick={() => H.mKhaVi.length && setM(H.mKhaVi[0]!)}>
              Đặt m làm f khả vi
            </button>
          </div>
        </>
      }
      readout={
        <>
          <p>
            lim x→{A}⁻ f(x) ≈ {fmt(r.gioiHanTrai, 5)}; lim x→{A}⁺ f(x) ≈ {fmt(r.gioiHanPhai, 5)}; f({A}) = {fmt(r.giaTri, 5)}
          </p>
          <p class={r.lienTuc ? 'tt-ok' : 'tt-bad'}>{r.lienTuc ? `f liên tục tại x = ${A}` : `f không liên tục tại x = ${A}`}</p>
          {daoHam && (
            <>
              {r.lienTuc && (
                <p>
                  Đạo hàm trái ≈ {fmt(r.daoHamTrai, 4)}; đạo hàm phải ≈ {fmt(r.daoHamPhai, 4)}
                </p>
              )}
              <p class={r.khaVi ? 'tt-ok' : 'tt-bad'}>
                {r.khaVi
                  ? `f khả vi tại x = ${A}, f′(${A}) = ${fmt(Math.round(((r.daoHamTrai + r.daoHamPhai) / 2) * 1000) / 1000, 3)}`
                  : `f không khả vi tại x = ${A}${r.lienTuc ? ' (hai đạo hàm một phía khác nhau)' : ' (không liên tục thì không khả vi)'}`}
              </p>
            </>
          )}
        </>
      }
      note={H.note}
    >
      <Plot x={H.view.x} y={H.view.y} label={`Đồ thị hàm ghép ${H.label} với m = ${fmt(m)}`}>
        <Segment from={[a, H.view.y[0]]} to={[a, H.view.y[1]]} tone="nhat" dashed />
        <FunctionGraph f={fT} domain={[x0, a - 1e-9]} />
        <FunctionGraph f={fP} domain={[a + 1e-9, x1]} />
        <Point x={a} y={r.gioiHanTrai} hollow />
        <Point x={a} y={r.gioiHanPhai} hollow />
        <Point x={a} y={r.giaTri} tone="nhan" />
        {daoHam && r.lienTuc && (
          <>
            <Segment from={[a - d, r.giaTri - d * r.daoHamTrai]} to={[a, r.giaTri]} tone="phu" width={2.5} />
            <Segment from={[a, r.giaTri]} to={[a + d, r.giaTri + d * r.daoHamPhai]} tone="tot" width={2.5} />
          </>
        )}
      </Plot>
    </Demo>
  );
}
