// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/preact';
import DoThiCoBan from '../../../src/components/tuong-tac/cau-truc-roi-rac/DoThiCoBan';
import DuyetDoThi from '../../../src/components/tuong-tac/cau-truc-roi-rac/DuyetDoThi';
import EulerHamilton from '../../../src/components/tuong-tac/cau-truc-roi-rac/EulerHamilton';
import HinhDoThi from '../../../src/components/tuong-tac/cau-truc-roi-rac/HinhDoThi';

afterEach(() => cleanup());

const dinh = (t: string) => screen.getByRole('button', { name: `Đỉnh ${t}` });
const canh = (t: string) => screen.getByRole('button', { name: `Cạnh ${t}` });
const bamDinh = (...ds: string[]) => ds.forEach((t) => fireEvent.click(dinh(t)));
const doc = (id: string) => screen.getByTestId(id).textContent ?? '';

describe('DoThiCoBan', () => {
  const props = { dinh: ['a', 'b', 'c'], canh: [['a', 'b'], ['b', 'c']] as [string, string][] };

  it('hiện bậc từng đỉnh và kiểm định lý bắt tay', () => {
    render(<DoThiCoBan {...props} />);
    expect(doc('bac-a')).toBe('1');
    expect(doc('bac-b')).toBe('2');
    expect(doc('bat-tay')).toMatch(/1 \+ 2 \+ 1 = 4 = 2 · 2/);
    expect(doc('loai-do-thi')).toMatch(/đơn đồ thị/);
  });

  it('bấm hai đỉnh thì nối cạnh; ma trận kề cập nhật', () => {
    render(<DoThiCoBan {...props} />);
    bamDinh('a', 'c');
    expect(doc('bac-a')).toBe('2');
    const bang = screen.getByRole('table', { name: /ma trận kề/i });
    expect(within(bang).getByTestId('A-0-2').textContent).toBe('1');
    expect(within(bang).getByTestId('A-2-0').textContent).toBe('1');
  });

  it('nối thêm một cạnh song song thì thành đa đồ thị, ô ma trận kề là 2', () => {
    render(<DoThiCoBan {...props} />);
    bamDinh('a', 'b');
    expect(doc('loai-do-thi')).toMatch(/đa đồ thị/);
    expect(screen.getByTestId('A-0-1').textContent).toBe('2');
  });

  it('bấm vào nền thì thêm đỉnh mới', () => {
    const { container } = render(<DoThiCoBan {...props} />);
    fireEvent.click(container.querySelector('[data-nen]')!, { clientX: 40, clientY: 40 });
    expect(dinh('d')).toBeTruthy();
    expect(doc('bac-d')).toBe('0');
    expect(doc('dinh-dac-biet')).toMatch(/cô lập: d/);
  });

  it('chế độ xoá: bấm cạnh để xoá', () => {
    render(<DoThiCoBan {...props} />);
    fireEvent.click(screen.getByRole('radio', { name: /xoá/i }));
    fireEvent.click(canh('a–b'));
    expect(doc('bac-a')).toBe('0');
    expect(doc('dinh-dac-biet')).toMatch(/treo: b, c/);
  });

  it('có hướng: hiện bậc vào, bậc ra, hai tổng bằng số cung', () => {
    render(<DoThiCoBan {...props} co_huong />);
    expect(doc('bac-ra-a')).toBe('1');
    expect(doc('bac-vao-a')).toBe('0');
    expect(doc('bat-tay')).toMatch(/bậc ra = 2.*bậc vào = 2.*2 cung/);
  });

  it('cho phép khuyên: bấm một đỉnh hai lần thì thêm khuyên, bậc tăng 2', () => {
    render(<DoThiCoBan {...props} cho_khuyen />);
    bamDinh('c', 'c');
    expect(doc('bac-c')).toBe('3');
    expect(doc('loai-do-thi')).toMatch(/khuyên/);
  });

  it('không cho khuyên: bấm lại đỉnh đang chọn thì bỏ chọn', () => {
    render(<DoThiCoBan {...props} />);
    bamDinh('c');
    expect(dinh('c').getAttribute('aria-pressed')).toBe('true');
    bamDinh('c');
    expect(dinh('c').getAttribute('aria-pressed')).toBe('false');
    expect(doc('bac-c')).toBe('1');
  });
});

describe('DuyetDoThi', () => {
  const props = {
    dinh: ['A', 'B', 'C', 'D', 'E'],
    canh: [['A', 'B'], ['A', 'D'], ['A', 'E'], ['B', 'D'], ['D', 'C']] as [string, string][],
  };
  const sau = () => fireEvent.click(screen.getByRole('button', { name: 'Bước sau' }));

  it('chạy BFS từng bước: thứ tự thăm và hàng đợi', () => {
    render(<DuyetDoThi {...props} />);
    expect(doc('thu-tu')).toMatch(/A$/);
    sau();
    sau();
    expect(doc('thu-tu')).toMatch(/A, B, D$/);
    expect(doc('cho')).toMatch(/B.*D/);
    fireEvent.click(screen.getByRole('button', { name: 'Chạy hết' }));
    expect(doc('thu-tu')).toMatch(/A, B, D, E, C/);
  });

  it('đổi sang DFS: thứ tự A, B, D, C, E và ngăn xếp', () => {
    render(<DuyetDoThi {...props} />);
    fireEvent.click(screen.getByRole('radio', { name: /chiều sâu/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Chạy hết' }));
    expect(doc('thu-tu')).toMatch(/A, B, D, C, E/);
    expect(screen.getByText(/ngăn xếp/i)).toBeTruthy();
  });

  it('đổi đỉnh xuất phát thì chạy lại từ đầu', () => {
    render(<DuyetDoThi {...props} />);
    fireEvent.change(screen.getByLabelText(/xuất phát/i), { target: { value: '2' } });
    expect(doc('thu-tu')).toMatch(/^C$/);
  });

  it('bấm cạnh để bỏ: số thành phần liên thông và cầu thay đổi', () => {
    render(<DuyetDoThi {...props} />);
    expect(doc('lien-thong')).toMatch(/liên thông/);
    expect(doc('cau')).toMatch(/A–E/);
    expect(doc('cau')).toMatch(/D–C/);
    fireEvent.click(canh('A–E'));
    expect(doc('lien-thong')).toMatch(/2 thành phần/);
    fireEvent.click(screen.getByRole('button', { name: 'Chạy hết' }));
    expect(doc('thu-tu')).not.toMatch(/E/);
  });
});

describe('EulerHamilton', () => {
  // đa đồ thị trong một câu Thực chiến: mọi đỉnh bậc lẻ
  const DA = {
    dinh: ['A', 'B', 'C', 'D'],
    canh: [['A', 'B', 1], ['A', 'B', 3], ['A', 'C', 6], ['B', 'C', 5], ['B', 'D', 4], ['B', 'D', 2], ['C', 'D', 7]] as [string, string, number][],
  };
  const PHONG_BI = {
    dinh: ['a', 'b', 'c', 'd', 'e'],
    canh: [['a', 'b'], ['b', 'c'], ['c', 'd'], ['d', 'a'], ['a', 'c'], ['b', 'd'], ['a', 'e'], ['e', 'b']] as [string, string][],
  };

  it('Euler: chỉ ra các đỉnh bậc lẻ và kết luận', () => {
    render(<EulerHamilton {...DA} />);
    expect(doc('ket-luan')).toMatch(/4 đỉnh bậc lẻ/);
    render(<EulerHamilton {...PHONG_BI} />);
    expect(screen.getAllByTestId('ket-luan')[1]!.textContent).toMatch(/đường đi Euler/);
  });

  it('Euler: đi bằng cách bấm đỉnh kế tiếp; báo khi không còn cạnh chưa đi', () => {
    render(<EulerHamilton {...PHONG_BI} />);
    bamDinh('c', 'd', 'a');
    expect(doc('tien-do')).toMatch(/2\/8 cạnh/);
    bamDinh('d'); // cạnh d–a đã đi, không có cạnh a–d khác
    expect(screen.getByRole('alert').textContent).toMatch(/không còn cạnh/i);
    bamDinh('e', 'b', 'a', 'c', 'b', 'd');
    expect(doc('tien-do')).toMatch(/8\/8 cạnh/);
    expect(doc('tien-do')).toMatch(/đường đi Euler/);
  });

  it('Euler: nút xem lời giải tô một hành trình Hierholzer', () => {
    render(<EulerHamilton {...PHONG_BI} />);
    fireEvent.click(screen.getByRole('button', { name: /xem một lời giải/i }));
    expect(doc('tien-do')).toMatch(/8\/8 cạnh/);
  });

  it('Hamilton: kiểm tra Dirac và Ore; tự đi một chu trình', () => {
    const G = {
      dinh: ['1', '2', '3', '4', '5'],
      canh: [['1', '2'], ['1', '5'], ['1', '3'], ['1', '4'], ['3', '5'], ['3', '4'], ['5', '2'], ['5', '4'], ['2', '4']] as [string, string][],
    };
    render(<EulerHamilton {...G} che_do="hamilton" />);
    expect(doc('dieu-kien')).toMatch(/Dirac.*thoả/);
    bamDinh('1', '2', '5', '3', '4', '1');
    expect(doc('tien-do')).toMatch(/chu trình Hamilton/);
  });

  it('Hamilton: không cho đi tới đỉnh không kề hoặc đã đi qua', () => {
    render(<EulerHamilton {...PHONG_BI} che_do="hamilton" />);
    bamDinh('e', 'c');
    expect(screen.getByRole('alert').textContent).toMatch(/không kề/);
    bamDinh('a', 'e');
    expect(screen.getByRole('alert').textContent).toMatch(/đã đi qua/);
  });
});

describe('HinhDoThi (hình tĩnh)', () => {
  it('vẽ nhãn đỉnh, trọng số và mũi tên khi có hướng', () => {
    const { container } = render(
      <HinhDoThi dinh={['A', 'B', 'C']} canh={[['A', 'B', 4], ['B', 'C', 2]]} co_huong trong_so mo_ta="Đồ thị có hướng ba đỉnh" />,
    );
    expect(screen.getByRole('img', { name: 'Đồ thị có hướng ba đỉnh' })).toBeTruthy();
    expect([...container.querySelectorAll('.dinh text')].map((t) => t.textContent)).toEqual(['A', 'B', 'C']);
    expect([...container.querySelectorAll('.trong-so')].map((t) => t.textContent)).toEqual(['4', '2']);
    expect(container.querySelectorAll('[marker-end]').length).toBe(2);
    // hình tĩnh: không có nút bấm
    expect(screen.queryAllByRole('button').length).toBe(0);
  });
  it('không trọng số thì không vẽ nhãn cạnh; có thể ghi nhãn cạnh e1, e2…', () => {
    const { container } = render(<HinhDoThi dinh={['a', 'b']} canh={[['a', 'b'], ['a', 'b']]} nhan_canh />);
    expect(container.querySelectorAll('.trong-so').length).toBe(0);
    expect([...container.querySelectorAll('.nhan-canh')].map((t) => t.textContent)).toEqual(['e1', 'e2']);
  });
});
