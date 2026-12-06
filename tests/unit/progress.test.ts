import { beforeEach, describe, expect, it } from 'vitest';
import { newCard, review, dueCards } from '../../src/lib/srs';

class MemStorage {
  m = new Map<string, string>();
  getItem(k: string) {
    return this.m.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.m.set(k, v);
  }
  removeItem(k: string) {
    this.m.delete(k);
  }
}

describe('progress', () => {
  beforeEach(() => {
    (globalThis as { localStorage?: unknown }).localStorage = new MemStorage();
  });
  it('đánh dấu bài và lưu bền', async () => {
    const p = await import('../../src/lib/progress');
    p.setLessonStatus('a/b/c', 'da-hoc', 1000);
    expect(p.load().lessons['a/b/c']).toEqual({ status: 'da-hoc', updatedAt: 1000 });
    p.setLessonStatus('a/b/c', null);
    expect(p.load().lessons['a/b/c']).toBeUndefined();
  });
  it('ghi bài tập và tạo thẻ ôn tập', async () => {
    const p = await import('../../src/lib/progress');
    p.recordExercise('x#bt-1', 'sai', 0);
    p.recordExercise('x#bt-1', 'dung', 10);
    const s = p.load();
    expect(s.exercises['x#bt-1']).toMatchObject({ attempts: 2, solved: true, lastResult: 'dung' });
    expect(s.reviews['x#bt-1']!.due).toBeGreaterThan(10);
  });
  it('dữ liệu hỏng thì trả trạng thái rỗng', async () => {
    const p = await import('../../src/lib/progress');
    localStorage.setItem(p.STORAGE_KEY, '{không phải json');
    expect(p.load()).toEqual(p.emptyState());
    expect(p.migrate(null)).toEqual(p.emptyState());
  });
  it('v1 → v2: đổi id câu Thực chiến theo bản đồ id (giữ tiến độ sau khi chuyển đổi dữ liệu)', async () => {
    const p = await import('../../src/lib/progress');
    expect(p.VERSION).toBe(2);
    const rec = { attempts: 1, solved: true, lastResult: 'dung', updatedAt: 1 };
    const card = { id: 'de-thi:m/ck-2024-2025-hk1-01/cau-01', ease: 2.5, interval: 1, reps: 1, due: 9 };
    const v1 = {
      version: 1,
      lessons: { 'm/c/b': { status: 'da-hoc', updatedAt: 1 } },
      exercises: { 'de-thi:m/ck-2024-2025-hk1-01/cau-01': rec, 'm/c/b#bt-1': rec },
      reviews: { 'de-thi:m/ck-2024-2025-hk1-01/cau-01': card },
    };
    const { bamId } = await import('../../src/lib/bam-id');
    // khoá của bản đồ là dạng băm của id cũ (id cũ chứa năm học, học kỳ… không được đóng gói vào JS)
    const s = p.migrate(v1, { [bamId('de-thi:m/ck-2024-2025-hk1-01/cau-01')]: 'de-thi:m/tc-0001' });
    expect(s.version).toBe(2);
    expect(Object.keys(s.exercises).sort()).toEqual(['de-thi:m/tc-0001', 'm/c/b#bt-1']);
    expect(s.reviews['de-thi:m/tc-0001']).toMatchObject({ id: 'de-thi:m/tc-0001', due: 9 });
    expect(s.lessons['m/c/b']!.status).toBe('da-hoc');
    // đã là v2 thì không đổi nữa
    expect(p.migrate(s, { 'de-thi:m/tc-0001': 'x' }).exercises['de-thi:m/tc-0001']).toBeDefined();
  });
  it('bản đồ id đóng gói vào trang chỉ có khoá băm, không chứa id cũ đọc được', async () => {
    const map = (await import('../../src/lib/doi-id-thuc-chien.json')).default as Record<string, string>;
    const { bamId } = await import('../../src/lib/bam-id');
    expect(Object.keys(map).length).toBeGreaterThan(0);
    for (const [k, v] of Object.entries(map)) {
      expect(k).toMatch(/^h:[0-9a-z]+$/);
      expect(v).toMatch(/^de-thi:[a-z0-9-]+\/tc-\d{4}$/);
    }
    // băm ổn định, khác nhau cho id khác nhau
    expect(bamId('de-thi:a/b/cau-01')).toBe(bamId('de-thi:a/b/cau-01'));
    expect(bamId('de-thi:a/b/cau-01')).not.toBe(bamId('de-thi:a/b/cau-02'));
  });
  it('xuất/nhập JSON và báo cho người nghe', async () => {
    const p = await import('../../src/lib/progress');
    let calls = 0;
    const off = p.subscribe(() => calls++);
    p.setLessonStatus('m/c/b', 'dang-hoc', 5);
    const txt = p.exportJson();
    p.resetAll();
    expect(p.load().lessons).toEqual({});
    p.importJson(txt);
    expect(p.load().lessons['m/c/b']!.status).toBe('dang-hoc');
    off();
    expect(calls).toBe(3);
  });
  it('không có localStorage vẫn chạy', async () => {
    delete (globalThis as { localStorage?: unknown }).localStorage;
    const p = await import('../../src/lib/progress');
    expect(p.load()).toEqual(p.emptyState());
    expect(() => p.setLessonStatus('a', 'da-hoc')).not.toThrow();
  });
});

describe('srs (SM-2)', () => {
  const DAY = 86400000;
  it('khoảng cách tăng 1 → 6 → ~15 ngày khi nhớ tốt', () => {
    let c = newCard('x', 0);
    c = review(c, 4, 0);
    expect(c.interval).toBe(1);
    c = review(c, 4, DAY);
    expect(c.interval).toBe(6);
    c = review(c, 4, 7 * DAY);
    expect(c.interval).toBe(15);
  });
  it('quên thì về lại 1 ngày, hệ số dễ không dưới 1,3', () => {
    let c = newCard('x', 0);
    for (let i = 0; i < 10; i++) c = review(c, 0, i);
    expect(c.interval).toBe(1);
    expect(c.ease).toBe(1.3);
  });
  it('lọc thẻ đến hạn theo thứ tự', () => {
    const a = { ...newCard('a', 0), due: 5 };
    const b = { ...newCard('b', 0), due: 3 };
    const c = { ...newCard('c', 0), due: 50 };
    expect(dueCards([a, b, c], 10).map((x) => x.id)).toEqual(['b', 'a']);
  });
});
