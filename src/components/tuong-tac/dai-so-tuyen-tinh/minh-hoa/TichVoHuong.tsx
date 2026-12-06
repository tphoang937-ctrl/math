import { useState } from 'preact/hooks';
import { Arrow, Demo, DraggablePoint, Label, Plot, Segment, Tex, clamp } from '../../core';
import { chieuLenVecto, chuan, gocGiua, tichVoHuong } from '../lib/euclid';
import { so, thuaSo } from './chung/chu';

type V2 = [number, number];

export interface TichVoHuongProps {
  u?: V2;
  v?: V2;
}

const R = 5;
const lam = (x: number, k = 100) => Math.round(x * k) / k + 0;
const luoi = (x: number, y: number): V2 => [clamp(Math.round(x * 2) / 2, -R, R), clamp(Math.round(y * 2) / 2, -R, R)];
/** số thập phân trong LaTeX dùng dấu phẩy */
const texSo = (x: number) => String(lam(x)).replace('.', '{,}');
/**
 * Vectơ vuông góc với u nằm trên lưới 0,5: thử u quay 90° rồi chia đôi (ngắn, dễ nhìn);
 * nếu chia đôi rơi khỏi lưới thì giữ nguyên độ dài (u có toạ độ trên lưới nên vẫn đúng lưới).
 */
const vuongGoc = (u: V2): V2 => {
  const nuaLuoi = (x: number) => Number.isInteger(x * 2);
  const nua: V2 = [-u[1] / 2, u[0] / 2];
  return nuaLuoi(nua[0]) && nuaLuoi(nua[1]) ? luoi(nua[0], nua[1]) : luoi(-u[1], u[0]);
};

/**
 * Tích vô hướng trong mặt phẳng: kéo hai vectơ u, v; xem u·v tính theo toạ độ,
 * độ dài, góc và hình chiếu của v lên đường thẳng chứa u (u·v = ‖u‖ × độ dài chiếu có dấu).
 */
export default function TichVoHuong({ u: u0 = [4, 1], v: v0 = [1.5, 3] }: TichVoHuongProps) {
  const [u, setU] = useState<V2>(u0);
  const [v, setV] = useState<V2>(v0);

  const tvh = lam(tichVoHuong(u, v));
  const nu = chuan(u);
  const nv = chuan(v);
  const theta = gocGiua(u, v);
  const coGoc = Number.isFinite(theta);
  const doGoc = coGoc ? lam((theta * 180) / Math.PI, 10) : NaN;
  const chieu = nu > 0 ? chieuLenVecto(v, u) : null;
  const tiSoCS = coGoc ? lam(Math.abs(tvh) / (nu * nv), 1000) : NaN;

  const loai = !coGoc
    ? { chu: 'Có vectơ không: góc không xác định (quy ước vectơ không vuông góc với mọi vectơ).', tone: 'nhat' as const }
    : Math.abs(tvh) < 1e-9
      ? { chu: 'u·v = 0: hai vectơ vuông góc (θ = 90°).', tone: 'nhan' as const }
      : tvh > 0
        ? { chu: 'u·v > 0: góc nhọn, v "cùng hướng" với u nhiều hay ít.', tone: 'tot' as const }
        : { chu: 'u·v < 0: góc tù, v "ngược hướng" với u.', tone: 'xau' as const };

  const hc = chieu ? (chieu.hinhChieu as V2) : null;
  // so định thức (toạ độ trên lưới 0,5 nên tính đúng), không so tỉ số đã làm tròn
  const cungPhuong = coGoc && Math.abs(u[0] * v[1] - u[1] * v[0]) < 1e-9;

  return (
    <Demo
      title="Tích vô hướng, độ dài, góc và hình chiếu"
      controls={
        <>
          <button type="button" onClick={() => setV([lam(-v[0]), lam(-v[1])])}>
            Đổi v thành −v
          </button>
          <button type="button" onClick={() => setV(vuongGoc(u))}>
            Đặt v vuông góc với u
          </button>
          <button
            type="button"
            onClick={() => {
              setU(u0);
              setV(v0);
            }}
          >
            Đặt lại
          </button>
        </>
      }
      readout={
        <div>
          <p data-tvh={String(tvh)}>
            <Tex tex={`u = (${texSo(u[0])};\\ ${texSo(u[1])}),\\ v = (${texSo(v[0])};\\ ${texSo(v[1])})`} />:{' '}
            u·v = {so(u[0])}·{thuaSo(so(v[0]))} + {so(u[1])}·{thuaSo(so(v[1]))} = <strong>{so(tvh)}</strong>
          </p>
          <p>
            ‖u‖ = {so(lam(nu))}, ‖v‖ = {so(lam(nv))}
            {coGoc && (
              <>
                , cos θ = u·v / (‖u‖‖v‖) = {so(lam(tvh / (nu * nv), 1000))}, θ ≈ {so(doGoc)}°
              </>
            )}
          </p>
          <p class={loai.tone === 'tot' ? 'tt-ok' : loai.tone === 'xau' ? 'tt-bad' : undefined}>
            {loai.chu}
          </p>
          {chieu && (
            <p data-chieu={String(lam(chieu.doDaiCoDau))}>
              Độ dài có dấu của hình chiếu v lên u: u·v / ‖u‖ = {so(lam(chieu.doDaiCoDau))}. Vậy u·v = ‖u‖ × {thuaSo(so(lam(chieu.doDaiCoDau)))}.
            </p>
          )}
          {coGoc && (
            <p data-ti-so-cs={String(tiSoCS)}>
              Cauchy–Schwarz: |u·v| = {so(Math.abs(tvh))} ≤ ‖u‖‖v‖ = {so(lam(nu * nv))} (tỉ số {so(tiSoCS)}
              {cungPhuong ? '; dấu bằng: u, v cùng phương' : ''}).
            </p>
          )}
        </div>
      }
      note="Kéo đầu hai mũi tên (hoặc chọn rồi dùng phím mũi tên). Đoạn nét đứt từ đầu v rơi vuông góc xuống đường thẳng chứa u; mũi tên màu nhạt là hình chiếu."
    >
      <Plot x={[-R, R]} y={[-R, R]} width={520} height={520} label="Hai vectơ u, v và hình chiếu của v lên u">
        {nu > 0 && <Segment from={[-3 * R * (u[0] / nu), -3 * R * (u[1] / nu)]} to={[3 * R * (u[0] / nu), 3 * R * (u[1] / nu)]} tone="nhat" dashed />}
        {hc && (
          <>
            <Segment from={v} to={hc} tone="nhat" dashed width={2} />
            <Arrow to={hc} tone={loai.tone === 'xau' ? 'xau' : 'tot'} width={5} />
          </>
        )}
        <Arrow to={u} tone="chinh" />
        <Arrow to={v} tone="phu" />
        <Label x={u[0] + 0.25} y={u[1] - 0.4} text="u" tone="chinh" />
        <Label x={v[0] + 0.25} y={v[1] + 0.25} text="v" tone="phu" />
        <DraggablePoint x={u[0]} y={u[1]} label="Đầu vectơ u" tone="chinh" step={0.5} constrain={luoi} onChange={(x, y) => setU([x, y])} />
        <DraggablePoint x={v[0]} y={v[1]} label="Đầu vectơ v" tone="phu" step={0.5} constrain={luoi} onChange={(x, y) => setV([x, y])} />
      </Plot>
    </Demo>
  );
}
