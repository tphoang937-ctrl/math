import { defineCollection } from 'astro:content';
import { glob, type Loader } from 'astro/loaders';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { mergeSources } from './lib/nguon';
import { z } from 'astro/zod';
import { MUC_DO, LOAI_KY_THI } from './lib/levels';

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'chỉ dùng chữ thường không dấu, số và gạch nối');
/** id bài học đầy đủ: mon/chuong/bai */
const lessonId = z.string().regex(/^[a-z0-9-]+\/[a-z0-9-]+\/[a-z0-9-]+$/, 'dạng mon/chuong/bai');
const doKho = z.union([z.literal(1), z.literal(2), z.literal(3)]);

/** Cấu trúc một môn: chương → bài, kèm quan hệ tiên quyết. Mỗi môn một file YAML. */
const mon = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/mon' }),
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
  loader: glob({ pattern: '**/*.mdx', base: './src/content/bai' }),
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
  const dir = join(process.cwd(), 'src/content/nguon');
  return {
    name: 'nguon-theo-mon',
    load: async ({ store, parseData, watcher }) => {
      const sync = async () => {
        const files: Record<string, string> = {};
        for (const f of readdirSync(dir).filter((x) => /\.ya?ml$/.test(x))) files[f] = readFileSync(join(dir, f), 'utf8');
        const { entries, errors } = mergeSources(files);
        if (errors.length) throw new Error(`Danh mục nguồn lỗi:\n${errors.join('\n')}`);
        store.clear();
        for (const { id, ...rest } of entries) {
          const data = await parseData({ id, data: rest });
          store.set({ id, data });
        }
      };
      await sync();
      watcher?.add(dir);
      watcher?.on('change', (p) => p.startsWith(dir) && sync());
      watcher?.on('add', (p) => p.startsWith(dir) && sync());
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

/** Một đề thi: src/content/de-thi/<mon>/<id>.yaml */
const deThi = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './src/content/de-thi' }),
  schema: z.object({
    mon: z.string(),
    loai_ky_thi: z.enum(LOAI_KY_THI),
    nam_hoc: z.string().regex(/^\d{4}-\d{4}$/),
    /** bỏ trống nếu đề gốc không ghi (không suy đoán) */
    hoc_ky: z.union([z.literal(1), z.literal(2), z.literal(3)]).optional(),
    /** bỏ trống nếu đề gốc không ghi */
    ma_de: z.string().optional(),
    /** phút; bỏ trống nếu đề gốc không ghi – trang luyện đề khi đó đếm xuôi */
    thoi_gian: z.number().int().positive().optional(),
    tai_lieu: z.string(),
    giu_cho: z.boolean().default(false),
    ghi_chu: z.string().optional(),
  }),
});

/** Một câu của đề thi: src/content/cau-thi/<mon>/<de>/cau-NN.mdx */
const cauThi = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/cau-thi' }),
  schema: z.object({
    de_thi: z.string(),
    so_cau: z.number().int().positive(),
    /** câu con nếu tách nhỏ, ví dụ "a" */
    y: z.string().optional(),
    diem: z.number().positive().optional(),
    trang: z.string().optional(),
    bai: z.array(lessonId).min(1, 'câu thi phải gắn với ít nhất một bài học'),
    muc: z.enum(MUC_DO),
    loai_loi_giai: z.enum(['tu-soan', 'chinh-thuc']),
    giu_cho: z.boolean().default(false),
  }),
});

export const collections = { mon, bai, taiLieu, deThi, cauThi };
