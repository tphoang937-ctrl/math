/**
 * Ôn tập ngắt quãng (spaced repetition): khung theo thuật toán SM-2 rút gọn.
 * Hiện mới dùng để xếp lịch các bài tập đã làm; trang /on-tap/ liệt kê thẻ đến hạn.
 * Về sau có thể thay bằng FSRS mà không đổi giao diện: chỉ cần giữ hàm review().
 */
export interface ReviewCard {
  /** id bài tập hoặc khái niệm, ví dụ "giai-tich-1/gioi-han/gioi-han-ham-so#bt-2" */
  id: string;
  /** hệ số dễ (SM-2), bắt đầu 2.5, tối thiểu 1.3 */
  ease: number;
  /** khoảng cách ôn hiện tại (ngày) */
  interval: number;
  /** số lần nhớ đúng liên tiếp */
  reps: number;
  /** thời điểm đến hạn (ms từ epoch) */
  due: number;
  lastReviewed?: number;
}

/** Mức tự đánh giá: 0 = quên hẳn, 3 = nhớ khó khăn, 4 = nhớ, 5 = rất dễ */
export type Grade = 0 | 1 | 2 | 3 | 4 | 5;

const DAY = 24 * 60 * 60 * 1000;

export function newCard(id: string, now = Date.now()): ReviewCard {
  return { id, ease: 2.5, interval: 0, reps: 0, due: now };
}

export function review(card: ReviewCard, grade: Grade, now = Date.now()): ReviewCard {
  let { ease, interval, reps } = card;
  if (grade < 3) {
    reps = 0;
    interval = 1;
  } else {
    reps += 1;
    interval = reps === 1 ? 1 : reps === 2 ? 6 : Math.round(interval * ease);
  }
  ease = Math.max(1.3, ease + (0.1 - (5 - grade) * (0.08 + (5 - grade) * 0.02)));
  return { ...card, ease, interval, reps, due: now + interval * DAY, lastReviewed: now };
}

export function dueCards(cards: ReviewCard[], now = Date.now()): ReviewCard[] {
  return cards.filter((c) => c.due <= now).sort((a, b) => a.due - b.due);
}
