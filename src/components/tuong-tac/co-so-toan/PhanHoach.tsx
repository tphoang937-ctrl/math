import type { ComponentChildren } from 'preact';
import { useMemo, useRef, useState } from 'preact/hooks';
import { useIdTT } from '../core/useIdTT';
import { BanPhimKyHieu, BO_KY_HIEU, Demo, KetQuaCho, KhungCho, NumberInput, Select, useHopLeGanNhat } from '../core';
import { QUY_TAC, compileQuanHe, kiemTra, lopTuongDuong, tuQuyTac } from './lib/quan-he';
import { range } from './lib/luong-tu';
import './co-so-toan.css';

export interface PhanHoachProps {
  /** id quy tắc (xem QUY_TAC) hoặc "tu-nhap" */
  quy_tac?: string;
  m?: number;
  tu?: number;
  den?: number;
  bieu_thuc?: string;
}

const so = (x: number) => (x < 0 ? `−${-x}` : String(x));
const TEN: Record<string, string> = { phanXa: 'phản xạ', doiXung: 'đối xứng', bacCau: 'bắc cầu' };
const MAU = 8;

/** Quan hệ trên một đoạn số nguyên: nếu là quan hệ tương đương thì các phần tử tự gom thành lớp; bấm phần tử để xem [a]. */
export default function PhanHoach({ quy_tac = 'dong-du', m: m0 = 3, tu: tu0 = 0, den: den0 = 11, bieu_thuc = 'mod(a^2 - b^2, 5) == 0' }: PhanHoachProps) {
  const [qt, setQt] = useState(quy_tac);
  const [m, setM] = useState(m0);
  const [tu, setTu] = useState(tu0);
  const [den, setDen] = useState(den0);
  const [src, setSrc] = useState(bieu_thuc);
  const [chon, setChon] = useState<number | null>(null);
  const inputId = useIdTT('nhap');
  const oNhap = useRef<HTMLInputElement>(null);
  const X = useMemo(() => range(tu, Math.min(den, tu + 39)), [tu, den]);

  const r = useMemo((): { f?: (a: number, b: number) => boolean; loi?: string } => {
    if (qt === 'tu-nhap') {
      try {
        return { f: compileQuanHe(src) };
      } catch (e) {
        return { loi: `Không đọc được quy tắc: ${(e as Error).message}` };
      }
    }
    const q = QUY_TAC.find((x) => x.id === qt) ?? QUY_TAC[0]!;
    const mm = Math.max(1, Math.round(m));
    return { f: (a, b) => q.test(a, b, mm) };
  }, [qt, m, src]);

  const controls = (
    <>
      <div class="cst-hang">
        <Select label="Quy tắc a R b" value={qt} options={[...QUY_TAC.map((q) => ({ value: q.id, label: q.nhan })), { value: 'tu-nhap', label: 'Tự nhập…' }]} onChange={setQt} />
        {qt === 'dong-du' && <NumberInput label="m" value={m} step={1} onChange={(v) => setM(Math.max(1, Math.min(12, Math.round(v))))} />}
      </div>
      <div class="cst-hang">
        <NumberInput label="X: từ" value={tu} step={1} onChange={(v) => setTu(Math.round(Math.min(v, den)))} />
        <NumberInput label="đến" value={den} step={1} onChange={(v) => setDen(Math.round(Math.max(v, tu)))} />
      </div>
      {qt === 'tu-nhap' && (
        <div class="cst-nhap">
          <label for={inputId}>a R b khi</label>
          <input ref={oNhap} id={inputId} type="text" spellcheck={false} value={src} onInput={(e) => setSrc((e.target as HTMLInputElement).value)} />
          <BanPhimKyHieu ky_hieu={BO_KY_HIEU.dieuKien} o_nhap={oNhap} />
          <p class="tt-note">Dùng a, b; viết phép nhân bằng *; mod(x, m) là số dư.</p>
        </div>
      )}
    </>
  );

  // gõ dở quy tắc: giữ quy tắc hợp lệ gần nhất (các lớp không mất, trang không nhảy)
  const { giaTri: f, dangCho } = useHopLeGanNhat(r.f ?? null);
  const kq = (noiDung: ComponentChildren) => (
    <KetQuaCho dang_cho={dangCho} loi={r.loi} co_hinh_cu={!!f}>
      {noiDung}
    </KetQuaCho>
  );
  if (!f)
    return (
      <Demo title="Lớp tương đương và phân hoạch" controls={controls} readout={kq(null)}>
        <KhungCho dang_cho={dangCho} cao_giu_cho="6rem">
          <div class="tt-giu-cho" />
        </KhungCho>
      </Demo>
    );

  const k = kiemTra(tuQuyTac(X, f));
  const sai = (['phanXa', 'doiXung', 'bacCau'] as const).find((t) => !k[t].ok);
  if (sai) {
    const vd = k[sai].vd!.map((i) => so(X[i]!));
    const ly =
      sai === 'phanXa' ? `không có ${vd[0]} R ${vd[0]}` : sai === 'doiXung' ? `${vd[0]} R ${vd[1]} nhưng không có ${vd[1]} R ${vd[0]}` : `${vd[0]} R ${vd[1]}, ${vd[1]} R ${vd[2]} nhưng không có ${vd[0]} R ${vd[2]}`;
    return (
      <Demo
        title="Lớp tương đương và phân hoạch"
        controls={controls}
        readout={kq(
          <p class="cst-loi">
            Quan hệ không {TEN[sai]} trên X ({ly}), nên không là quan hệ tương đương: không chia được X thành các lớp.
          </p>,
        )}
      >
        <KhungCho dang_cho={dangCho} cao_giu_cho="6rem">
          <div class="cst-truc">
            {X.map((x) => (
              <span key={x} class="cst-diem">
                {so(x)}
              </span>
            ))}
          </div>
        </KhungCho>
      </Demo>
    );
  }

  const lop = lopTuongDuong(X, f);
  const lopChon = chon === null ? null : lop.find((l) => l.includes(chon));
  return (
    <Demo
      title="Lớp tương đương và phân hoạch"
      controls={controls}
      readout={kq(
        <>
          <p>
            Quan hệ phản xạ, đối xứng, bắc cầu trên X = {`{${so(X[0]!)}, …, ${so(X[X.length - 1]!)}}`}: X được chia thành <strong>{lop.length} lớp</strong> rời nhau, hợp lại bằng X. Tập thương X/R có {lop.length} phần tử.
          </p>
          {lopChon && chon !== null && (
            <p>
              [{so(chon)}] = {`{${lopChon.map(so).join(', ')}}`}: các phần tử có quan hệ với {so(chon)}.
            </p>
          )}
        </>,
      )}
      note="Bấm một phần tử để tô lớp tương đương của nó. Lấy đại diện nào trong lớp thì lớp vẫn là một: [a] = [b] khi a R b."
    >
      <KhungCho dang_cho={dangCho} cao_giu_cho="6rem">
      <div class="cst-phan-hoach">
        {lop.map((l, i) => (
          <div key={l[0]} class={`cst-lop cst-mau-${i % MAU}`}>
            {l.map((x) => (
              <button type="button" key={x} class={`cst-phan-tu${lopChon?.includes(x) ? ' cst-chon' : ''}`} aria-pressed={chon === x} onClick={() => setChon(chon === x ? null : x)}>
                {so(x)}
              </button>
            ))}
          </div>
        ))}
      </div>
      </KhungCho>
    </Demo>
  );
}
