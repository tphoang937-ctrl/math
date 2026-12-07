// @vitest-environment jsdom
/**
 * Id trong thành phần tương tác phải duy nhất trên TOÀN TRANG, dù trang có nhiều island Preact và
 * nhiều bản của cùng một thành phần: nhãn (for), aria-labelledby/-describedby/-controls, và
 * marker/clipPath/mask/gradient SVG (url(#…)) của minh hoạ này không được trỏ sang minh hoạ khác.
 *
 * Lỗi gốc: Preact 11 đọc "mask" của useId trên component gốc, còn renderer của Astro gắn mask theo
 * island lên vnode, nên island nào cũng sinh "P0-0", "P0-1"…; thêm vào đó vài thành phần dùng id cứng
 * (marker `ctrr-mui`, clipPath `clip-<rộng>-<cao>` của Plot). Test chạy qua đúng renderer
 * (SSR + hydrate) mà astro.config dùng.
 */
import { afterEach, describe, expect, it } from 'vitest';
import type { ComponentType } from 'preact';
import { useState } from 'preact/hooks';
import { Plot, Select, Slider, useIdTT } from '../../src/components/tuong-tac/core';
import AnhXaMuiTen from '../../src/components/tuong-tac/cau-truc-roi-rac/AnhXaMuiTen';
import VennTuongTac from '../../src/components/tuong-tac/cau-truc-roi-rac/VennTuongTac';
import SoDoAnhXa from '../../src/components/tuong-tac/co-so-toan/SoDoAnhXa';
import TrucSoKhoang from '../../src/components/tuong-tac/co-so-toan/TrucSoKhoang';
import EpsilonDelta from '../../src/components/tuong-tac/demos/EpsilonDelta';
import { timIdTrung } from '../../src/lib/id-trung';
import mayChu from '../../src/lib/island/may-chu';
import trinhDuyet from '../../src/lib/island/trinh-duyet';

function MinhHoa({ ten }: { ten: string }) {
  const [k, setK] = useState('a');
  const [v, setV] = useState(1);
  const clip = useIdTT('clip');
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

/** Plot cùng kích thước: trước đây clipPath của hai đồ thị cùng id `clip-<rộng>-<cao>` */
function HaiPlot() {
  return (
    <div>
      <Plot x={[0, 1]} y={[0, 1]} width={200} height={150} label="Đồ thị" />
      <Plot x={[0, 1]} y={[0, 1]} width={200} height={150} label="Đồ thị" />
    </div>
  );
}

type Island = [ComponentType<never>, Record<string, unknown>];
type Render = { html: string; attrs: Record<string, string> };

async function ssr(result: object, [C, props]: Island): Promise<Render> {
  return (await mayChu.renderToStaticMarkup.call({ result }, C, props, {}, { hydrate: 'visible', astroStaticSlot: true } as never)) as Render;
}

/** Dựng trang như Astro: mỗi island là <astro-island ssr> chứa HTML SSR và thuộc tính renderer trả về; rồi hydrate. */
async function trang(ds: Island[]) {
  const result = {};
  const islands: HTMLElement[] = [];
  for (const [i, isl] of ds.entries()) {
    const { html, attrs } = await ssr(result, isl);
    const el = document.createElement('astro-island');
    el.setAttribute('ssr', '');
    el.setAttribute('uid', `u${i}`);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    el.innerHTML = html;
    document.body.appendChild(el);
    islands.push(el);
  }
  const ssrHtml = islands.map((el) => el.innerHTML);
  for (const [i, el] of islands.entries()) await trinhDuyet(el)(ds[i]![0], ds[i]![1], {}, { client: 'visible' });
  return { islands, ssrHtml };
}

/** mọi tham chiếu id (for, aria-*, url(#…), href="#…") của island trỏ vào phần tử nằm trong chính island đó */
function thamChieuLech(islands: HTMLElement[]): string[] {
  const lech: string[] = [];
  for (const el of islands) {
    for (const n of el.querySelectorAll('*')) {
      for (const a of n.attributes) {
        let ids: string[] = [];
        if (a.name === 'for' || a.name === 'list') ids = [a.value];
        else if (/^aria-(labelledby|describedby|controls|owns|activedescendant)$/.test(a.name)) ids = a.value.split(/\s+/).filter(Boolean);
        else if ((a.name === 'href' || a.name === 'xlink:href') && a.value.startsWith('#')) ids = [a.value.slice(1)];
        else ids = [...a.value.matchAll(/url\(#([^)]+)\)/g)].map((m) => m[1]!);
        for (const id of ids) {
          const t = document.getElementById(id);
          if (!t || !el.contains(t)) lech.push(`${n.tagName} ${a.name}=${a.value}`);
        }
      }
    }
  }
  return lech;
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('id duy nhất trên toàn trang (nhiều island)', () => {
  it('SSR: hai island cùng thành phần không trùng id', async () => {
    const result = {};
    const a = await ssr(result, [MinhHoa, { ten: 'M1' }]);
    const b = await ssr(result, [MinhHoa, { ten: 'M2' }]);
    expect(timIdTrung(a.html + b.html)).toEqual({});
  });

  it('SSR ổn định: cùng vị trí island thì cùng id (build lại không đổi HTML)', async () => {
    const lan1 = await ssr({}, [MinhHoa, { ten: 'M1' }]);
    const lan2 = await ssr({}, [MinhHoa, { ten: 'M1' }]);
    expect(lan1.html).toBe(lan2.html);
  });

  it('hai bản của cùng thành phần và nhiều thành phần khác nhau: tập id rời nhau, mọi tham chiếu trỏ đúng island', async () => {
    const ds: Island[] = [
      [MinhHoa, { ten: 'M1' }],
      [AnhXaMuiTen, { cap: [['1', 'a'], ['2', 'b']] }],
      [AnhXaMuiTen, { cap: [['1', 'b'], ['3', 'c']] }],
      [EpsilonDelta, {}],
      [EpsilonDelta, {}],
      [HaiPlot, {}],
      [SoDoAnhXa, {}],
      [SoDoAnhXa, {}],
      [TrucSoKhoang, {}],
      [TrucSoKhoang, {}],
      [VennTuongTac, {}],
      [VennTuongTac, {}],
      [MinhHoa, { ten: 'M2' }],
    ];
    const { islands, ssrHtml } = await trang(ds);
    // hydrate giữ nguyên id SSR (không lệch giữa máy chủ và trình duyệt)
    expect(islands.map((el) => el.innerHTML)).toEqual(ssrHtml);
    expect(timIdTrung(document.body.innerHTML)).toEqual({});
    const tapId = islands.map((el) => new Set([...el.querySelectorAll('[id]')].map((n) => n.id)));
    for (let i = 0; i < tapId.length; i++) for (let j = i + 1; j < tapId.length; j++) expect([...tapId[i]!].filter((x) => tapId[j]!.has(x)), `island ${i} và ${j}`).toEqual([]);
    expect(thamChieuLech(islands)).toEqual([]);
    // có tham chiếu thật để kiểm (marker của mũi tên, clipPath của Plot, nhãn của ô nhập)
    expect(document.querySelectorAll('[marker-end^="url(#"]').length).toBeGreaterThan(0);
    expect(document.querySelectorAll('[clip-path^="url(#"]').length).toBeGreaterThan(0);
    expect(document.querySelectorAll('label[for]').length).toBeGreaterThan(4);
  });

  it('nhãn trỏ vào điều khiển của chính island', async () => {
    const { islands } = await trang([[MinhHoa, { ten: 'M1' }], [MinhHoa, { ten: 'M2' }], [MinhHoa, { ten: 'M3' }]]);
    for (const el of islands) {
      for (const label of el.querySelectorAll('label[for]')) {
        const target = document.getElementById(label.getAttribute('for')!);
        expect(target, label.textContent!).not.toBeNull();
        expect(el.contains(target)).toBe(true);
      }
    }
  });

  it('id hợp lệ cho bộ chọn CSS và url(#…) (bắt đầu bằng chữ cái, chỉ chữ số gạch)', async () => {
    const { islands } = await trang([[MinhHoa, { ten: 'M1' }], [AnhXaMuiTen, { cap: [['1', 'a']] }], [HaiPlot, {}]]);
    for (const el of islands) for (const n of el.querySelectorAll('[id]')) expect(n.id).toMatch(/^[A-Za-z][\w-]*$/);
  });
});
