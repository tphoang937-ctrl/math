import { useMemo, useState } from 'preact/hooks';
import { Demo, Slider, Toggle } from '../core';
import { countSamples, listSamples, formulaLatex } from './lib/to-hop';
import { Tex } from '../core';
import './xac-suat.css';

const GIOI_HAN = 210;

/**
 * Bốn cách lấy k phần tử từ n phần tử: có/không thứ tự × có/không hoàn lại.
 * Liệt kê mọi kết quả (tối đa GIOI_HAN) để người học đếm tận tay rồi đối chiếu công thức.
 */
export default function BonCachLayMau({ n: n0 = 4, k: k0 = 2 }: { n?: number; k?: number }) {
  const [n, setN] = useState(n0);
  const [k, setK] = useState(k0);
  const [ordered, setOrdered] = useState(false);
  const [replace, setReplace] = useState(false);
  const how = { ordered, replace };
  const total = countSamples(n, k, how);
  const list = useMemo(() => listSamples(n, k, how, GIOI_HAN), [n, k, ordered, replace]);
  const open = ordered ? '(' : '{';
  const close = ordered ? ')' : '}';
  return (
    <Demo
      title="Bốn cách lấy k phần tử từ n phần tử"
      controls={
        <>
          <Slider label="n (số phần tử để chọn)" value={n} min={1} max={8} step={1} onChange={(v) => setN(Math.round(v))} format={(v) => String(Math.round(v))} />
          <Slider label="k (số lần lấy)" value={k} min={0} max={6} step={1} onChange={(v) => setK(Math.round(v))} format={(v) => String(Math.round(v))} />
          <Toggle label="Có phân biệt thứ tự" checked={ordered} onChange={setOrdered} />
          <Toggle label="Có hoàn lại (được lặp)" checked={replace} onChange={setReplace} />
        </>
      }
      readout={
        <p>
          <strong>{total.toLocaleString('vi-VN')} cách</strong> — {ordered ? (replace ? 'chỉnh hợp lặp' : 'chỉnh hợp') : replace ? 'tổ hợp lặp' : 'tổ hợp'}:{' '}
          <Tex class="xs-tex" tex={formulaLatex(n, k, how)} />
        </p>
      }
      note={
        ordered
          ? 'Có thứ tự: (1, 2) và (2, 1) là hai kết quả khác nhau.'
          : 'Không thứ tự: {1, 2} và {2, 1} là cùng một kết quả, nên mỗi bộ chỉ viết một lần theo thứ tự tăng dần.'
      }
    >
      <div class="xs-danh-sach" aria-label="Danh sách các kết quả">
        {list.map((s, i) => (
          <span key={i} class="xs-bo">
            {open}
            {s.join(', ')}
            {close}
          </span>
        ))}
        {total > list.length && <span class="xs-them">… và {(total - list.length).toLocaleString('vi-VN')} kết quả nữa</span>}
        {total === 0 && <span class="xs-them">Không lấy được: không hoàn lại thì cần k ≤ n.</span>}
      </div>
    </Demo>
  );
}
