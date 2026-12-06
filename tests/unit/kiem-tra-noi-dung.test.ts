/**
 * Test cho script kiểm tra nội dung (scripts/lib/kiem-tra.ts).
 * Viết TRƯỚC khi có mã (TDD): mỗi quy tắc của khung có một test tái hiện vi phạm.
 */
import { describe, expect, it } from 'vitest';
import { checkContent, type Files } from '../../scripts/lib/kiem-tra.ts';

const MON = `ten: Môn A
ten_ngan: A
mo_ta: m
thu_tu: 1
nhom: nen-tang
chuong:
  - id: c1
    ten: Chương 1
    do_kho: 1
    bai:
      - { id: b1, ten: Bài 1, do_kho: 1 }
      - { id: b2, ten: Bài 2, do_kho: 2, tien_quyet: [mon-a/c1/b1] }
  - id: c2
    ten: Chương 2
    do_kho: 2
    bai:
      - { id: b3, ten: Bài 3, do_kho: 2, tien_quyet: [mon-a/c1/b2] }
`;

const TAI_LIEU = `- id: tl-a
  mon: mon-a
  ten: Giáo trình A.pdf
  loai: giao-trinh
  so_huu: chia-se
  trang_thai: giu-cho
- id: tl-de
  mon: mon-a
  ten: De thi A.pdf
  loai: de-thi
  so_huu: chu-du-an
  lien_ket: https://drive.google.com/file/d/abc/view
  trang_thai: da-xac-minh
`;

const SOL = `<LoiGiai>
Bước 1: viết lại biểu thức cho gọn.

Bước 2: áp dụng định nghĩa và kết luận đáp số bằng 7.
</LoiGiai>`;

const ex = (id: string, muc: string, sol = SOL) => `<BaiTap id="${id}" muc="${muc}">
Tính giá trị.
${sol}
</BaiTap>`;

const lesson = (exercises: string, extra = '') => `---
mo_ta: Bài mẫu
thoi_luong: 20
nguon:
  - tai_lieu: tl-a
    vi_tri: "Chương 1"
cap_nhat: 2026-12-06
---

## Trực giác

Ý tưởng.

## Minh hoạ tương tác

<DoThiHam bieu_thuc={["x"]} />

## Định nghĩa

Định nghĩa.

## Ví dụ

Ví dụ.

## Bài tập

${exercises}

## Thực chiến

<ThucChien />

## Sai lầm thường gặp

Sai lầm.
${extra}`;

const DE = `mon: mon-a
loai_ky_thi: cuoi-ky
nam_hoc: 2024-2025
hoc_ky: 1
ma_de: "01"
thoi_gian: 90
tai_lieu: tl-de
`;

const cau = (fm: string, body = `Đề bài câu 1.\n\n${SOL}`) => `---
de_thi: mon-a/ck-2024-2025-hk1-01
so_cau: 1
bai: [mon-a/c1/b1]
muc: thong-hieu
loai_loi_giai: tu-soan
${fm}---

${body}
`;

function base(): Files {
  return {
    'src/content/mon/mon-a.yaml': MON,
    'src/content/nguon/tai-lieu.yaml': TAI_LIEU,
    'src/content/bai/mon-a/c1/b1.mdx': lesson([ex('bt-1', 'nhan-biet'), ex('bt-2', 'thong-hieu'), ex('bt-3', 'van-dung')].join('\n\n')),
    'src/content/de-thi/mon-a/ck-2024-2025-hk1-01.yaml': DE,
    'src/content/cau-thi/mon-a/ck-2024-2025-hk1-01/cau-01.mdx': cau(''),
  };
}

const msgs = (files: Files) => checkContent(files).filter((p) => p.level === 'loi').map((p) => `${p.file}: ${p.message}`);

describe('bộ dữ liệu hợp lệ', () => {
  it('không có lỗi', () => {
    expect(msgs(base())).toEqual([]);
  });
});

describe('đề thi thiếu thông tin', () => {
  const DE_THIEU = `mon: mon-a\nloai_ky_thi: giua-ky\nnam_hoc: 2023-2024\ntai_lieu: tl-de\n`;
  const cauCua = (id: string) => cau('').replace('mon-a/ck-2024-2025-hk1-01', `mon-a/${id}`);
  it('không có hoc_ky, ma_de, thoi_gian và id rút gọn (kèm hậu tố a, b) vẫn hợp lệ', () => {
    const f = base();
    for (const id of ['gk-2023-2024', 'gk-2023-2024a', 'gk-2023-2024b']) {
      f[`src/content/de-thi/mon-a/${id}.yaml`] = DE_THIEU;
      f[`src/content/cau-thi/mon-a/${id}/cau-01.mdx`] = cauCua(id);
    }
    expect(msgs(f)).toEqual([]);
  });
  it('vẫn bắt buộc mon, loai_ky_thi, tai_lieu', () => {
    const f = base();
    f['src/content/de-thi/mon-a/gk-2023-2024.yaml'] = 'nam_hoc: 2023-2024\n';
    const m = msgs(f).join('\n');
    expect(m).toMatch(/thiếu mon/);
    expect(m).toMatch(/thiếu loai_ky_thi/);
    expect(m).toMatch(/thiếu tai_lieu/);
    expect(m).not.toMatch(/hoc_ky|ma_de|thoi_gian/);
  });
});

describe('lộ trình', () => {
  it('tiên quyết không tồn tại', () => {
    const f = base();
    f['src/content/mon/mon-a.yaml'] = MON.replace('tien_quyet: [mon-a/c1/b1]', 'tien_quyet: [mon-a/c1/khong-co]');
    expect(msgs(f).join('\n')).toMatch(/tiên quyết "mon-a\/c1\/khong-co" không tồn tại/);
  });
  it('chu trình phụ thuộc', () => {
    const f = base();
    f['src/content/mon/mon-a.yaml'] = MON.replace('{ id: b1, ten: Bài 1, do_kho: 1 }', '{ id: b1, ten: Bài 1, do_kho: 1, tien_quyet: [mon-a/c2/b3] }');
    expect(msgs(f).join('\n')).toMatch(/chu trình/);
  });
  it('bài trong chương phải đi từ dễ tới khó', () => {
    const f = base();
    f['src/content/mon/mon-a.yaml'] = MON.replace('{ id: b1, ten: Bài 1, do_kho: 1 }', '{ id: b1, ten: Bài 1, do_kho: 3 }');
    expect(msgs(f).join('\n')).toMatch(/độ khó giảm/);
  });
  it('chương trong môn phải đi từ dễ tới khó', () => {
    const f = base();
    f['src/content/mon/mon-a.yaml'] = MON.replace('ten: Chương 2\n    do_kho: 2', 'ten: Chương 2\n    do_kho: 1').replace(
      'ten: Chương 1\n    do_kho: 1',
      'ten: Chương 1\n    do_kho: 2',
    );
    expect(msgs(f).join('\n')).toMatch(/chương "c2".*độ khó giảm/);
  });
  it('tiên quyết cùng môn phải đứng trước', () => {
    const f = base();
    f['src/content/mon/mon-a.yaml'] = MON.replace('{ id: b1, ten: Bài 1, do_kho: 1 }', '{ id: b1, ten: Bài 1, do_kho: 1, tien_quyet: [mon-a/c1/b2] }');
    expect(msgs(f).join('\n')).toMatch(/đứng sau/);
  });
  it('id bài trùng', () => {
    const f = base();
    f['src/content/mon/mon-a.yaml'] = MON.replace('{ id: b2, ten: Bài 2', '{ id: b1, ten: Bài 2');
    expect(msgs(f).join('\n')).toMatch(/trùng/);
  });
});

describe('bài học', () => {
  it('file MDX không nằm trong lộ trình', () => {
    const f = base();
    f['src/content/bai/mon-a/c1/lac.mdx'] = f['src/content/bai/mon-a/c1/b1.mdx']!;
    expect(msgs(f).join('\n')).toMatch(/lac\.mdx: không có trong lộ trình/);
  });
  it('thiếu mục hoặc sai thứ tự mục', () => {
    const f = base();
    f['src/content/bai/mon-a/c1/b1.mdx'] = f['src/content/bai/mon-a/c1/b1.mdx']!.replace('## Định nghĩa', '## Khái niệm');
    expect(msgs(f).join('\n')).toMatch(/các mục cấp 2 phải là/);
  });
  it('thiếu <ThucChien /> trong mục Thực chiến', () => {
    const f = base();
    f['src/content/bai/mon-a/c1/b1.mdx'] = f['src/content/bai/mon-a/c1/b1.mdx']!.replace('<ThucChien />', '');
    expect(msgs(f).join('\n')).toMatch(/ThucChien/);
  });
  it('frontmatter thiếu nguồn hoặc nguồn không có trong danh mục', () => {
    const f = base();
    f['src/content/bai/mon-a/c1/b1.mdx'] = f['src/content/bai/mon-a/c1/b1.mdx']!.replace('tai_lieu: tl-a', 'tai_lieu: tl-khong-co');
    expect(msgs(f).join('\n')).toMatch(/nguồn "tl-khong-co" không có trong danh mục nguồn/);
  });
});

describe('bài tập', () => {
  const withEx = (s: string) => {
    const f = base();
    f['src/content/bai/mon-a/c1/b1.mdx'] = lesson(s);
    return msgs(f).join('\n');
  };
  it('thiếu mức độ khó', () => {
    expect(withEx(`<BaiTap id="bt-1">\nĐề.\n${SOL}\n</BaiTap>`)).toMatch(/bt-1.*thiếu mức độ/);
  });
  it('mức độ không hợp lệ', () => {
    expect(withEx(ex('bt-1', 'de'))).toMatch(/bt-1.*mức độ "de" không hợp lệ/);
  });
  it('thiếu lời giải', () => {
    expect(withEx(`<BaiTap id="bt-1" muc="nhan-biet">\nĐề.\n<DapSo gia_tri="7" />\n</BaiTap>`)).toMatch(/bt-1.*thiếu <LoiGiai>/);
  });
  it('lời giải chỉ có đáp số', () => {
    expect(withEx(ex('bt-1', 'nhan-biet', '<LoiGiai>\nĐáp số: 7.\n</LoiGiai>'))).toMatch(/bt-1.*lời giải quá ngắn/);
  });
  it('thứ tự từ dễ tới khó', () => {
    expect(withEx([ex('bt-1', 'van-dung'), ex('bt-2', 'nhan-biet')].join('\n'))).toMatch(/bt-2.*dễ hơn bài trước/);
  });
  it('id trùng hoặc thiếu id', () => {
    expect(withEx([ex('bt-1', 'nhan-biet'), ex('bt-1', 'nhan-biet')].join('\n'))).toMatch(/id "bt-1" bị trùng/);
    expect(withEx(`<BaiTap muc="nhan-biet">\nĐề.\n${SOL}\n</BaiTap>`)).toMatch(/thiếu id/);
  });
  it('bài tập nằm ngoài mục Bài tập', () => {
    const f = base();
    f['src/content/bai/mon-a/c1/b1.mdx'] = lesson(ex('bt-1', 'nhan-biet'), `\n${ex('bt-9', 'van-dung')}`);
    expect(msgs(f).join('\n')).toMatch(/bt-9.*phải nằm trong mục "Bài tập"/);
  });
  it('cảnh báo khi ít hơn 3 bài tập', () => {
    const f = base();
    f['src/content/bai/mon-a/c1/b1.mdx'] = lesson(ex('bt-1', 'nhan-biet'));
    expect(checkContent(f).some((p) => p.level === 'canh-bao' && /ít nhất 3 bài tập/.test(p.message))).toBe(true);
  });
});

describe('đề thi và câu thi', () => {
  const P = 'src/content/cau-thi/mon-a/ck-2024-2025-hk1-01/cau-01.mdx';
  it('câu thi không gắn vào bài nào hoặc gắn bài không tồn tại', () => {
    const f = base();
    f[P] = cau('').replace('bai: [mon-a/c1/b1]', 'bai: []');
    expect(msgs(f).join('\n')).toMatch(/không gắn với bài học nào/);
    f[P] = cau('').replace('bai: [mon-a/c1/b1]', 'bai: [mon-a/c1/zz]');
    expect(msgs(f).join('\n')).toMatch(/bài "mon-a\/c1\/zz" không tồn tại/);
  });
  it('câu thi thiếu lời giải, mức độ, loại lời giải', () => {
    const f = base();
    f[P] = cau('', 'Đề bài.');
    expect(msgs(f).join('\n')).toMatch(/thiếu <LoiGiai>/);
    f[P] = cau('').replace('muc: thong-hieu\n', '');
    expect(msgs(f).join('\n')).toMatch(/thiếu mức độ/);
    f[P] = cau('').replace('loai_loi_giai: tu-soan\n', '');
    expect(msgs(f).join('\n')).toMatch(/loai_loi_giai/);
  });
  it('câu thi thiếu nguồn: đề không tồn tại hoặc đề không có tài liệu', () => {
    const f = base();
    f[P] = cau('').replace('de_thi: mon-a/ck-2024-2025-hk1-01', 'de_thi: mon-a/khong-co');
    expect(msgs(f).join('\n')).toMatch(/đề "mon-a\/khong-co" không tồn tại/);
    const g = base();
    g['src/content/de-thi/mon-a/ck-2024-2025-hk1-01.yaml'] = DE.replace('tai_lieu: tl-de\n', '');
    expect(msgs(g).join('\n')).toMatch(/thiếu tai_lieu/);
  });
  it('trùng số câu trong một đề', () => {
    const f = base();
    f['src/content/cau-thi/mon-a/ck-2024-2025-hk1-01/cau-01-ban-sao.mdx'] = cau('');
    expect(msgs(f).join('\n')).toMatch(/trùng số câu 1/);
  });
});

describe('quyền riêng tư và bản quyền', () => {
  it('không có địa chỉ email', () => {
    const f = base();
    f['src/content/bai/mon-a/c1/b1.mdx'] += '\nLiên hệ ai.do@example.com\n';
    expect(msgs(f).join('\n')).toMatch(/địa chỉ email/);
  });
  it('không có đường dẫn tuyệt đối trên máy', () => {
    const f = base();
    f['src/content/bai/mon-a/c1/b1.mdx'] += '\nXem /Users/ten/Documents/a.pdf\n';
    expect(msgs(f).join('\n')).toMatch(/đường dẫn tuyệt đối/);
  });
  it('liên kết Drive chỉ cho tài liệu của chủ dự án', () => {
    const f = base();
    f['src/content/nguon/tai-lieu.yaml'] = TAI_LIEU.replace(
      '  so_huu: chia-se\n  trang_thai: giu-cho',
      '  so_huu: chia-se\n  lien_ket: https://drive.google.com/drive/folders/xyz\n  trang_thai: giu-cho',
    );
    expect(msgs(f).join('\n')).toMatch(/tl-a.*không được ghi liên kết/);
  });
  it('liên kết Drive không được nằm rải trong bài học', () => {
    const f = base();
    f['src/content/bai/mon-a/c1/b1.mdx'] += '\n[sách](https://drive.google.com/file/d/123/view)\n';
    expect(msgs(f).join('\n')).toMatch(/liên kết Drive chỉ được ghi trong danh mục/);
  });
});

describe('danh mục nguồn tách theo môn', () => {
  it('đọc nguồn từ file của môn', () => {
    const f = base();
    f['src/content/nguon/mon-a.yaml'] = `- id: mon-a-bai-giang
  ten: Bài giảng A.pdf
  loai: bai-giang
  so_huu: chia-se
  trang_thai: chua-xac-minh
`;
    f['src/content/bai/mon-a/c1/b1.mdx'] = f['src/content/bai/mon-a/c1/b1.mdx']!.replace('tai_lieu: tl-a', 'tai_lieu: mon-a-bai-giang');
    expect(msgs(f)).toEqual([]);
  });
  it('báo lỗi trùng id và thiếu tiền tố', () => {
    const f = base();
    f['src/content/nguon/mon-a.yaml'] = `- id: tl-a
  ten: X.pdf
  loai: bai-giang
  so_huu: chia-se
  trang_thai: chua-xac-minh
`;
    const m = msgs(f).join('\n');
    expect(m).toMatch(/"tl-a" bị trùng/);
    expect(m).toMatch(/phải bắt đầu bằng "mon-a-"/);
  });
  it('liên kết Drive trong file môn cũng chỉ cho tài liệu của chủ dự án', () => {
    const f = base();
    f['src/content/nguon/mon-a.yaml'] = `- id: mon-a-x
  ten: X.pdf
  loai: bai-giang
  so_huu: chia-se
  lien_ket: https://drive.google.com/file/d/1/view
  trang_thai: chua-xac-minh
`;
    expect(msgs(f).join('\n')).toMatch(/mon-a-x.*không được ghi liên kết/);
  });
});
