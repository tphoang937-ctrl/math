import { useRef, useState } from 'preact/hooks';
import { BanPhimKyHieu, BO_KY_HIEU, Demo, KetQuaCho, KhungCho, Slider, Tex } from '../core';
import { ParseError, parse, variables } from './lib/logic';
import { bangGiaTri, vietHangTu } from './lib/bool';

export interface HamBoolBangProps {
  /** tên các biến (2 đến 4) */
  bien?: string[];
  /** các từ tối tiểu ban đầu (f = 1) */
  minterms?: number[];
  tieu_de?: string;
}

const TEN = ['x', 'y', 'z', 't'];

export default function HamBoolBang({ bien = ['x', 'y', 'z'], minterms = [], tieu_de }: HamBoolBangProps) {
  const [B, setB] = useState(bien);
  const [f, setF] = useState<Set<number>>(new Set(minterms));
  const [bt, setBt] = useState('');
  const [loi, setLoi] = useState<string | null>(null);
  const o = useRef<HTMLInputElement>(null);
  const n = B.length;
  const full = 2 ** n - 1;
  const bit = (i: number, k: number) => (i >> (n - 1 - k)) & 1;

  const doiSoBien = (k: number) => {
    setB(TEN.slice(0, k));
    setF(new Set());
    setBt('');
    setLoi(null);
  };
  const lat = (i: number) => {
    const g = new Set(f);
    if (g.has(i)) g.delete(i);
    else g.add(i);
    setF(g);
  };
  const dien = (s: string) => {
    setBt(s);
    if (!s.trim()) return setLoi(null);
    try {
      const e = parse(s);
      const la = variables(e).filter((v) => !B.includes(v));
      if (la.length) return setLoi(`Biến ${la.join(', ')} không thuộc ${B.join(', ')}.`);
      setF(new Set(bangGiaTri(e, B)));
      setLoi(null);
    } catch (err) {
      setLoi(err instanceof ParseError ? err.message : String(err));
    }
  };

  const ds = Array.from({ length: 2 ** n }, (_, i) => i);
  const mot = ds.filter((i) => f.has(i));
  const khong = ds.filter((i) => !f.has(i));
  const tuToiTieu = (i: number, kieu: 'boole' | 'latex') => vietHangTu({ mask: full, gia_tri: i }, B, kieu);
  const tuToiDai = (i: number, kieu: 'boole' | 'latex') =>
    `(${B.map((b, k) => (bit(i, k) ? (kieu === 'latex' ? `\\overline{${b}}` : `${b}'`) : b)).join(' + ')})`;
  const dnf = (kieu: 'boole' | 'latex') => (mot.length ? mot.map((i) => tuToiTieu(i, kieu)).join(' + ') : '0');
  const cnf = (kieu: 'boole' | 'latex') => (khong.length ? khong.map((i) => tuToiDai(i, kieu)).join('') : '1');

  return (
    <Demo
      title={tieu_de ?? 'Hàm Boole cho bằng bảng → dạng chính tắc'}
      controls={
        <>
          <Slider label="Số biến" value={n} min={2} max={4} step={1} onChange={doiSoBien} format={String} />
          <label class="ctrr-input">
            <span>Điền từ biểu thức (ví dụ x'y + z)</span>
            <input ref={o} type="text" value={bt} onInput={(e) => dien((e.target as HTMLInputElement).value)} spellcheck={false} autocomplete="off" />
          </label>
          <BanPhimKyHieu ky_hieu={BO_KY_HIEU.boole} o_nhap={o} nhac_go_tat />
          <div class="tt-buttons">
            <button type="button" onClick={() => (setF(new Set()), setBt(''))}>
              f ≡ 0
            </button>
            <button type="button" onClick={() => (setF(new Set(ds)), setBt(''))}>
              f ≡ 1
            </button>
          </div>
        </>
      }
      readout={
        <KetQuaCho dang_cho={!!loi} loi={loi} co_hinh_cu>
          <p data-testid="minterm">
            f = 1 tại {mot.length} trong {2 ** n} dòng
            {mot.length ? `: f = Σ m(${mot.join(', ')})` : ''}.
          </p>
          <p>Dạng tuyển chính tắc (tổng các từ tối tiểu):</p>
          <div class="ctrr-cong-thuc" data-testid="dnf" data-van-ban={`f = ${dnf('boole')}`}>
            <Tex tex={`f = ${dnf('latex')}`} />
          </div>
          <p>Dạng hội chính tắc (tích các từ tối đại):</p>
          <div class="ctrr-cong-thuc" data-testid="cnf" data-van-ban={`f = ${cnf('boole')}`}>
            <Tex tex={`f = ${cnf('latex')}`} />
          </div>
        </KetQuaCho>
      }
      note="Bấm ô ở cột f để đổi 0 ↔ 1. Mỗi dòng có f = 1 góp một từ tối tiểu vào dạng tuyển; mỗi dòng có f = 0 góp một từ tối đại vào dạng hội."
    >
      <KhungCho dang_cho={!!loi}>
        <div class="ctrr-scroll">
          <table class="ctrr-bang">
            <thead>
              <tr>
                <th>m</th>
                {B.map((b) => (
                  <th key={b}>{b}</th>
                ))}
                <th>f</th>
                <th>từ tối tiểu</th>
              </tr>
            </thead>
            <tbody>
              {ds.map((i) => {
                const gt = B.map((_, k) => bit(i, k));
                return (
                  <tr key={i} class={f.has(i) ? 'chon' : ''}>
                    <td class="bien">{i}</td>
                    {gt.map((v, k) => (
                      <td key={k}>{v}</td>
                    ))}
                    <td class={`ket-qua ${f.has(i) ? 'bat' : ''}`}>
                      <button type="button" class="o" aria-label={`f(${gt.join(', ')})`} aria-pressed={f.has(i)} onClick={() => lat(i)}>
                        {f.has(i) ? 1 : 0}
                      </button>
                    </td>
                    <td class={f.has(i) ? '' : 'bien'}>
                      <Tex tex={tuToiTieu(i, 'latex')} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </KhungCho>
    </Demo>
  );
}
