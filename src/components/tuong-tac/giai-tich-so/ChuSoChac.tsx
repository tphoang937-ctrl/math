import { useState } from 'preact/hooks';
import { Plot, Segment, Point, Label, Slider, Toggle, Demo, KetQuaCho, KhungCho, useHopLeGanNhat } from '../core';
import { fmt } from '../../../lib/math/format';
import { chuSoChac } from './lib/sai-so';

const LA_SO = /^[+-]?\d+([.,]\d+)?$/;

/**
 * Chữ số chắc: nhập số gần đúng a và giới hạn sai số Δa; mỗi chữ số được tô
 * "chắc" (Δa ≤ ω·10^k) hoặc "không chắc"; hình vẽ khoảng [a − Δa, a + Δa] chứa số đúng.
 */
export default function ChuSoChac({ a = '3.1416', delta = 0.0005 }: { a?: string; delta?: number }) {
  const [chuoi, setChuoi] = useState(a);
  const [d, setD] = useState(delta);
  const [rong, setRong] = useState(false);
  // gõ dở a: giữ số hợp lệ gần nhất (hình và các chữ số không mất, trang không nhảy)
  const { giaTri: chuoiOk, dangCho } = useHopLeGanNhat(LA_SO.test(chuoi.trim()) ? chuoi : null);
  const giaTri = chuoiOk !== null ? Number(chuoiOk.trim().replace(',', '.')) : NaN;
  const kq = chuoiOk !== null ? chuSoChac(chuoiOk, d, rong ? 1 : 0.5) : null;
  const chuoiHienThi = (chuoiOk ?? chuoi).trim().replace('.', ',');
  // khung nhìn: rộng gấp 4 khoảng sai số, có ít nhất hai vạch
  const r = Math.max(d, 1e-12) * 4;
  const vx: [number, number] = [giaTri - r, giaTri + r];

  return (
    <Demo
      title="Chữ số chắc của một số gần đúng"
      controls={
        <>
          <label class="tt-number">
            <span>Số gần đúng a</span>
            <input type="text" inputMode="decimal" value={chuoi} onInput={(e) => setChuoi((e.target as HTMLInputElement).value)} />
          </label>
          <Slider label="Giới hạn sai số Δa" value={d} min={1e-6} max={10} log onChange={setD} format={(v) => fmt(v, 6)} />
          <Toggle label="Nghĩa rộng (ω = 1 thay cho ω = 1/2)" checked={rong} onChange={setRong} />
        </>
      }
      readout={
        <KetQuaCho dang_cho={dangCho} loi="Nhập một số thập phân (ví dụ 3,1416 hoặc 0.0523)." co_hinh_cu={!!kq}>
        {kq ? (
          <>
            <p class="gts-chu-so" aria-label="Các chữ số có nghĩa">
              {kq.chuSo.map((c, i) => (
                <span
                  key={i}
                  data-chu-so={c.d}
                  data-chac={c.chac ? '1' : '0'}
                  title={`hàng 10^${c.hang}: ${c.chac ? 'chắc' : 'không chắc'} (so Δa với ${fmt((rong ? 1 : 0.5) * 10 ** c.hang, 8)})`}
                  style={{
                    fontFamily: 'var(--font-mono, monospace)',
                    fontSize: '1.4em',
                    padding: '0 0.12em',
                    borderBottom: c.chac ? '3px solid var(--tt-tot, #15803d)' : '3px dashed var(--tt-xau, #b91c1c)',
                    color: c.chac ? 'inherit' : 'var(--tt-xau, #b91c1c)',
                  }}
                >
                  {c.d}
                </span>
              ))}
            </p>
            <p>
              Số đúng nằm trong [{fmt(giaTri - d, 8)}; {fmt(giaTri + d, 8)}]. Số chữ số có nghĩa: {kq.chuSo.length}; số chữ số chắc:{' '}
              <strong data-ket-qua="so-chu-so-chac">{kq.soChuSoChac}</strong>. Sai số tương đối giới hạn δa = Δa/|a| ≈{' '}
              {giaTri !== 0 ? `${fmt((100 * d) / Math.abs(giaTri), 4)}%` : 'không xác định'}.
            </p>
          </>
        ) : null}
        </KetQuaCho>
      }
      note={`Chữ số ở hàng 10^k là chắc khi Δa ≤ ω·10^k. Gạch liền: chắc; gạch đứt: không chắc. Đang xét số ${chuoiHienThi}.`}
    >
      <KhungCho dang_cho={dangCho}>
      {kq ? (
        <Plot x={vx} y={[-1, 1]} height={140} grid={false} axes={false} label={`Khoảng chứa số đúng quanh a = ${chuoiHienThi}`}>
          <Segment from={[vx[0], 0]} to={[vx[1], 0]} tone="nhat" />
          <Segment from={[giaTri - d, 0]} to={[giaTri + d, 0]} tone="tot" width={8} />
          <Segment from={[giaTri - d, -0.25]} to={[giaTri - d, 0.25]} tone="tot" />
          <Segment from={[giaTri + d, -0.25]} to={[giaTri + d, 0.25]} tone="tot" />
          <Label x={giaTri - d} y={-0.75} text={fmt(giaTri - d, 10)} tone="tot" anchor="middle" />
          <Label x={giaTri + d} y={-0.75} text={fmt(giaTri + d, 10)} tone="tot" anchor="middle" />
          <Point x={giaTri} y={0} tone="chinh" />
          <Label x={giaTri} y={0.55} text={`a = ${chuoiHienThi}`} anchor="middle" />
        </Plot>
      ) : (
        <Plot x={[-1, 1]} y={[-1, 1]} height={140} grid={false} axes={false} label="Chưa có số hợp lệ" />
      )}
      </KhungCho>
    </Demo>
  );
}
