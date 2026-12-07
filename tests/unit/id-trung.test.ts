/**
 * Kiểm tra "không id trùng trên một trang": hàm quét HTML dùng cho script kiểm tra bản build
 * và test e2e. Viết trước src/lib/id-trung.ts (TDD).
 */
import { describe, expect, it } from 'vitest';
import { timIdTrung } from '../../src/lib/id-trung';

describe('timIdTrung', () => {
  it('trả về các id xuất hiện nhiều lần cùng số lần', () => {
    const html = '<div id="a"></div><input id="P0-0"><select id="P0-0"></select><clipPath id="clip-x"></clipPath><g id="clip-x"/>';
    expect(timIdTrung(html)).toEqual({ 'P0-0': 2, 'clip-x': 2 });
  });

  it('không có id trùng thì trả về rỗng', () => {
    expect(timIdTrung('<p id="a"></p><p id="b"></p><p data-id="a"></p>')).toEqual({});
  });

  it('nhận id không có ngoặc kép hoặc ngoặc đơn', () => {
    expect(timIdTrung("<p id=x></p><p id='x'></p>")).toEqual({ x: 2 });
  });

  it('bỏ qua chữ "id=" trong script, style, chú thích và <template>', () => {
    const html =
      '<p id="a"></p><script>el.innerHTML = \'<p id="a"></p>\'</script><style>[id="a"]{}</style>' +
      '<!-- <p id="a"> --><template><p id="a"></p></template>';
    expect(timIdTrung(html)).toEqual({});
  });

  it('không nhầm thuộc tính khác kết thúc bằng id', () => {
    expect(timIdTrung('<p id="a"></p><p data-preact-island-id="a" uid="a" aria-valuenow="1"></p>')).toEqual({});
  });
});
