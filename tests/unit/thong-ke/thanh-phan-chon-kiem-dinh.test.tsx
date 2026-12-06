// @vitest-environment jsdom
/** SoDoChonKiemDinh: bấm lần lượt các câu trả lời, ra phép kiểm định, quay lại, làm lại. */
import { describe, expect, it, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/preact';
import SoDoChonKiemDinh from '../../../src/components/tuong-tac/thong-ke/SoDoChonKiemDinh';

afterEach(() => cleanup());
const bam = (re: RegExp) => fireEvent.click(screen.getByRole('button', { name: re }));

describe('SoDoChonKiemDinh', () => {
  it('đi tới Mann–Whitney, có menu SPSS và liên kết bài học', () => {
    const { container } = render(<SoDoChonKiemDinh />);
    bam(/^So sánh trung bình/);
    bam(/^Hai nhóm/);
    bam(/^Độc lập/);
    bam(/^Không/);
    const kq = container.querySelector('.tk-chon-kq')!;
    expect(kq.textContent).toContain('Mann–Whitney U');
    expect(kq.textContent).toContain('Analyze → Nonparametric Tests');
    expect(kq.querySelector('a')?.getAttribute('href')).toContain('bai/thong-ke/dinh-tinh-phi-tham-so/kiem-dinh-phi-tham-so/');
    expect(container.querySelectorAll('.tk-chon-da li')).toHaveLength(4);
  });
  it('quay lại một bước và làm lại', () => {
    const { container } = render(<SoDoChonKiemDinh />);
    bam(/^So sánh trung bình/);
    bam(/^Ba nhóm trở lên/);
    bam(/^Có/);
    expect(container.querySelector('.tk-chon-kq')?.textContent).toContain('One-Way ANOVA');
    bam(/^Quay lại/);
    expect(container.querySelector('.tk-chon-kq')).toBeNull();
    bam(/^Không/);
    expect(container.querySelector('.tk-chon-kq')?.textContent).toContain('Kruskal–Wallis H');
    bam(/^Làm lại/);
    expect(container.querySelectorAll('.tk-chon-da li')).toHaveLength(0);
  });
});
