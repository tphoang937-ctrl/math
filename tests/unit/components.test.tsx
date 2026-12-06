// @vitest-environment jsdom
import { describe, expect, it, beforeEach, afterEach } from 'vitest';
import { render, fireEvent, screen, cleanup } from '@testing-library/preact';
import { Plot, DraggablePoint, Slider } from '../../src/components/tuong-tac/core';
import LimitExplorer from '../../src/components/tuong-tac/demos/LimitExplorer';
import EpsilonDelta from '../../src/components/tuong-tac/demos/EpsilonDelta';
import SequenceLimit from '../../src/components/tuong-tac/demos/SequenceLimit';
import RiemannSum from '../../src/components/tuong-tac/demos/RiemannSum';
import LinearTransform2D from '../../src/components/tuong-tac/demos/LinearTransform2D';
import BinomialDistribution from '../../src/components/tuong-tac/demos/BinomialDistribution';
import SecantTangent from '../../src/components/tuong-tac/demos/SecantTangent';
import FunctionPlot from '../../src/components/tuong-tac/demos/FunctionPlot';
import AnswerCheck from '../../src/components/bai-hoc/AnswerCheck';
import ChoiceCheck from '../../src/components/bai-hoc/ChoiceCheck';
import { load, resetAll } from '../../src/lib/progress';

beforeEach(() => resetAll());
afterEach(() => cleanup());

describe('Slider', () => {
  it('hiện giá trị và gọi onChange', () => {
    let v = 0;
    render(<Slider label="ε" value={0.5} min={0} max={1} onChange={(x) => (v = x)} />);
    expect(screen.getByText('0,5')).toBeTruthy();
    fireEvent.input(screen.getByRole('slider'), { target: { value: '0.25' } });
    expect(v).toBe(0.25);
  });
  it('thang log trả lại giá trị gốc', () => {
    let v = 0;
    render(<Slider label="h" value={0.01} min={1e-4} max={1} log onChange={(x) => (v = x)} />);
    fireEvent.input(screen.getByRole('slider'), { target: { value: '-2' } });
    expect(v).toBeCloseTo(0.01);
  });
});

describe('DraggablePoint', () => {
  it('di chuyển bằng phím mũi tên và tôn trọng ràng buộc', () => {
    const moves: [number, number][] = [];
    render(
      <Plot x={[0, 10]} y={[0, 10]} label="test">
        <DraggablePoint x={5} y={5} step={1} label="P" constrain={(x) => [Math.min(x, 5.5), 0]} onChange={(x, y) => moves.push([x, y])} />
      </Plot>,
    );
    const p = screen.getByRole('slider', { name: 'P' });
    fireEvent.keyDown(p, { key: 'ArrowLeft' });
    fireEvent.keyDown(p, { key: 'ArrowRight', shiftKey: true });
    expect(moves).toEqual([
      [4, 0],
      [5.5, 0],
    ]);
  });
});

describe('Bài tập chấm tự động', () => {
  it('AnswerCheck chấm đúng/sai và ghi tiến độ', () => {
    const { container } = render(
      <section data-bai-tap="m/c/b#bt-1">
        <AnswerCheck values={['1/2']} />
      </section>,
    );
    const input = container.querySelector('input')!;
    fireEvent.input(input, { target: { value: '0,4' } });
    fireEvent.submit(container.querySelector('form')!);
    expect(screen.getByRole('status').textContent).toMatch(/Chưa đúng/);
    fireEvent.input(input, { target: { value: '0,5' } });
    fireEvent.submit(container.querySelector('form')!);
    expect(screen.getByRole('status').textContent).toMatch(/Chính xác/);
    expect(load().exercises['m/c/b#bt-1']).toMatchObject({ attempts: 2, solved: true });
  });
  it('AnswerCheck báo khi không đọc được', () => {
    const { container } = render(<AnswerCheck values={['2']} />);
    fireEvent.input(container.querySelector('input')!, { target: { value: 'abc' } });
    fireEvent.submit(container.querySelector('form')!);
    expect(screen.getByRole('status').textContent).toMatch(/Không đọc được/);
  });
  it('ChoiceCheck', () => {
    render(
      <section data-bai-tap="m/c/b#tn">
        <ChoiceCheck options={['1', '2', '3']} correct={1} />
      </section>,
    );
    fireEvent.click(screen.getByRole('radio', { name: /B\./ }));
    expect(screen.getByRole('status').textContent).toMatch(/Chính xác/);
    expect(load().exercises['m/c/b#tn']!.solved).toBe(true);
  });
});

describe('Minh hoạ', () => {
  it('LimitExplorer: đổi ví dụ, hiện giới hạn một phía', () => {
    render(<LimitExplorer preset="nhay" />);
    fireEvent.click(screen.getByLabelText('Hiện giới hạn một phía'));
    expect(screen.getByText(/lim x→a⁻ = 1$/)).toBeTruthy();
    expect(screen.getByText(/lim x→a⁺ = 2$/)).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Ví dụ'), { target: { value: 'can' } });
    // √x: chỉ có phía phải
    expect(screen.queryByText('Bên trái')).toBeNull();
    expect(screen.getByText('Bên phải')).toBeTruthy();
  });
  it('EpsilonDelta: δ quá lớn thì chưa đạt, gợi ý δ thì đạt', () => {
    render(<EpsilonDelta preset="tuyen-tinh" />);
    // ε = 0,5 mặc định, δ = 0,5 > ε/2
    expect(screen.getByText(/Chưa đạt/)).toBeTruthy();
    expect(screen.getByText(/công thức chính xác: 0,25/)).toBeTruthy();
    fireEvent.click(screen.getByText('Gợi ý δ'));
    expect(screen.getByText(/đạt yêu cầu/)).toBeTruthy();
  });
  it('EpsilonDelta: hàm bậc thang không có δ', () => {
    render(<EpsilonDelta preset="nhay" />);
    fireEvent.input(screen.getAllByRole('slider')[0]!, { target: { value: String(Math.log10(0.3)) } });
    expect(screen.getByText(/không tìm được δ > 0/)).toBeTruthy();
  });
  it('SequenceLimit: N nhỏ nhất cho 1/n với ε = 0,2 là 6', () => {
    render(<SequenceLimit preset="mot-chia-n" />);
    fireEvent.click(screen.getByText('N nhỏ nhất'));
    expect(screen.getByText(/N = 6 đạt/)).toBeTruthy();
  });
  it('RiemannSum: tổng trái của x² trên [0,2] với n = 4 bằng 1,75', () => {
    render(<RiemannSum preset="x2" />);
    // Δx = 0,5; (0 + 0,25 + 1 + 2,25)·0,5 = 1,75
    expect(screen.getByText('1,75')).toBeTruthy();
    expect(screen.getByText('2,666667')).toBeTruthy();
  });
  it('LinearTransform2D: định thức và ảnh của v', () => {
    render(<LinearTransform2D preset="doi-xung-2-1" />);
    expect(screen.getByText(/^3 – diện tích nhân với 3/)).toBeTruthy();
    expect(screen.getByText('(1, 1) ↦ (3, 3)')).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Ma trận mẫu'), { target: { value: 'chieu' } });
    expect(screen.getByText(/mặt phẳng bị ép/)).toBeTruthy();
  });
  it('BinomialDistribution: P(2 ≤ X ≤ 4) với B(10; 0,3)', () => {
    render(<BinomialDistribution />);
    // tính bằng công thức: 0,233474 + 0,266828 + 0,200121 = 0,700423
    expect(screen.getByText('0,70042')).toBeTruthy();
    expect(screen.getByText('2,1 (độ lệch chuẩn 1,4491)')).toBeTruthy();
  });
  it('SecantTangent: |x| tại 0 không có đạo hàm', () => {
    render(<SecantTangent preset="abs" />);
    expect(screen.getByText('không tồn tại tại điểm này')).toBeTruthy();
  });
  it('FunctionPlot: báo lỗi biểu thức sai', () => {
    render(<FunctionPlot exprs={['2x']} />);
    expect(screen.getByText(/Lỗi biểu thức/)).toBeTruthy();
  });
});
