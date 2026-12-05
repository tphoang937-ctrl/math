/** Mức độ khó của bài tập / câu thi, theo thang 4 mức quen thuộc ở Việt Nam. */
export const MUC_DO = ['nhan-biet', 'thong-hieu', 'van-dung', 'van-dung-cao'] as const;
export type MucDo = (typeof MUC_DO)[number];

export const TEN_MUC_DO: Record<MucDo, string> = {
  'nhan-biet': 'Nhận biết',
  'thong-hieu': 'Thông hiểu',
  'van-dung': 'Vận dụng',
  'van-dung-cao': 'Vận dụng cao',
};

export const MO_TA_MUC_DO: Record<MucDo, string> = {
  'nhan-biet': 'Nhắc lại định nghĩa, công thức; áp dụng trực tiếp một bước.',
  'thong-hieu': 'Hiểu ý nghĩa, áp dụng định nghĩa/định lý vào tình huống quen thuộc vài bước.',
  'van-dung': 'Phối hợp nhiều kiến thức, bài toán nhiều bước hoặc có biến đổi khéo.',
  'van-dung-cao': 'Chứng minh, bài toán mở hoặc đòi hỏi ý tưởng mới.',
};

/** Độ khó của bài học / chương trong lộ trình (thứ tự trong chương phải không giảm). */
export const DO_KHO = [1, 2, 3] as const;
export const TEN_DO_KHO: Record<number, string> = { 1: 'Cơ bản', 2: 'Trung bình', 3: 'Nâng cao' };

export const LOAI_KY_THI = ['giua-ky', 'cuoi-ky', 'kiem-tra', 'khac'] as const;
export const TEN_LOAI_KY_THI: Record<(typeof LOAI_KY_THI)[number], string> = {
  'giua-ky': 'Giữa kỳ',
  'cuoi-ky': 'Cuối kỳ',
  'kiem-tra': 'Kiểm tra',
  khac: 'Đề khác',
};

/** Các mục bắt buộc (tiêu đề cấp 2) của một bài học, đúng thứ tự. */
export const MUC_BAI_HOC = [
  'Trực giác',
  'Minh hoạ tương tác',
  'Định nghĩa',
  'Ví dụ',
  'Bài tập',
  'Thực chiến',
  'Sai lầm thường gặp',
] as const;
