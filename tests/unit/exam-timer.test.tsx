// @vitest-environment jsdom
import { describe, expect, it, afterEach, vi } from 'vitest';
import { render, fireEvent, screen, cleanup, act } from '@testing-library/preact';
import ExamTimer from '../../src/components/bai-hoc/ExamTimer';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('ExamTimer', () => {
  it('có thời gian: đếm ngược từ số phút của đề', () => {
    vi.useFakeTimers();
    render(<ExamTimer minutes={90} />);
    expect(screen.getByRole('timer').textContent).toContain('90:00');
    fireEvent.click(screen.getByText('Bắt đầu làm bài'));
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.getByRole('timer').textContent).toContain('89:57');
  });

  it('thiếu thời gian: đếm xuôi, không có "Hết giờ"', () => {
    vi.useFakeTimers();
    render(<ExamTimer />);
    expect(screen.getByRole('timer').textContent).toContain('00:00');
    fireEvent.click(screen.getByText('Bắt đầu làm bài'));
    act(() => {
      vi.advanceTimersByTime(65_000);
    });
    expect(screen.getByRole('timer').textContent).toContain('01:05');
    expect(screen.queryByText('Hết giờ!')).toBeNull();
  });

  it('thiếu thời gian: người học tự đặt số phút thì chuyển sang đếm ngược', () => {
    vi.useFakeTimers();
    render(<ExamTimer />);
    fireEvent.input(screen.getByLabelText(/Tự đặt thời gian/), { target: { value: '45' } });
    expect(screen.getByRole('timer').textContent).toContain('45:00');
    fireEvent.click(screen.getByText('Bắt đầu làm bài'));
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByRole('timer').textContent).toContain('44:59');
  });
});
