import { useState } from 'preact/hooks';
import { Demo, NumberInput, Select, Tex } from '../../core';
import { ps, toNumber, toTex, toText, laKhong, type PhanSo } from '../lib/phan-so';
import { cacBuocGramSchmidtPS } from '../lib/euclid';
import { chiSo, so } from './chung/chu';
import Khung3D, { type Vecto3D } from './chung/Khung3D';

type V3 = [number, number, number];

export interface GramSchmidt3DProps {
  /** 2 hoặc 3 vectơ của ℝ³, toạ độ nguyên */
  he?: V3[];
}

const MAU: Record<string, V3[]> = {
  'mac-dinh': [
    [2, 1, 0],
    [1, 2, 1],
    [0, 1, 2],
  ],
  'dep': [
    [1, 1, 0],
    [1, 0, 1],
    [0, 1, 1],
  ],
  'phu-thuoc': [
    [1, 2, 0],
    [2, 4, 0],
    [1, 0, 2],
  ],
};

const vTex = (v: PhanSo[]) => `(${v.map(toTex).join(',\\ ')})`;
const vText = (v: PhanSo[]) => v.map(toText).join(',');
const so2 = (x: number) => so(Math.round(x * 100) / 100 + 0);

/**
 * Gram–Schmidt từng bước trong ℝ³: ở bước k, chiếu vₖ lên span{u₁, …, uₖ₋₁} (đường thẳng rồi mặt phẳng),
 * lấy phần còn lại uₖ = vₖ − hình chiếu (vuông góc với mọi uⱼ trước); bước cuối chuẩn hoá.
 */
export default function GramSchmidt3D({ he: he0 = MAU['mac-dinh']! }: GramSchmidt3DProps) {
  const [he, setHe] = useState<V3[]>(he0.map((v) => [...v] as V3));
  const [buoc, setBuoc] = useState(1);
  const [quay, setQuay] = useState(0.7);
  const [nghieng, setNghieng] = useState(0.4);
  const [mau, setMau] = useState('');

  const n = he.length;
  const P = he.map((v) => v.map((x) => ps(x)));
  const cb = cacBuocGramSchmidtPS(P);
  const so3 = (v: PhanSo[]) => v.map(toNumber) as V3;
  const tenV = (i: number) => `v${chiSo(i + 1)}`;
  const tenU = (i: number) => `u${chiSo(i + 1)}`;
  const R = Math.max(3, ...he.flat().map(Math.abs)) + 0.5;

  const sua = (i: number, j: number, x: number) => {
    setMau('');
    setBuoc(1);
    setHe(he.map((v, a) => (a === i ? (v.map((y, b) => (b === j ? Math.round(x) : y)) as V3) : v)));
  };

  const k = buoc - 1; // chỉ số vectơ đang xử lý (khi buoc ≤ n)
  const chuanHoa = buoc > n;
  const hienTai = chuanHoa ? null : cb[k]!;
  const uTruoc = cb.slice(0, chuanHoa ? n : k).map((c, i) => ({ ...c, i })).filter((c) => !c.phuThuoc);

  // hình vẽ
  const vecto: Vecto3D[] = [];
  let duongThang: { huong: number[]; tone?: 'nhat'; dut?: boolean }[] = [];
  let matPhang: { coSo: number[][]; tone?: 'nhat' }[] = [];
  if (!chuanHoa && hienTai) {
    if (uTruoc.length === 1) duongThang = [{ huong: so3(uTruoc[0]!.u), tone: 'nhat', dut: true }];
    if (uTruoc.length === 2) matPhang = [{ coSo: uTruoc.map((c) => so3(c.u)), tone: 'nhat' }];
    uTruoc.forEach((c) => vecto.push({ to: so3(c.u), tone: 'chinh', nhan: tenU(c.i) }));
    vecto.push({ to: so3(P[k]!), tone: 'phu', nhan: tenV(k) });
    if (uTruoc.length > 0) {
      vecto.push({ to: so3(hienTai.hinhChieu), tone: 'nhat', nhan: 'hình chiếu', dut: true, net: 2.5 });
      if (!hienTai.phuThuoc) vecto.push({ from: so3(hienTai.hinhChieu), to: so3(P[k]!), tone: 'tot', dut: true, net: 2 });
    }
    if (!hienTai.phuThuoc) vecto.push({ to: so3(hienTai.u), tone: 'tot', nhan: tenU(k), net: 4 });
  } else {
    uTruoc.forEach((c) => {
      const d = Math.sqrt(toNumber(c.binhPhuongChuan));
      vecto.push({ to: so3(c.u), tone: 'nhat', net: 1.5, dut: true });
      vecto.push({ to: so3(c.u).map((x) => x / d), tone: 'tot', nhan: `e${chiSo(c.i + 1)}`, net: 4 });
    });
  }

  const congThucBuoc = () => {
    if (!hienTai) return null;
    const ten = `u_{${k + 1}}`;
    if (hienTai.dung.length === 0)
      return hienTai.phuThuoc ? (
        <p data-u={vText(hienTai.u)} class="tt-bad">
          {tenV(k)} = 0: vectơ không không góp gì vào không gian sinh, nên bị bỏ qua.
        </p>
      ) : (
        <p data-u={vText(hienTai.u)}>
          <Tex tex={`${ten} = v_{${k + 1}} = ${vTex(hienTai.u)}`} />.{' '}
          {k === 0 ? 'Vectơ đầu tiên giữ nguyên.' : 'Các vectơ trước đều bằng 0 (đã bỏ), chưa có gì để trừ nên giữ nguyên.'}
        </p>
      );
    const tru = hienTai.dung
      .map((j, t) => {
        const c = hienTai.heSo[t]!;
        if (laKhong(c)) return `- 0\\,u_{${j + 1}}`;
        const s = toTex(c);
        return s.startsWith('-') ? `+ ${s.slice(1)}\\,u_{${j + 1}}` : `- ${s}\\,u_{${j + 1}}`;
      })
      .join(' ');
    const congThucHeSo = hienTai.dung
      .map((j) => `\\dfrac{\\langle v_{${k + 1}}, u_{${j + 1}}\\rangle}{\\langle u_{${j + 1}}, u_{${j + 1}}\\rangle}`)
      .join(',\\ ');
    return (
      <>
        <p data-he-so={hienTai.heSo.map(toText).join(',')}>
          Hệ số chiếu <Tex tex={congThucHeSo} /> lần lượt bằng {hienTai.heSo.map(toText).join('; ')}.
        </p>
        <p data-u={vText(hienTai.u)}>
          <Tex tex={`${ten} = v_{${k + 1}} ${tru} = ${vTex(hienTai.u)}`} />
        </p>
        {hienTai.phuThuoc ? (
          <p class="tt-bad">
            {tenU(k)} = 0: {tenV(k)} nằm trong span của các vectơ trước (hệ phụ thuộc tuyến tính), nên bị bỏ qua; số vectơ trực giao thu được ít hơn số vectơ ban đầu.
          </p>
        ) : (
          <p class="tt-ok">
            Kiểm tra: {hienTai.dung.map((j) => `⟨${tenU(k)}, ${tenU(j)}⟩ = 0`).join(', ')}. Phần còn lại vuông góc với{' '}
            {hienTai.dung.length === 1 ? 'đường thẳng' : 'mặt phẳng'} đã có.
          </p>
        )}
      </>
    );
  };

  return (
    <Demo
      title="Trực giao hoá Gram–Schmidt từng bước"
      controls={
        <>
          <button type="button" disabled={buoc <= 1} onClick={() => setBuoc(buoc - 1)}>
            ← Bước trước
          </button>
          <button type="button" disabled={buoc > n} onClick={() => setBuoc(buoc + 1)}>
            Bước sau →
          </button>
          <Select
            label="Hệ mẫu"
            value={mau}
            options={[
              { value: '', label: '(chọn để nạp)' },
              { value: 'mac-dinh', label: 'Ba vectơ độc lập' },
              { value: 'dep', label: 'Hệ cho phân số gọn' },
              { value: 'phu-thuoc', label: 'Có vectơ phụ thuộc' },
            ]}
            onChange={(m) => {
              setMau(m);
              if (m) {
                setHe(MAU[m]!.map((v) => [...v] as V3));
                setBuoc(1);
              }
            }}
          />
          <div class="dstt-toa-do">
            {he.map((v, i) => (
              <fieldset key={i} class="tt-phu">
                <legend>{tenV(i)} = (x; y; z)</legend>
                {(['x', 'y', 'z'] as const).map((tr, j) => (
                  <NumberInput key={tr} label={`${tenV(i)}, toạ độ ${tr}`} value={v[j]} step={1} onChange={(x) => sua(i, j, x)} />
                ))}
              </fieldset>
            ))}
          </div>
        </>
      }
      readout={
        <div data-buoc={buoc}>
          <p>
            <strong>
              {chuanHoa ? `Bước ${buoc}: chuẩn hoá` : `Bước ${buoc}: xử lý ${tenV(k)}`}
            </strong>
            {!chuanHoa && uTruoc.length > 0 && ` (chiếu lên span của ${uTruoc.map((c) => tenU(c.i)).join(', ')} rồi lấy phần còn lại)`}
          </p>
          {congThucBuoc()}
          {chuanHoa && (
            <>
              <p data-binh-phuong-chuan={uTruoc.map((c) => toText(c.binhPhuongChuan)).join(',')}>
                Chia mỗi {'uₖ'} cho độ dài của nó:{' '}
                {uTruoc.map((c, t) => (
                  <span key={c.i}>
                    {t > 0 && ', '}
                    <Tex tex={`\\|u_{${c.i + 1}}\\|^2 = ${toTex(c.binhPhuongChuan)}`} />
                  </span>
                ))}
                .
              </p>
              {uTruoc.map((c) => (
                <p key={c.i}>
                  <Tex tex={`e_{${c.i + 1}} = \\dfrac{u_{${c.i + 1}}}{\\|u_{${c.i + 1}}\\|} = \\dfrac{1}{\\sqrt{${toTex(c.binhPhuongChuan)}}}${vTex(c.u)}`} />{' '}
                  ≈ ({so3(c.u).map((x) => so2(x / Math.sqrt(toNumber(c.binhPhuongChuan)))).join('; ')})
                </p>
              ))}
              <p class="tt-ok">
                Hệ {'{'}
                {uTruoc.map((c) => `e${chiSo(c.i + 1)}`).join(', ')}
                {'}'} trực chuẩn và sinh ra cùng không gian với hệ ban đầu (số chiều {uTruoc.length}).
              </p>
            </>
          )}
        </div>
      }
      note="Bấm Bước sau để đi qua từng vectơ. Mũi tên nét đứt màu nhạt là hình chiếu lên phần đã trực giao hoá; đoạn xanh lá nét đứt nối hình chiếu tới vₖ chính là uₖ dời chỗ. Kéo khung (hoặc dùng phím mũi tên) để xoay và nhìn thấy góc vuông."
    >
      <Khung3D
        quay={quay}
        nghieng={nghieng}
        onXoay={(q, g) => {
          setQuay(q);
          setNghieng(g);
        }}
        R={R}
        nhan={chuanHoa ? 'Cơ sở trực chuẩn thu được' : `Bước ${buoc} của Gram–Schmidt`}
        vecto={vecto}
        duongThang={duongThang}
        matPhang={matPhang}
      />
    </Demo>
  );
}
