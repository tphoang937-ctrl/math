/** Bộ gộp danh mục nguồn: mỗi môn một file src/content/nguon/<mon>.yaml (+ tai-lieu.yaml dùng chung). */
import { describe, expect, it } from 'vitest';
import { mergeSources, nguonHienThi } from '../../src/lib/nguon.ts';

const entry = (id: string, extra = '') => `- id: ${id}
  ten: "Tên ${id}.pdf"
  loai: giao-trinh
  so_huu: chia-se
  trang_thai: chua-xac-minh
${extra}`;

describe('mergeSources', () => {
  it('gộp nhiều file, suy ra mon từ tên file', () => {
    const { entries, errors } = mergeSources({
      'giai-tich-1.yaml': entry('giai-tich-1-giao-trinh'),
      'dai-so-tuyen-tinh.yaml': entry('dai-so-tuyen-tinh-bai-giang'),
      'tai-lieu.yaml': entry('chung-sach', '  mon: toan-cho-ml\n'),
    });
    expect(errors).toEqual([]);
    expect(entries.map((e) => [e.id, e.mon])).toEqual([
      ['dai-so-tuyen-tinh-bai-giang', 'dai-so-tuyen-tinh'],
      ['giai-tich-1-giao-trinh', 'giai-tich-1'],
      ['chung-sach', 'toan-cho-ml'],
    ]);
    expect(entries[0]!.file).toBe('dai-so-tuyen-tinh.yaml');
  });
  it('báo lỗi khi trùng id giữa các file', () => {
    const { errors } = mergeSources({
      'tai-lieu.yaml': entry('giai-tich-1-x', '  mon: giai-tich-1\n'),
      'giai-tich-1.yaml': entry('giai-tich-1-x'),
    });
    expect(errors.join('\n')).toMatch(/"giai-tich-1-x" bị trùng/);
  });
  it('id trong file môn phải có tiền tố môn', () => {
    const { errors } = mergeSources({ 'giai-tich-1.yaml': entry('giao-trinh') });
    expect(errors.join('\n')).toMatch(/phải bắt đầu bằng "giai-tich-1-"/);
  });
  it('mon ghi trong mục không được khác tên file', () => {
    const { errors } = mergeSources({ 'giai-tich-1.yaml': entry('giai-tich-1-a', '  mon: xac-suat\n') });
    expect(errors.join('\n')).toMatch(/mon "xac-suat" khác tên file/);
  });
  it('tai-lieu.yaml bắt buộc ghi mon', () => {
    const { errors } = mergeSources({ 'tai-lieu.yaml': entry('chung-a') });
    expect(errors.join('\n')).toMatch(/thiếu mon/);
  });
  it('YAML không phải danh sách hoặc lỗi cú pháp', () => {
    expect(mergeSources({ 'giai-tich-1.yaml': 'id: a' }).errors.join()).toMatch(/phải là một danh sách/);
    expect(mergeSources({ 'giai-tich-1.yaml': '- id: [' }).errors.join()).toMatch(/YAML lỗi/);
  });
  it('file rỗng hợp lệ', () => {
    expect(mergeSources({ 'giai-tich-1.yaml': '' })).toEqual({ entries: [], errors: [] });
  });
});

describe('nguonHienThi', () => {
  it('ẩn tài liệu loại đề thi khỏi mục Nguồn tham khảo (tên/ghi chú chứa thông tin đề), giữ thứ tự phần còn lại', () => {
    const items = [
      { tai_lieu: 'a', doc: { data: { loai: 'giao-trinh' } } },
      { tai_lieu: 'b', doc: { data: { loai: 'de-thi' } } },
      { tai_lieu: 'c', doc: { data: { loai: 'bai-tap' } } },
    ];
    expect(nguonHienThi(items).map((i) => i.tai_lieu)).toEqual(['a', 'c']);
  });
});
