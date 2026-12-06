/**
 * Theo dõi tiến độ học, lưu trong localStorage của trình duyệt (không gửi đi đâu).
 * Mọi thành phần (đánh dấu bài, chấm bài tập, trang tiến độ, đồ thị lộ trình)
 * đều đọc/ghi qua module này. Đổi cấu trúc dữ liệu thì tăng VERSION và viết migrate().
 */
import { newCard, review, type Grade, type ReviewCard } from './srs';
// Bản đồ id câu Thực chiến cũ → mới (khoá là bamId(id cũ)), do scripts/chuyen-doi-thuc-chien.ts ghi khi chuyển dữ liệu đề thi.
import DOI_ID_THUC_CHIEN from './doi-id-thuc-chien.json';
import { bamId } from './bam-id';

export const STORAGE_KEY = 'math-tien-do';
/** 2: id câu Thực chiến tự sinh (de-thi:<mon>/tc-NNNN), đổi từ id mã hoá thông tin đề. */
export const VERSION = 2;

export type LessonStatus = 'dang-hoc' | 'da-hoc';

export interface ExerciseRecord {
  attempts: number;
  /** đã từng làm đúng (chấm tự động) hoặc tự đánh giá là làm được */
  solved: boolean;
  lastResult: 'dung' | 'sai' | 'tu-danh-gia-duoc' | 'tu-danh-gia-chua';
  updatedAt: number;
}

export interface ProgressState {
  version: number;
  lessons: Record<string, { status: LessonStatus; updatedAt: number }>;
  exercises: Record<string, ExerciseRecord>;
  reviews: Record<string, ReviewCard>;
}

export function emptyState(): ProgressState {
  return { version: VERSION, lessons: {}, exercises: {}, reviews: {} };
}

function storage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

/** map: bamId(id cũ) → id mới */
function renameKeys<T>(rec: Record<string, T>, map: Record<string, string>, fix?: (v: T, id: string) => T) {
  const out: Record<string, T> = {};
  for (const [k, v] of Object.entries(rec)) {
    const id = map[bamId(k)] ?? k;
    out[id] = fix && id !== k ? fix(v, id) : v;
  }
  return out;
}

/** idMap: bamId(id cũ) → id mới. */
export function migrate(raw: unknown, idMap: Record<string, string> = DOI_ID_THUC_CHIEN): ProgressState {
  if (!raw || typeof raw !== 'object') return emptyState();
  const s = raw as Partial<ProgressState>;
  let exercises = s.exercises ?? {};
  let reviews = s.reviews ?? {};
  if ((s.version ?? 0) < 2) {
    exercises = renameKeys(exercises, idMap);
    reviews = renameKeys(reviews, idMap, (c, id) => ({ ...c, id }));
  }
  return { version: VERSION, lessons: s.lessons ?? {}, exercises, reviews };
}

export function load(): ProgressState {
  const st = storage();
  if (!st) return emptyState();
  try {
    const txt = st.getItem(STORAGE_KEY);
    return txt ? migrate(JSON.parse(txt)) : emptyState();
  } catch {
    return emptyState();
  }
}

type Listener = (s: ProgressState) => void;
const listeners = new Set<Listener>();

export function subscribe(fn: Listener): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function save(s: ProgressState): ProgressState {
  try {
    storage()?.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {
    /* hết dung lượng hoặc chế độ riêng tư: bỏ qua */
  }
  listeners.forEach((fn) => fn(s));
  return s;
}

export function update(mut: (s: ProgressState) => void): ProgressState {
  const s = load();
  mut(s);
  return save(s);
}

export function setLessonStatus(lessonId: string, status: LessonStatus | null, now = Date.now()) {
  return update((s) => {
    if (status === null) delete s.lessons[lessonId];
    else s.lessons[lessonId] = { status, updatedAt: now };
  });
}

/** Ghi kết quả một lần làm bài tập; đồng thời cập nhật thẻ ôn tập. */
export function recordExercise(
  exerciseId: string,
  result: ExerciseRecord['lastResult'],
  now = Date.now(),
): ProgressState {
  return update((s) => {
    const prev = s.exercises[exerciseId];
    const good = result === 'dung' || result === 'tu-danh-gia-duoc';
    s.exercises[exerciseId] = {
      attempts: (prev?.attempts ?? 0) + 1,
      solved: (prev?.solved ?? false) || good,
      lastResult: result,
      updatedAt: now,
    };
    const card = s.reviews[exerciseId] ?? newCard(exerciseId, now);
    const grade: Grade = good ? (prev?.lastResult === 'sai' ? 3 : 4) : 1;
    s.reviews[exerciseId] = review(card, grade, now);
  });
}

export function resetAll(): ProgressState {
  return save(emptyState());
}

export function exportJson(): string {
  return JSON.stringify(load(), null, 2);
}

export function importJson(txt: string): ProgressState {
  return save(migrate(JSON.parse(txt)));
}
