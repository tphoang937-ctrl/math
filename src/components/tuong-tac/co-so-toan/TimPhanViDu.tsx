import { useState } from 'preact/hooks';
import { Demo, Select, Slider } from '../core';
import { Tex } from '../core';
import { GIA_THUYET, firstCounterexample } from './lib/chung-minh';
import './co-so-toan.css';

const HIEN_TOI_DA = 60;

/**
 * Thử một giả thuyết "∀n: P(n)" với n tăng dần. Đúng ở nhiều n chưa phải chứng minh;
 * chỉ cần một phản ví dụ là mệnh đề sai.
 */
export default function TimPhanViDu({ gia_thuyet = 'euler' }: { gia_thuyet?: string }) {
  const [id, setId] = useState(gia_thuyet);
  const g = GIA_THUYET.find((x) => x.id === id) ?? GIA_THUYET[0];
  const [N, setN] = useState(g.n0 + 10);
  const [quetHet, setQuetHet] = useState(false);

  const choose = (v: string) => {
    const h = GIA_THUYET.find((x) => x.id === v)!;
    setId(v);
    setN(h.n0 + 10);
    setQuetHet(false);
  };
  const find = () => {
    const c = firstCounterexample(g, g.max);
    setN(c ?? g.max);
    setQuetHet(c === null);
  };

  const bad = firstCounterexample(g, N);
  const last = bad ?? N;
  const from = Math.max(g.n0, last - HIEN_TOI_DA + 1);
  const ns: number[] = [];
  for (let n = from; n <= last; n++) ns.push(n);

  let readout;
  if (bad !== null)
    readout = (
      <p>
        <strong class="cst-loi">Phản ví dụ.</strong> {g.chiTiet(bad)}. Chỉ một trường hợp sai là đủ kết luận mệnh đề{' '}
        <strong>SAI</strong>, dù {bad - g.n0} trường hợp trước đó đều đúng.
      </p>
    );
  else
    readout = (
      <>
        <p>
          Đúng với mọi n từ {g.n0} đến {N} ({N - g.n0 + 1} trường hợp). Điều này <strong>chưa đủ</strong> để kết luận mệnh đề đúng với
          mọi n: phải có một chứng minh.
        </p>
        {quetHet && g.thucTe === 'dung' && <p class="cst-tot">Mệnh đề này đúng; chứng minh bằng quy nạp (xem bài Quy nạp toán học).</p>}
        {quetHet && g.thucTe === 'chua-biet' && (
          <p>
            Đây là giả thuyết Goldbach: máy tính đã kiểm tới cỡ 4·10¹⁸ mà chưa thấy phản ví dụ, nhưng đến nay chưa ai chứng minh hay bác bỏ.
          </p>
        )}
        {quetHet && g.thucTe === 'sai' && <p>Không có phản ví dụ trong phạm vi quét được của minh hoạ.</p>}
      </>
    );

  return (
    <Demo
      title="Thử ví dụ hay chứng minh?"
      controls={
        <>
          <Select label="Giả thuyết" value={id} options={GIA_THUYET.map((x) => ({ value: x.id, label: x.ten }))} onChange={choose} />
          <Slider
            label="Kiểm đến n ="
            value={N}
            min={g.n0}
            max={g.max}
            step={1}
            onChange={(v) => {
              setN(Math.round(v));
              setQuetHet(false);
            }}
            format={(v) => String(Math.round(v))}
          />
          <button type="button" class="cst-nut" onClick={find}>
            Tìm phản ví dụ
          </button>
        </>
      }
      readout={readout}
    >
      <p style="text-align:center">
        <Tex class="cst-tex" tex={g.tex} />
      </p>
      <div class="cst-truc">
        {from > g.n0 && <span class="tt-note">… {from - g.n0} trường hợp đầu đều đúng …</span>}
        {ns.map((n) => {
          const ok = g.test(n);
          return (
            <span key={n} class={`cst-the ${ok ? 'cst-dung' : 'cst-sai'}`} title={g.chiTiet(n)}>
              {n} {ok ? '✓' : '✗'}
            </span>
          );
        })}
      </div>
    </Demo>
  );
}
