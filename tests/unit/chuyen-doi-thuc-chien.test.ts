/** Chuyển dữ liệu đề thi dạng cũ (đề + câu mã hoá thông tin đề) sang câu Thực chiến / bộ luyện ẩn danh. */
import { describe, expect, it } from 'vitest';
import { convertLegacy } from '../../scripts/lib/chuyen-doi-thuc-chien.ts';

const SOL = '<LoiGiai>\n\n**Bước 1.** a.\n\n**Bước 2.** b.\n\n</LoiGiai>\n';
const q = (fm: string, de: string) => `---\nde_thi: m/${de}\n${fm}bai: [m/c/b]\nmuc: van-dung\nloai_loi_giai: tu-soan\n---\n\nĐề $x \\ne 1$.\n\n${SOL}`;

const legacy = () => ({
  'src/content/de-thi/m/bo-001.yaml': 'thoi_gian: 30\n',
  'src/content/cau-thi/m/tc-0001.mdx': '---\nbai: [m/c/b]\nmuc: van-dung\n---\n\nĐề.\n',
  'src/content/de-thi/m/ck-2024-2025-hk1-01.yaml':
    'mon: m\nloai_ky_thi: cuoi-ky\nnam_hoc: 2024-2025\nhoc_ky: 1\nma_de: "01"\nthoi_gian: 90\ntai_lieu: m-de-ck\n',
  'src/content/de-thi/m/gk-2023-2024.yaml': 'mon: m\nloai_ky_thi: giua-ky\nnam_hoc: 2023-2024\ntai_lieu: m-de-gk\ngiu_cho: true\n',
  'src/content/cau-thi/m/ck-2024-2025-hk1-01/cau-02.mdx': q('so_cau: 2\ndiem: 1.5\ntrang: "tr. 2"\n', 'ck-2024-2025-hk1-01'),
  'src/content/cau-thi/m/ck-2024-2025-hk1-01/cau-01-b.mdx': q('so_cau: 1\ny: b\n', 'ck-2024-2025-hk1-01'),
  'src/content/cau-thi/m/ck-2024-2025-hk1-01/cau-01-a.mdx': q('so_cau: 1\ny: a\n', 'ck-2024-2025-hk1-01'),
  'src/content/cau-thi/m/gk-2023-2024/cau-01.mdx': q('so_cau: 1\ngiu_cho: true\n', 'gk-2023-2024'),
  'src/content/bai/m/c/b.mdx': 'không đụng tới',
});

describe('convertLegacy', () => {
  const { write, remove, idMap } = convertLegacy(legacy());
  it('xoá file dạng cũ, không đụng file đã ở dạng mới', () => {
    expect(remove.sort()).toEqual([
      'src/content/cau-thi/m/ck-2024-2025-hk1-01/cau-01-a.mdx',
      'src/content/cau-thi/m/ck-2024-2025-hk1-01/cau-01-b.mdx',
      'src/content/cau-thi/m/ck-2024-2025-hk1-01/cau-02.mdx',
      'src/content/cau-thi/m/gk-2023-2024/cau-01.mdx',
      'src/content/de-thi/m/ck-2024-2025-hk1-01.yaml',
      'src/content/de-thi/m/gk-2023-2024.yaml',
    ]);
    expect(Object.keys(write).sort()).toEqual([
      'src/content/cau-thi/m/tc-0002.mdx',
      'src/content/cau-thi/m/tc-0003.mdx',
      'src/content/cau-thi/m/tc-0004.mdx',
      'src/content/cau-thi/m/tc-0005.mdx',
      'src/content/de-thi/m/bo-002.yaml',
      'src/content/de-thi/m/bo-003.yaml',
    ]);
  });
  it('bộ luyện chỉ giữ thời gian, giữ chỗ và truy vết nguồn nội bộ', () => {
    expect(write['src/content/de-thi/m/bo-002.yaml']).toBe('thoi_gian: 90\nnguon_noi_bo: m-de-ck\n');
    expect(write['src/content/de-thi/m/bo-003.yaml']).toBe('giu_cho: true\nnguon_noi_bo: m-de-gk\n');
  });
  it('câu: bỏ thông tin đề, giữ bài, mức độ, điểm; thứ tự trong bộ theo số câu', () => {
    const a = write['src/content/cau-thi/m/tc-0002.mdx']!;
    expect(a).toBe(
      `---\nbai: [m/c/b]\nmuc: van-dung\nloai_loi_giai: tu-soan\nbo_de: bo-002\nthu_tu: 1\nnguon_noi_bo: m-de-ck\n---\n\nĐề $x \\ne 1$.\n\n${SOL}`,
    );
    expect(write['src/content/cau-thi/m/tc-0003.mdx']).toMatch(/thu_tu: 2\n/);
    const c = write['src/content/cau-thi/m/tc-0004.mdx']!;
    expect(c).toMatch(/diem: 1.5\n/);
    expect(c).toMatch(/thu_tu: 3\n/);
    expect(c).not.toMatch(/de_thi|so_cau|trang|nam_hoc/);
    expect(write['src/content/cau-thi/m/tc-0005.mdx']).toMatch(/bo_de: bo-003\nthu_tu: 1\ngiu_cho: true\n/);
  });
  it('bản đồ id để giữ tiến độ người học', () => {
    expect(idMap).toEqual({
      'de-thi:m/ck-2024-2025-hk1-01/cau-01-a': 'de-thi:m/tc-0002',
      'de-thi:m/ck-2024-2025-hk1-01/cau-01-b': 'de-thi:m/tc-0003',
      'de-thi:m/ck-2024-2025-hk1-01/cau-02': 'de-thi:m/tc-0004',
      'de-thi:m/gk-2023-2024/cau-01': 'de-thi:m/tc-0005',
    });
  });
  it('thời gian ghi tạm (đề gốc không có, ghi_chu nói "ghi tạm") thì bỏ, không suy đoán', () => {
    const r = convertLegacy({
      'src/content/de-thi/m/gk-2023-2024-hk1.yaml':
        'mon: m\nloai_ky_thi: giua-ky\nnam_hoc: 2023-2024\nthoi_gian: 50\ntai_lieu: x\nghi_chu: "Đề không ghi mã đề và thời gian làm bài; ghi tạm 50 phút như đề khác."\n',
      'src/content/de-thi/m/ck-2023-2024-hk1.yaml':
        'mon: m\nloai_ky_thi: cuoi-ky\nnam_hoc: 2023-2024\nthoi_gian: 90\ntai_lieu: y\nghi_chu: "Đề không ghi học kỳ (ghi tạm học kỳ 1)."\n',
    });
    expect(r.write['src/content/de-thi/m/bo-002.yaml']).toBe('nguon_noi_bo: x\n');
    expect(r.write['src/content/de-thi/m/bo-001.yaml']).toBe('thoi_gian: 90\nnguon_noi_bo: y\n');
  });
  it('thời gian "ước lượng" hoặc đề "không ghi … thời gian" cũng bỏ', async () => {
    const { thoiGianGhiTam } = await import('../../scripts/lib/chuyen-doi-thuc-chien.ts');
    expect(thoiGianGhiTam('Đề không ghi mã đề và thời gian (60 phút là ước lượng); câu 5 không ghi điểm.')).toBe(true);
    expect(thoiGianGhiTam('Ảnh chụp phần đề, không ghi mã đề, học kỳ và thời gian; 45 phút là ước lượng để bấm giờ.')).toBe(true);
    expect(thoiGianGhiTam('Đề thi số 1; sinh viên không được sử dụng tài liệu.')).toBe(false);
    expect(thoiGianGhiTam('Đề không ghi học kỳ; ghi tạm học kỳ 1.')).toBe(false);
  });
  it('chạy lại trên kết quả thì không đổi gì (idempotent)', () => {
    const after: Record<string, string> = { ...legacy() };
    for (const r of remove) delete after[r];
    Object.assign(after, write);
    const again = convertLegacy(after);
    expect(again.write).toEqual({});
    expect(again.remove).toEqual([]);
  });
});
