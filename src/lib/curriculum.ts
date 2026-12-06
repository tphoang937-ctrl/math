/**
 * Đọc lộ trình (môn → chương → bài) từ content collections và dựng các cấu trúc
 * dùng cho trang: danh sách phẳng, tra cứu theo id, bài trước/sau, đồ thị phụ thuộc.
 */
import { getCollection, type CollectionEntry } from 'astro:content';

export interface LessonNode {
  /** mon/chuong/bai */
  id: string;
  subject: string;
  subjectName: string;
  chapter: string;
  chapterName: string;
  slug: string;
  title: string;
  level: 1 | 2 | 3;
  prereqs: string[];
  /** đã có nội dung MDX chưa */
  written: boolean;
  /** thứ tự toàn cục trong môn */
  order: number;
}

export interface SubjectInfo {
  id: string;
  data: CollectionEntry<'mon'>['data'];
  lessons: LessonNode[];
}

let cache: Promise<{ subjects: SubjectInfo[]; lessons: LessonNode[]; byId: Map<string, LessonNode> }> | null = null;

export function loadCurriculum() {
  cache ??= (async () => {
    const mons = (await getCollection('mon')).sort((a, b) => a.data.thu_tu - b.data.thu_tu || a.id.localeCompare(b.id));
    const written = new Set((await getCollection('bai')).map((b) => b.id));
    const subjects: SubjectInfo[] = [];
    const lessons: LessonNode[] = [];
    for (const m of mons) {
      const ls: LessonNode[] = [];
      let order = 0;
      for (const c of m.data.chuong) {
        for (const b of c.bai) {
          const id = `${m.id}/${c.id}/${b.id}`;
          ls.push({
            id,
            subject: m.id,
            subjectName: m.data.ten,
            chapter: c.id,
            chapterName: c.ten,
            slug: b.id,
            title: b.ten,
            level: b.do_kho,
            prereqs: b.tien_quyet,
            written: written.has(id),
            order: order++,
          });
        }
      }
      subjects.push({ id: m.id, data: m.data, lessons: ls });
      lessons.push(...ls);
    }
    return { subjects, lessons, byId: new Map(lessons.map((l) => [l.id, l])) };
  })();
  return cache;
}

/** Bài trước / sau trong cùng môn (theo thứ tự lộ trình). */
export function neighbours(subject: SubjectInfo, id: string) {
  const i = subject.lessons.findIndex((l) => l.id === id);
  return { prev: subject.lessons[i - 1], next: subject.lessons[i + 1] };
}

/** Các bài cần bài `id` làm tiên quyết. */
export function dependents(lessons: LessonNode[], id: string) {
  return lessons.filter((l) => l.prereqs.includes(id));
}

/** Quan hệ phụ thuộc giữa các môn, suy ra từ tiên quyết của các bài. */
export function subjectEdges(lessons: LessonNode[]): [string, string][] {
  const set = new Set<string>();
  for (const l of lessons) {
    for (const p of l.prereqs) {
      const ps = p.split('/')[0]!;
      if (ps !== l.subject) set.add(`${ps}>${l.subject}`);
    }
  }
  return [...set].map((s) => s.split('>') as [string, string]);
}

export { examLabel } from './exam-label';
