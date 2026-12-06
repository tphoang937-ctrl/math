import { useState } from 'preact/hooks';
import { Demo, NumberInput, Select, Tex } from '../../core';
import { ps } from '../lib/phan-so';
import { coSoTuHe, hangHe, heSoNguyen, quanHePhuThuoc, toHopTex } from '../lib/khong-gian';
import { toNumber } from '../lib/phan-so';
import { chiSo } from './chung/chu';
import Khung3D, { type Tone } from './chung/Khung3D';

type V3 = [number, number, number];

export interface KhongGianSinh3DProps {
  /** 1 tới 3 vectơ của ℝ³, toạ độ nguyên */
  he?: V3[];
  tieuDe?: string;
}

const TONE: Tone[] = ['chinh', 'nhan', 'tot'];
const MAU: Record<string, V3[]> = {
  'doc-lap': [
    [2, 0, 1],
    [0, 2, 1],
    [1, 1, 3],
  ],
  'dong-phang': [
    [2, 0, 1],
    [0, 2, 1],
    [1, 1, 1],
  ],
  'cung-phuong': [
    [1, 1, 2],
    [-1, -1, -2],
    [2, 2, 4],
  ],
};

/**
 * Không gian sinh bởi 1–3 vectơ trong ℝ³: đường thẳng, mặt phẳng hay cả ℝ³, tuỳ hạng của hệ.
 * Khi hệ phụ thuộc, hiện một quan hệ tuyến tính cụ thể; luôn hiện một cơ sở của span chọn từ hệ.
 */
export default function KhongGianSinh3D({ he: he0 = MAU['dong-phang']!, tieuDe }: KhongGianSinh3DProps) {
  const [he, setHe] = useState<V3[]>(he0.map((v) => [...v] as V3));
  const [quay, setQuay] = useState(0.6);
  const [nghieng, setNghieng] = useState(0.35);
  const [mau, setMau] = useState('');
  const ten = he.map((_, i) => `v${chiSo(i + 1)}`);
  const tenTex = he.map((_, i) => `v_{${i + 1}}`);

  const P = he.map((v) => v.map((x) => ps(x)));
  const r = hangHe(P);
  const qh = quanHePhuThuoc(P);
  const quanHe = qh && heSoNguyen(qh);
  const coSo = coSoTuHe(P).chiSo;
  const cs = coSo.map((i) => he[i]!);
  const loai =
    r === 0 ? 'chỉ gồm vectơ 0' : r === 1 ? 'một đường thẳng qua gốc' : r === 2 ? 'một mặt phẳng qua gốc' : 'cả ℝ³';

  const sua = (i: number, j: number, x: number) => {
    setMau('');
    setHe(he.map((v, a) => (a === i ? (v.map((y, b) => (b === j ? Math.round(x) : y)) as V3) : v)));
  };
  const R = Math.max(3, ...he.flat().map(Math.abs)) + 0.5;

  return (
    <Demo
      title={tieuDe ?? 'Không gian sinh bởi một hệ vectơ trong ℝ³'}
      controls={
        <>
          <Select
            label="Hệ mẫu"
            value={mau}
            options={[
              { value: '', label: '(chọn để nạp)' },
              { value: 'doc-lap', label: 'Ba vectơ độc lập' },
              { value: 'dong-phang', label: 'Ba vectơ đồng phẳng' },
              { value: 'cung-phuong', label: 'Ba vectơ cùng phương' },
            ]}
            onChange={(k) => {
              setMau(k);
              if (k) setHe(MAU[k]!.map((v) => [...v] as V3));
            }}
          />
          <Select
            label="Số vectơ"
            value={String(he.length)}
            options={[1, 2, 3].map((n) => ({ value: String(n), label: String(n) }))}
            onChange={(s) => {
              const n = Number(s);
              const goc = [...he, ...MAU['doc-lap']!.slice(he.length)];
              setMau('');
              setHe(goc.slice(0, n).map((v) => [...v] as V3));
            }}
          />
          <div class="dstt-toa-do">
            {he.map((v, i) => (
              <fieldset key={i} class={`tt-${TONE[i]}`}>
                <legend>{ten[i]} = (x; y; z)</legend>
                {(['x', 'y', 'z'] as const).map((tr, j) => (
                  <NumberInput key={tr} label={`${ten[i]}, toạ độ ${tr}`} value={v[j]} step={1} onChange={(x) => sua(i, j, x)} />
                ))}
              </fieldset>
            ))}
          </div>
        </>
      }
      readout={
        <div>
          <p data-hang={r}>
            Hạng của hệ: <strong>{r}</strong>. Không gian sinh span{'{'}
            {ten.join(', ')}
            {'}'} là <strong>{loai}</strong> (số chiều {r}).
          </p>
          {quanHe ? (
            <p data-quan-he={quanHe.map(toNumber).join(',')}>
              Hệ <strong>phụ thuộc tuyến tính</strong> (hạng {r} &lt; {he.length} vectơ). Một quan hệ:{' '}
              <Tex tex={`${toHopTex(quanHe, tenTex)} = 0`} />.
            </p>
          ) : (
            <p>
              Hệ <strong>độc lập tuyến tính</strong>: hạng bằng số vectơ ({r}), chỉ có tổ hợp tầm thường bằng 0.
            </p>
          )}
          {r > 0 && (
            <p>
              Một cơ sở của span chọn từ hệ: {'{'}
              {coSo.map((i) => ten[i]).join(', ')}
              {'}'}.
            </p>
          )}
        </div>
      }
      note="Sửa toạ độ các vectơ (số nguyên) hoặc nạp hệ mẫu. Kéo khung hình (hoặc chọn khung rồi bấm phím mũi tên) để xoay và nhìn mặt phẳng từ nhiều phía."
    >
      <Khung3D
        quay={quay}
        nghieng={nghieng}
        onXoay={(q, n) => {
          setQuay(q);
          setNghieng(n);
        }}
        R={R}
        nhan={`Hệ ${he.length} vectơ trong không gian ba chiều, span là ${loai}`}
        vecto={he.map((v, i) => ({ to: v, tone: TONE[i], nhan: ten[i] }))}
        duongThang={r === 1 ? [{ huong: cs[0]!, tone: 'phu', dut: true }] : []}
        matPhang={r === 2 ? [{ coSo: cs, tone: 'phu' }] : []}
        toCaKhoi={r === 3 ? 'phu' : undefined}
      />
    </Demo>
  );
}
