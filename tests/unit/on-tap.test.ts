/** Trang Ôn tập: thẻ ôn hiện tên bài dễ đọc và dẫn đúng chỗ (bài tập trong bài, câu Thực chiến trong bài gắn với nó). */
import { describe, expect, it } from 'vitest';
import { theOnTap, anchorCauThi } from '../../src/lib/on-tap';

const info = {
  base: '/math',
  tenBai: { 'gt/c/b': 'Giới hạn hàm số' },
  baiCuaCau: { 'gt/tc-0007': 'gt/c/b' },
};

describe('theOnTap', () => {
  it('bài tập: tên bài + số bài tập, dẫn tới đúng bài tập', () => {
    expect(theOnTap('gt/c/b#bt-2', info)).toEqual({ href: '/math/bai/gt/c/b/#bt-2', nhan: 'Giới hạn hàm số – Bài tập 2' });
  });
  it('câu Thực chiến: dẫn về bài học gắn với câu, không lộ id', () => {
    expect(theOnTap('de-thi:gt/tc-0007', info)).toEqual({
      href: `/math/bai/gt/c/b/#${anchorCauThi('gt/tc-0007')}`,
      nhan: 'Giới hạn hàm số – Thực chiến',
    });
  });
  it('id không còn trong lộ trình: vẫn hiện, không có liên kết hỏng', () => {
    expect(theOnTap('x/y/z#bt-1', info)).toEqual({ href: null, nhan: 'x/y/z – Bài tập 1' });
    expect(theOnTap('de-thi:gt/tc-0099', info)).toEqual({ href: null, nhan: 'Câu Thực chiến (không còn trong lộ trình)' });
  });
  it('anchor của câu Thực chiến hợp lệ cho id HTML', () => {
    expect(anchorCauThi('giai-tich-1/tc-0012')).toBe('tc-giai-tich-1-tc-0012');
  });
});
