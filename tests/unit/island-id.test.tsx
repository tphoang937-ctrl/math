// @vitest-environment jsdom
/**
 * Hai minh hoạ (hai island Preact) trên cùng một trang không được sinh trùng id bằng useId.
 * Lỗi gốc: Preact 11 đọc "mask" của useId trên component gốc, còn renderer của Astro gắn mask
 * theo island lên vnode, nên island nào cũng bắt đầu từ "P0-0": nhãn của minh hoạ thứ hai trỏ vào
 * điều khiển của minh hoạ thứ nhất. Test chạy qua đúng renderer (SSR + hydrate) mà astro.config dùng.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { useId, useState } from 'preact/hooks';
import { Select, Slider } from '../../src/components/tuong-tac/core';
import { timIdTrung } from '../../src/lib/id-trung';
import mayChu from '../../src/lib/island/may-chu';
import trinhDuyet from '../../src/lib/island/trinh-duyet';

function MinhHoa({ ten }: { ten: string }) {
  const [k, setK] = useState('a');
  const [v, setV] = useState(1);
  const clip = useId();
  return (
    <div data-ten={ten}>
      <Select label={`Chọn ${ten}`} value={k} options={[{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }]} onChange={setK} />
      <Slider label={`Tham số ${ten}`} value={v} min={0} max={2} onChange={setV} />
      <svg>
        <clipPath id={clip}>
          <rect width="1" height="1" />
        </clipPath>
        <g clip-path={`url(#${clip})`} />
      </svg>
      <output>{k}</output>
    </div>
  );
}

type Render = { html: string; attrs: Record<string, string> };

async function ssr(result: object, ten: string): Promise<Render> {
  return (await mayChu.renderToStaticMarkup.call({ result }, MinhHoa, { ten }, {}, { hydrate: 'visible', astroStaticSlot: true })) as Render;
}

/** Dựng trang như Astro: mỗi island là <astro-island ssr> chứa HTML SSR và thuộc tính renderer trả về. */
async function trang(n: number) {
  const result = {};
  const islands: HTMLElement[] = [];
  for (let i = 0; i < n; i++) {
    const { html, attrs } = await ssr(result, `M${i + 1}`);
    const el = document.createElement('astro-island');
    el.setAttribute('ssr', '');
    el.setAttribute('uid', `u${i}`);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    el.innerHTML = html;
    document.body.appendChild(el);
    islands.push(el);
  }
  return islands;
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('id của island Preact', () => {
  it('SSR: hai island trên một trang không trùng id', async () => {
    const result = {};
    const a = await ssr(result, 'M1');
    const b = await ssr(result, 'M2');
    expect(timIdTrung(a.html + b.html)).toEqual({});
  });

  it('SSR ổn định: cùng vị trí island thì cùng id (build lại không đổi HTML)', async () => {
    const lan1 = await ssr({}, 'M1');
    const lan2 = await ssr({}, 'M1');
    expect(lan1.html).toBe(lan2.html);
  });

  it('hydrate giữ đúng id SSR, không trùng, nhãn trỏ vào điều khiển của chính island', async () => {
    const islands = await trang(3);
    const truoc = islands.map((el) => el.innerHTML);
    for (const el of islands) await trinhDuyet(el)(MinhHoa, { ten: el.querySelector('[data-ten]')!.getAttribute('data-ten') }, {}, { client: 'visible' });
    expect(islands.map((el) => el.innerHTML)).toEqual(truoc);
    expect(timIdTrung(document.body.innerHTML)).toEqual({});
    for (const el of islands) {
      for (const label of el.querySelectorAll('label[for]')) {
        const target = document.getElementById(label.getAttribute('for')!);
        expect(target, label.textContent!).not.toBeNull();
        expect(el.contains(target)).toBe(true);
      }
    }
  });

  it('id hợp lệ cho bộ chọn CSS và url(#…) (bắt đầu bằng chữ cái)', async () => {
    const islands = await trang(2);
    for (const el of islands) for (const n of el.querySelectorAll('[id]')) expect(n.id).toMatch(/^[A-Za-z][\w-]*$/);
  });
});
