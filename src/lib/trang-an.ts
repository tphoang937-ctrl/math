/**
 * Trang ẩn khỏi bản build công khai: "Đồ thị kiến thức" (toàn bộ bài) và "Thành phần" (mẫu thành
 * phần cho người viết). Mã trang nằm ở src/trang-an/ (ngoài src/pages nên Astro không tự dựng).
 * - `astro dev`: dựng cả hai trang để người viết xem (gõ thẳng /lo-trinh/do-thi/, /thanh-phan/),
 *   nhưng thanh điều hướng vẫn như bản công khai.
 * - Cờ HIEN_TRANG_AN=1 (biến môi trường lúc build/dev): bật lại hẳn: dựng trang và hiện liên kết.
 */
import type { AstroIntegration } from 'astro';

type Env = Record<string, string | undefined>;

export const TRANG_AN = [
  { pattern: '/lo-trinh/do-thi', entrypoint: 'src/trang-an/do-thi.astro', duong_dan: 'lo-trinh/do-thi/', nhan: 'Đồ thị kiến thức' },
  { pattern: '/thanh-phan', entrypoint: 'src/trang-an/thanh-phan.astro', duong_dan: 'thanh-phan/', nhan: 'Thành phần' },
] as const;

/** Có hiện liên kết tới trang ẩn (thanh điều hướng, trang chủ) không. */
export function coHienLienKet(env: Env): boolean {
  return env.HIEN_TRANG_AN === '1';
}

/** Có dựng trang ẩn không. */
export function coBatTrangAn(command: string, env: Env): boolean {
  return command === 'dev' || coHienLienKet(env);
}

/** Mục của thanh điều hướng chính: [đường dẫn tương đối, nhãn]. */
export function navChinh(hienTrangAn: boolean): [string, string][] {
  const [doThi, thanhPhan] = TRANG_AN;
  return [
    ['', 'Lộ trình'],
    ...(hienTrangAn ? [[doThi.duong_dan, doThi.nhan] as [string, string]] : []),
    ['de-thi/', 'Luyện đề'],
    ['tien-do/', 'Tiến độ'],
    ['on-tap/', 'Ôn tập'],
    ...(hienTrangAn ? [[thanhPhan.duong_dan, thanhPhan.nhan] as [string, string]] : []),
  ];
}

/** Tích hợp Astro: dựng trang ẩn khi dev hoặc khi bật cờ. */
export default function trangAn(env: Env = process.env): AstroIntegration {
  return {
    name: 'trang-an',
    hooks: {
      'astro:config:setup': ({ command, injectRoute }) => {
        if (!coBatTrangAn(command, env)) return;
        for (const t of TRANG_AN) injectRoute({ pattern: t.pattern, entrypoint: t.entrypoint, prerender: true });
      },
    },
  };
}
