import { defineCollection } from 'astro:content';
import { glob, type Loader } from 'astro/loaders';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { mergeSources } from './lib/nguon';
import { contentPatterns, contentRoots, entryId } from './lib/content-roots';
import { z } from 'astro/zod';
import { MUC_DO } from './lib/levels';

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'chỉ dùng chữ thường không dấu, số và gạch nối');
/** id bài học đầy đủ: mon/chuong/bai */
const lessonId = z.string().regex(/^[a-z0-9-]+\/[a-z0-9-]+\/[a-z0-9-]+$/, 'dạng mon/chuong/bai');
/** glob trên src/content/<collection> (và fixture của test khi NOI_DUNG_THU=1, xem lib/content-roots.ts). */
const nguonNoiDung = (collection: string, pattern: string) =>
  glob({ base: '.', pattern: contentPatterns(collection, pattern, process.env), generateId: ({ entry }) => entryId(entry) });

const doKho = z.union([z.literal(1), z.literal(2), z.literal(3)]);

/** Cấu trúc một môn: chương → bài, kèm quan hệ tiên quyết. Mỗi môn một file YAML. */
const mon = defineCollection({
  loader: nguonNoiDung('mon', '*.yaml'),
  schema: z.object({
    ten: z.string(),
    ten_ngan: z.string(),
    mo_ta: z.string(),
    /** thứ tự gợi ý trong lộ trình tổng */
    thu_tu: z.number(),
    nhom: z.enum(['nen-tang', 'giai-tich', 'dai-so-roi-rac', 'xac-suat-thong-ke', 'ung-dung']),
    chuong: z.array(
      z.object({
        id: slug,
        ten: z.string(),
        do_kho: doKho,
        bai: z.array(
          z.object({
            id: slug,
            ten: z.string(),
            do_kho: doKho,
            tien_quyet: z.array(lessonId).default([]),
          }),
        ),
      }),
    ),
  }),
});

/** Nội dung bài học: src/content/bai/<mon>/<chuong>/<bai>.mdx */
const bai = defineCollection({
  loader: nguonNoiDung('bai', '**/*.mdx'),
  schema: z.object({
    mo_ta: z.string(),
    thoi_luong: z.number().int().positive(),
    nguon: z
      .array(
        z.object({
          tai_lieu: z.string(),
          vi_tri: z.string(),
        }),
      )
      .min(1, 'mỗi bài cần ít nhất một nguồn'),
    cap_nhat: z.coerce.date(),
  }),
});

/**
 * Gộp mọi file trong src/content/nguon/ (mỗi môn một file <mon>.yaml, cộng tai-lieu.yaml dùng chung).
 * Trùng id hoặc sai tiền tố thì build lỗi. Logic gộp: src/lib/nguon.ts (có test).
 */
function nguonLoader(): Loader {
  const dirs = contentRoots(process.env).map((r) => join(process.cwd(), r, 'nguon'));
  return {
    name: 'nguon-theo-mon',
    load: async ({ store, parseData, watcher }) => {
      const sync = async () => {
        const files: Record<string, string> = {};
        for (const dir of dirs) {
          for (const f of readdirSync(dir).filter((x) => /\.ya?ml$/.test(x))) files[f] = readFileSync(join(dir, f), 'utf8');
        }
        const { entries, errors } = mergeSources(files);
        if (errors.length) throw new Error(`Danh mục nguồn lỗi:\n${errors.join('\n')}`);
        store.clear();
        for (const { id, ...rest } of entries) {
          const data = await parseData({ id, data: rest });
          store.set({ id, data });
        }
      };
      await sync();
      const inDirs = (p: string) => dirs.some((d) => p.startsWith(d));
      watcher?.add(dirs);
      watcher?.on('change', (p) => inDirs(p) && sync());
      watcher?.on('add', (p) => inDirs(p) && sync());
    },
  };
}

/** Danh mục tài liệu trong Google Drive (chỉ tên + liên kết, không chứa file). */
const taiLieu = defineCollection({
  loader: nguonLoader(),
  schema: z.object({
    mon: z.string(),
    file: z.string(),
    ten: z.string(),
    loai: z.enum(['giao-trinh', 'bai-giang', 'sach', 'bai-tap', 'de-thi', 'khac']),
    /** chu-du-an: file của chính chủ dự án (được ghi liên kết); chia-se: thư viện người khác chia sẻ (chỉ ghi tên) */
    so_huu: z.enum(['chu-du-an', 'chia-se']),
    lien_ket: z.url().optional(),
    duong_dan_drive: z.string().optional(),
    trang_thai: z.enum(['da-xac-minh', 'chua-xac-minh', 'giu-cho']),
    ghi_chu: z.string().optional(),
  }),
});

/**
 * Bộ luyện: src/content/de-thi/<mon>/bo-NNN.yaml – một bộ câu Thực chiến để luyện trọn có tính giờ.
 * Hiển thị ẩn danh "Bộ luyện N"; không lưu thông tin đề (năm, học kỳ, mã đề…). Id do `npm run them-thuc-chien` cấp.
 * Trường lạ (dữ liệu cũ) bị bỏ qua, không hiển thị.
 */
const deThi = defineCollection({
  loader: nguonNoiDung('de-thi', '**/*.yaml'),
  schema: z.object({
    /** phút; bỏ trống thì trang luyện đếm xuôi (người học có thể tự đặt) */
    thoi_gian: z.number().int().positive().optional(),
    /** truy vết nội bộ: id tài liệu trong danh mục nguồn; KHÔNG hiển thị */
    nguon_noi_bo: z.string().optional(),
    /** điều kiện làm bài trung tính (được dùng tài liệu, bảng giá trị cho sẵn, số chữ số làm tròn); hiện cùng câu */
    dieu_kien: z.array(z.string()).optional(),
    giu_cho: z.boolean().default(false),
  }),
});

/**
 * Câu Thực chiến: src/content/cau-thi/<mon>/tc-NNNN.mdx – câu lấy từ đề thi, chỉ mang mác "Thực chiến".
 * Bắt buộc: bài học liên quan, mức độ khó, đề bài, lời giải. Id do `npm run them-thuc-chien` cấp.
 */
const cauThi = defineCollection({
  loader: nguonNoiDung('cau-thi', '**/*.mdx'),
  schema: z.object({
    bai: z.array(lessonId).min(1, 'câu Thực chiến phải gắn với ít nhất một bài học'),
    muc: z.enum(MUC_DO),
    loai_loi_giai: z.enum(['tu-soan', 'chinh-thuc']).default('tu-soan'),
    /** bộ luyện chứa câu (id trong cùng môn, ví dụ bo-001) và thứ tự trong bộ */
    bo_de: z.string().optional(),
    thu_tu: z.number().int().positive().optional(),
    diem: z.number().positive().optional(),
    /** truy vết nội bộ: id tài liệu trong danh mục nguồn; KHÔNG hiển thị */
    nguon_noi_bo: z.string().optional(),
    giu_cho: z.boolean().default(false),
  }),
});

export const collections = { mon, bai, taiLieu, deThi, cauThi };
