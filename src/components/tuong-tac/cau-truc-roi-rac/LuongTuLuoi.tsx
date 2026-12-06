import { useMemo, useState } from 'preact/hooks';
import { Demo, Select } from '../core';
import { danhGia, LUONG_TU, PRESET_LUONG_TU, taoBang, type DangLuongTu } from './lib/luong-tu';

export interface LuongTuLuoiProps {
  /** id preset trong PRESET_LUONG_TU: nho-hon, nho-hon-bang, tong-bang-4, uoc-so, tu-do */
  preset?: string;
  tieu_de?: string;
}

const NGHIA: Record<DangLuongTu, string> = {
  '∀x∀y': 'mọi ô đều bằng 1',
  '∀x∃y': 'hàng nào cũng có ít nhất một ô 1',
  '∃x∀y': 'có một hàng toàn 1',
  '∀y∃x': 'cột nào cũng có ít nhất một ô 1',
  '∃y∀x': 'có một cột toàn 1',
  '∃x∃y': 'có ít nhất một ô 1',
};

export default function LuongTuLuoi({ preset = 'tong-bang-4', tieu_de }: LuongTuLuoiProps) {
  const [id, setId] = useState(PRESET_LUONG_TU[preset] ? preset : 'tong-bang-4');
  const p = PRESET_LUONG_TU[id]!;
  const [bang, setBang] = useState(() => taoBang(p));
  const [chon, setChon] = useState<DangLuongTu | null>(null);

  const doi = (v: string) => {
    setId(v);
    setBang(taoBang(PRESET_LUONG_TU[v]!));
    setChon(null);
  };
  const lat = (i: number, j: number) => setBang((b) => b.map((r, a) => r.map((c, d) => (a === i && d === j ? !c : c))));

  const kq = useMemo(() => Object.fromEntries(LUONG_TU.map((d) => [d, danhGia(bang, d)])) as Record<DangLuongTu, ReturnType<typeof danhGia>>, [bang]);

  // tô ô theo dạng đang chọn
  const lop = (i: number, j: number) => {
    if (!chon) return '';
    const r = kq[chon];
    const trung = (v: { x?: number; y?: number }) => (v.x === undefined || v.x === i) && (v.y === undefined || v.y === j);
    if (r.phanViDu.some(trung)) return 'phan-vi-du';
    if (r.nhanChung.some(trung)) return 'nhan-chung';
    return '';
  };

  let giaiThich = null;
  if (chon) {
    const r = kq[chon];
    const xv = (i: number) => `x = ${p.X[i]}`;
    const yv = (j: number) => `y = ${p.Y[j]}`;
    const moTa = (v: { x?: number; y?: number }) => [v.x !== undefined ? xv(v.x) : '', v.y !== undefined ? yv(v.y) : ''].filter(Boolean).join(', ');
    giaiThich = (
      <p>
        <strong>{chon} P(x, y)</strong> nghĩa là {NGHIA[chon]}.{' '}
        {r.dung ? (
          r.nhanChung.length > 0 && <>Nhân chứng (tô xanh): {r.nhanChung.map(moTa).join('; ')}.</>
        ) : r.phanViDu.length > 0 ? (
          <>Phản ví dụ (tô đỏ): {r.phanViDu.map(moTa).join('; ')}.</>
        ) : (
          <>Không có hàng/cột/ô nào thoả.</>
        )}
      </p>
    );
  }

  return (
    <Demo
      title={tieu_de ?? 'Lượng từ trên bảng P(x, y)'}
      controls={
        <>
          <Select label="Vị từ P(x, y)" value={id} options={Object.entries(PRESET_LUONG_TU).map(([value, v]) => ({ value, label: v.ten }))} onChange={doi} />
          <div class="ctrr-luong-tu" role="group" aria-label="Các mệnh đề">
            {LUONG_TU.map((d) => (
              <button type="button" key={d} aria-pressed={chon === d} onClick={() => setChon(chon === d ? null : d)} class={kq[d].dung ? 'dung' : 'sai'}>
                {d} P(x, y): {kq[d].dung ? 'Đúng' : 'Sai'}
              </button>
            ))}
          </div>
        </>
      }
      readout={giaiThich ?? <p>Bấm một mệnh đề để xem nhân chứng hoặc phản ví dụ; bấm ô để đổi giá trị P(x, y).</p>}
      note={`Hàng: x ∈ {${p.X.join(', ')}}; cột: y ∈ {${p.Y.join(', ')}}. Ô bằng 1 khi P(x, y) đúng.`}
    >
      <div class="ctrr-scroll">
        <table class="ctrr-bang">
          <thead>
            <tr>
              <th>x \ y</th>
              {p.Y.map((y) => (
                <th key={y} class="bien">{y}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {bang.map((r, i) => (
              <tr key={i}>
                <th class="bien">{p.X[i]}</th>
                {r.map((c, j) => (
                  <td key={j} class={`${c ? 'bat' : ''} ${lop(i, j)}`.trim() || undefined}>
                    <button type="button" class="o" aria-label={`P(${p.X[i]}, ${p.Y[j]})`} onClick={() => lat(i, j)}>
                      {c ? '1' : '0'}
                    </button>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Demo>
  );
}
