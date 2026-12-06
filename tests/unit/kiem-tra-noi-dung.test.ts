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
  lien_ket: https://example.org/de-thi-a
  trang_thai: da-xac-minh
`;

/** tên miền Drive/Docs ghép chuỗi: repo không chứa liên kết nguyên văn (kể cả trong test) */
const DRIVE = ['drive', 'google', 'com'].join('.');
const DOCS = ['docs', 'google', 'com'].join('.');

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

/** Bộ luyện (ẩn danh): id do `npm run them-thuc-chien` cấp, không mã hoá thông tin đề. */
const BO = `thoi_gian: 90
nguon_noi_bo: tl-de
`;

const P_CAU = 'src/content/cau-thi/mon-a/tc-0001.mdx';
const P_BO = 'src/content/de-thi/mon-a/bo-001.yaml';

const cau = (fm: string, body = `Đề bài câu 1.\n\n${SOL}`) => `---
bai: [mon-a/c1/b1]
muc: thong-hieu
bo_de: bo-001
thu_tu: 1
${fm}---

${body}
`;

function base(): Files {
  return {
    'src/content/mon/mon-a.yaml': MON,
    'src/content/nguon/tai-lieu.yaml': TAI_LIEU,
    'src/content/bai/mon-a/c1/b1.mdx': lesson([ex('bt-1', 'nhan-biet'), ex('bt-2', 'thong-hieu'), ex('bt-3', 'van-dung')].join('\n\n')),
    [P_BO]: BO,
    [P_CAU]: cau(''),
  };
}

const msgs = (files: Files) => checkContent(files).filter((p) => p.level === 'loi').map((p) => `${p.file}: ${p.message}`);

describe('bộ dữ liệu hợp lệ', () => {
  it('không có lỗi', () => {
    expect(msgs(base())).toEqual([]);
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

describe('trình bày công thức (AGENTS.md mục 3, "Danh sách công thức")', () => {
  const canhBao = (f: Files) => checkContent(f).filter((p) => p.level === 'canh-bao').map((p) => p.message).join('\n');
  it('cảnh báo dấu câu rơi xuống dòng riêng sau công thức khối', () => {
    const f = base();
    f['src/content/bai/mon-a/c1/b1.mdx'] = lesson(ex('bt-1', 'nhan-biet'), '\n$$\nx = 1\n$$\n\n.\n');
    expect(canhBao(f)).toMatch(/dấu câu.*dòng riêng/);
  });
  it('cảnh báo câu văn chứa từ hai công thức cao (\\dfrac, \\displaystyle) trở lên', () => {
    const f = base();
    f['src/content/bai/mon-a/c1/b1.mdx'] = lesson(ex('bt-1', 'nhan-biet'), '\nĐặc biệt $\\dfrac{1}{1-x} = 1 + x$ và $\\sqrt{1+x} = 1 + \\dfrac x2$.\n');
    expect(canhBao(f)).toMatch(/hai công thức cao/);
  });
  it('nhận cả \\dfrac viết liền số (\\dfrac12)', () => {
    const f = base();
    f['src/content/bai/mon-a/c1/b1.mdx'] = lesson(ex('bt-1', 'nhan-biet'), '\nTa có $a = \\dfrac12$ và $b = \\dfrac14$.\n');
    expect(canhBao(f)).toMatch(/hai công thức cao/);
  });
  it('không cảnh báo khi mỗi công thức cao một dòng hoặc một mục danh sách', () => {
    const f = base();
    f['src/content/bai/mon-a/c1/b1.mdx'] = lesson(
      [ex('bt-1', 'nhan-biet'), ex('bt-2', 'thong-hieu'), ex('bt-3', 'van-dung')].join('\n\n'),
      '\n- $\\dfrac{1}{1-x} = 1 + x$\n- $\\sqrt{1+x} = 1 + \\dfrac x2$\n\n$$\nx = 1.\n$$\n',
    );
    expect(canhBao(f)).toBe('');
  });
});

describe('câu Thực chiến và bộ luyện', () => {
  const all = (f: Files) => msgs(f).join('\n');
  it('câu không gắn vào bài nào hoặc gắn bài không tồn tại', () => {
    const f = base();
    f[P_CAU] = cau('').replace('bai: [mon-a/c1/b1]', 'bai: []');
    expect(all(f)).toMatch(/không gắn với bài học nào/);
    f[P_CAU] = cau('').replace('bai: [mon-a/c1/b1]', 'bai: [mon-a/c1/zz]');
    expect(all(f)).toMatch(/bài "mon-a\/c1\/zz" không tồn tại/);
  });
  it('câu thiếu lời giải hoặc mức độ', () => {
    const f = base();
    f[P_CAU] = cau('', 'Đề bài.');
    expect(all(f)).toMatch(/thiếu <LoiGiai>/);
    f[P_CAU] = cau('').replace('muc: thong-hieu\n', '');
    expect(all(f)).toMatch(/thiếu mức độ/);
  });
  it('chỉ bắt buộc bài, mức độ, đề, lời giải: không cần bộ, nguồn, loại lời giải', () => {
    const f = base();
    f[P_CAU] = `---\nbai: [mon-a/c1/b1]\nmuc: van-dung\n---\n\nĐề bài.\n\n${SOL}\n`;
    expect(msgs(f)).toEqual([]);
    f[P_CAU] = cau('loai_loi_giai: sai\n');
    expect(all(f)).toMatch(/loai_loi_giai/);
  });
  it('bộ luyện không cần trường nào (thời gian tuỳ chọn)', () => {
    const f = base();
    f[P_BO] = 'giu_cho: false\n';
    expect(msgs(f)).toEqual([]);
  });
  it('id câu và bộ phải do công cụ cấp (tc-NNNN, bo-NNN), không mã hoá thông tin đề', () => {
    const f = base();
    delete f[P_CAU];
    f['src/content/cau-thi/mon-a/ck-2024-2025-cau-1.mdx'] = cau('');
    expect(all(f)).toMatch(/id câu .*tc-NNNN.*them-thuc-chien/);
    const g = base();
    delete g[P_BO];
    g['src/content/de-thi/mon-a/gk-2023-2024.yaml'] = BO;
    g[P_CAU] = cau('').replace('bo_de: bo-001', 'bo_de: gk-2023-2024');
    expect(all(g)).toMatch(/id bộ luyện .*bo-NNN.*them-thuc-chien/);
  });
  it('dữ liệu dạng cũ (câu nằm trong thư mục đề) báo cần chạy lệnh chuyển đổi', () => {
    const f = base();
    f['src/content/cau-thi/mon-a/ck-2024-2025-hk1-01/cau-01.mdx'] = cau('');
    expect(all(f)).toMatch(/chuyen-doi-thuc-chien/);
  });
  it('bộ luyện phải thuộc một môn có thật; câu trỏ tới bộ không tồn tại', () => {
    const f = base();
    f['src/content/de-thi/mon-zz/bo-001.yaml'] = BO;
    expect(all(f)).toMatch(/môn "mon-zz" không tồn tại/);
    const g = base();
    g[P_CAU] = cau('').replace('bo_de: bo-001', 'bo_de: bo-009');
    expect(all(g)).toMatch(/bộ "bo-009" không tồn tại/);
  });
  it('trùng thứ tự trong một bộ', () => {
    const f = base();
    f['src/content/cau-thi/mon-a/tc-0002.mdx'] = cau('');
    expect(all(f)).toMatch(/trùng thứ tự 1/);
  });
  it('nguon_noi_bo (truy vết nội bộ) nếu có phải nằm trong danh mục nguồn', () => {
    const f = base();
    f[P_CAU] = cau('nguon_noi_bo: khong-co\n');
    expect(all(f)).toMatch(/"khong-co" không có trong danh mục nguồn/);
    const g = base();
    g[P_BO] = 'nguon_noi_bo: khong-co\n';
    expect(all(g)).toMatch(/"khong-co" không có trong danh mục nguồn/);
  });
  it('trường thông tin đề cũ không còn dùng: chỉ cảnh báo, không lỗi', () => {
    const f = base();
    f[P_CAU] = cau('de_thi: mon-a/x\nso_cau: 3\n');
    f[P_BO] = BO + 'nam_hoc: 2024-2025\nloai_ky_thi: cuoi-ky\n';
    expect(msgs(f)).toEqual([]);
    const warns = checkContent(f).filter((p) => p.level === 'canh-bao').map((p) => p.message).join('\n');
    expect(warns).toMatch(/so_cau/);
    expect(warns).toMatch(/nam_hoc/);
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
      `  so_huu: chia-se\n  lien_ket: https://${DRIVE}/drive/folders/xyz\n  trang_thai: giu-cho`,
    );
    expect(msgs(f).join('\n')).toMatch(/tl-a.*không được ghi liên kết/);
  });
  it('liên kết Drive không được nằm rải trong bài học', () => {
    const f = base();
    f['src/content/bai/mon-a/c1/b1.mdx'] += `\n[sách](https://${DRIVE}/file/d/123/view)\n`;
    expect(msgs(f).join('\n')).toMatch(/b1\.mdx: có liên kết Google Drive\/Docs/);
  });
  it('không có liên kết Google Drive/Docs ở bất kỳ đâu, kể cả danh mục nguồn và file của chủ dự án', () => {
    const f = base();
    f['src/content/nguon/tai-lieu.yaml'] = TAI_LIEU.replace('https://example.org/de-thi-a', `https://${DRIVE}/file/d/abc/view`);
    f['README.md'] = `Ghi chú: https://${DOCS}/document/d/xyz/edit\n`;
    const m = msgs(f).join('\n');
    expect(m).toMatch(/tai-lieu\.yaml: có liên kết Google Drive\/Docs/);
    expect(m).toMatch(/README\.md: có liên kết Google Drive\/Docs/);
  });
});

describe('điều kiện làm bài của bộ luyện (dieu_kien)', () => {
  it('danh sách câu chữ trung tính thì hợp lệ', () => {
    const f = base();
    f[P_BO] = BO + 'dieu_kien:\n  - Không sử dụng tài liệu.\n  - "Cho φ(1,96) = 0,475."\n';
    expect(msgs(f)).toEqual([]);
  });
  it('phải là danh sách chuỗi', () => {
    const f = base();
    f[P_BO] = BO + 'dieu_kien: Không sử dụng tài liệu.\n';
    expect(msgs(f).join('\n')).toMatch(/bo-001\.yaml: dieu_kien phải là danh sách/);
  });
  it('không được kèm thông tin nhận diện đề', () => {
    const f = base();
    f[P_BO] = BO + 'dieu_kien:\n  - Đề thi học kỳ 2, không sử dụng tài liệu.\n';
    expect(msgs(f).join('\n')).toMatch(/bo-001\.yaml: dieu_kien nhắc thông tin đề thi/);
  });
});

describe('ký tự điều khiển trong nội dung', () => {
  it('báo lỗi form feed / tab (thường do \\frac, \\to bị hiểu là ký tự thoát) kèm dòng', () => {
    const f = base();
    f['src/content/bai/mon-a/c1/b1.mdx'] += '\nNếu $\frac{1}{h} \to 0$ thì xong.\n';
    expect(msgs(f).join('\n')).toMatch(/b1\.mdx: có ký tự điều khiển .*dòng \d+/);
  });
});

describe('không lộ thông tin đề thi trong chữ hiển thị', () => {
  const lo = (m: string) => m.match(/nhắc thông tin đề thi/g)?.length ?? 0;
  it('bài học, câu Thực chiến và nhãn minh hoạ không ghi năm học, giữa/cuối kỳ, học kỳ, mã đề, số câu của đề', () => {
    const f = base();
    f['src/content/bai/mon-a/c1/b1.mdx'] += '\nĐây là câu 4b đề giữa kỳ 2026–2027.\n';
    f[P_CAU] = cau('', `Khi $m = 1$, hệ trùng với câu 3a đề giữa kỳ 2023-2024.\n\n${SOL}`);
    f['src/components/tuong-tac/mon-a/lib/mau.ts'] = "export const M = [{ label: 'x·e²ˣ tại 0  (đề cuối kỳ 2024–2025)' }];\n";
    f['src/content/bai/mon-a/c1/b2.mdx'] = lesson(ex('bt-1', 'nhan-biet') + '\n\n' + ex('bt-2', 'thong-hieu'), '\nĐề thi học kỳ 2, mã đề 02, năm học 2024–2025.\n');
    const m = msgs(f).join('\n');
    expect(m).toMatch(/b1\.mdx: nhắc thông tin đề thi/);
    expect(m).toMatch(/tc-0001\.mdx: nhắc thông tin đề thi/);
    expect(m).toMatch(/mau\.ts: nhắc thông tin đề thi/);
    expect(m).toMatch(/b2\.mdx: nhắc thông tin đề thi/);
    expect(lo(m)).toBe(4);
  });
  it('nhắc "đề thi" chung chung hay "câu Thực chiến" thì không sao', () => {
    const f = base();
    f['src/content/bai/mon-a/c1/b1.mdx'] += '\nDạng hay gặp trong đề thi; xem một câu Thực chiến ở dưới. Năm 2024 có 366 ngày.\n';
    expect(lo(msgs(f).join('\n'))).toBe(0);
  });
  it('không áp dụng cho test, danh mục nguồn và tài liệu nội bộ', () => {
    const f = base();
    f['src/content/nguon/mon-a.yaml'] = `- id: mon-a-de-gk
  ten: Đề giữa kỳ 2024-2025.pdf
  loai: de-thi
  so_huu: chia-se
  trang_thai: chua-xac-minh
`;
    expect(lo(msgs(f).join('\n'))).toBe(0);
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
  lien_ket: https://${DRIVE}/file/d/1/view
  trang_thai: chua-xac-minh
`;
    expect(msgs(f).join('\n')).toMatch(/mon-a-x.*không được ghi liên kết/);
  });
});
