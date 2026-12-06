/** Công cụ cấp id cho câu Thực chiến và bộ luyện (npm run them-thuc-chien). */
import { describe, expect, it } from 'vitest';
import { nextIds, planThem } from '../../scripts/lib/them-thuc-chien.ts';

describe('nextIds', () => {
  it('cấp id tuần tự sau số lớn nhất đã có, không trùng', () => {
    expect(nextIds(['tc-0001', 'tc-0007', 'ghi-chu'], 'tc', 2)).toEqual(['tc-0008', 'tc-0009']);
    expect(nextIds([], 'tc')).toEqual(['tc-0001']);
    expect(nextIds(['bo-002'], 'bo')).toEqual(['bo-003']);
    expect(nextIds([], 'bo')).toEqual(['bo-001']);
  });
});

const C = 'src/content/cau-thi/m';
const D = 'src/content/de-thi/m';

describe('planThem', () => {
  it('câu lẻ (không thuộc bộ nào)', () => {
    const out = planThem({}, { mon: 'm', so: 2 });
    expect(Object.keys(out)).toEqual([`${C}/tc-0001.mdx`, `${C}/tc-0002.mdx`]);
    const f = out[`${C}/tc-0001.mdx`]!;
    expect(f).toMatch(/^---\nbai: \[/);
    expect(f).toMatch(/\nmuc: /);
    expect(f).toMatch(/<LoiGiai>/);
    expect(f).not.toMatch(/bo_de/);
  });
  it('bộ luyện mới kèm các câu, có thời gian', () => {
    const out = planThem({ [`${D}/bo-001.yaml`]: 'giu_cho: false\n' }, { mon: 'm', so: 2, bo: 'moi', thoi_gian: 90, bai: ['m/c/b'] });
    expect(out[`${D}/bo-002.yaml`]).toMatch(/thoi_gian: 90/);
    expect(out[`${C}/tc-0001.mdx`]).toMatch(/bai: \[m\/c\/b\]/);
    expect(out[`${C}/tc-0001.mdx`]).toMatch(/bo_de: bo-002\nthu_tu: 1\n/);
    expect(out[`${C}/tc-0002.mdx`]).toMatch(/bo_de: bo-002\nthu_tu: 2\n/);
  });
  it('bộ mới không có thời gian: không ghi thoi_gian', () => {
    const out = planThem({}, { mon: 'm', so: 1, bo: 'moi' });
    expect(out[`${D}/bo-001.yaml`]).not.toMatch(/^thoi_gian/m);
  });
  it('thêm câu vào bộ có sẵn: thứ tự nối tiếp', () => {
    const files = {
      [`${D}/bo-001.yaml`]: 'thoi_gian: 60\n',
      [`${C}/tc-0003.mdx`]: '---\nbai: [m/c/b]\nmuc: van-dung\nbo_de: bo-001\nthu_tu: 2\n---\n',
      [`${C}/tc-0004.mdx`]: '---\nbai: [m/c/b]\nmuc: van-dung\n---\n',
    };
    const out = planThem(files, { mon: 'm', so: 1, bo: 'bo-001' });
    expect(Object.keys(out)).toEqual([`${C}/tc-0005.mdx`]);
    expect(out[`${C}/tc-0005.mdx`]).toMatch(/bo_de: bo-001\nthu_tu: 3\n/);
  });
  it('báo lỗi khi bộ không tồn tại hoặc môn sai dạng', () => {
    expect(() => planThem({}, { mon: 'm', bo: 'bo-009' })).toThrow(/bo-009/);
    expect(() => planThem({}, { mon: 'Môn A' })).toThrow(/môn/);
  });
});
