/**
 * Hàng nút chèn ký hiệu cho ô nhập biểu thức (input/textarea có điều khiển của Preact).
 *
 *   const ref = useRef<HTMLInputElement>(null);
 *   <input ref={ref} value={v} onInput={(e) => setV(e.currentTarget.value)} />
 *   <BanPhimKyHieu ky_hieu={BO_KY_HIEU.logic} o_nhap={ref} nhac_go_tat />
 *
 * Bấm nút: chèn chuỗi tại con trỏ (thay vùng đang chọn), giữ focus ở ô, đặt con trỏ sau ký hiệu
 * và phát sự kiện `input` nên state của ô cập nhật như khi gõ. Nút không lấy focus khi nhấn chuột/chạm.
 * Mỗi ô chỉ nên hiện những ký hiệu mà bộ phân tích của nó chấp nhận (test: chuỗi `data-chen` của từng nút).
 * Không dùng id toàn cục: ô đích truyền bằng ref (một ref hoặc mảng ref; nhiều ô thì chèn vào ô được focus gần nhất).
 */
import { useEffect, useRef } from 'preact/hooks';

export interface KyHieu {
  /** chữ hiện trên nút */
  nhan: string;
  /** chuỗi chèn vào ô */
  chen: string;
  /** nhãn cho trình đọc màn hình, bắt đầu bằng "Chèn …" */
  ten: string;
  /** vị trí con trỏ trong chuỗi chèn (mặc định: cuối), ví dụ 5 cho "sqrt()" để con trỏ nằm trong ngoặc */
  con_tro?: number;
  /** cách gõ tắt bằng bàn phím, hiện trong title và dòng nhắc */
  go_tat?: string;
}

type ONhap = HTMLInputElement | HTMLTextAreaElement;
type RefONhap = { current: ONhap | null };

/** Chèn `chen` vào ô tại con trỏ (thay vùng chọn), đặt con trỏ, rồi phát sự kiện input. */
export function chenTaiConTro(el: ONhap, chen: string, conTro: number = chen.length): void {
  const v = el.value;
  const dau = el.selectionStart ?? v.length;
  const cuoi = el.selectionEnd ?? dau;
  el.value = v.slice(0, dau) + chen + v.slice(cuoi);
  const p = dau + conTro;
  el.setSelectionRange(p, p);
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

const k = (nhan: string, chen: string, ten: string, them: Partial<KyHieu> = {}): KyHieu => ({ nhan, chen, ten, ...them });

/** Các ký hiệu đơn lẻ, ghép thành bộ theo bộ phân tích của từng ô. */
export const KY_HIEU = {
  phuDinh: k('¬', '¬', 'Chèn ký hiệu phủ định', { go_tat: '~' }),
  hoi: k('∧', '∧', 'Chèn ký hiệu hội', { go_tat: '&' }),
  tuyen: k('∨', '∨', 'Chèn ký hiệu tuyển', { go_tat: '|' }),
  keoTheo: k('→', '→', 'Chèn ký hiệu kéo theo', { go_tat: '->' }),
  tuongDuong: k('↔', '↔', 'Chèn ký hiệu tương đương', { go_tat: '<->' }),
  tuyenLoaiTru: k('⊕', '⊕', 'Chèn ký hiệu tuyển loại trừ', { go_tat: '^' }),
  hang0: k('0', '0', 'Chèn hằng sai 0'),
  hang1: k('1', '1', 'Chèn hằng đúng 1'),
  moNgoac: k('(', '(', 'Chèn ngoặc mở'),
  dongNgoac: k(')', ')', 'Chèn ngoặc đóng'),
  moVuong: k('[', '[', 'Chèn ngoặc vuông mở'),
  dongVuong: k(']', ']', 'Chèn ngoặc vuông đóng'),
  chamPhay: k(';', ';', 'Chèn dấu chấm phẩy'),
  buBoole: k('′', "'", 'Chèn dấu bù (viết sau biến, như x′)', { go_tat: "'" }),
  nhanBoole: k('·', '·', 'Chèn phép nhân Boole', { go_tat: '* hoặc viết liền xy' }),
  congBoole: k('+', '+', 'Chèn phép cộng Boole'),
  hop: k('∪', '∪', 'Chèn ký hiệu hợp', { go_tat: 'u' }),
  giao: k('∩', '∩', 'Chèn ký hiệu giao', { go_tat: 'n' }),
  hieu: k('∖', '∖', 'Chèn ký hiệu hiệu', { go_tat: '\\ hoặc -' }),
  hieuDoiXung: k('Δ', 'Δ', 'Chèn ký hiệu hiệu đối xứng'),
  buTap: k('′', "'", 'Chèn dấu phần bù (viết sau tập, như A′)', { go_tat: "'" }),
  rong: k('∅', '∅', 'Chèn tập rỗng'),
  tapR: k('ℝ', 'ℝ', 'Chèn tập số thực', { go_tat: 'R' }),
  nhoHonBang: k('≤', '≤', 'Chèn dấu nhỏ hơn hoặc bằng', { go_tat: '<=' }),
  lonHonBang: k('≥', '≥', 'Chèn dấu lớn hơn hoặc bằng', { go_tat: '>=' }),
  khac: k('≠', '≠', 'Chèn dấu khác', { go_tat: '!=' }),
  amVoCuc: k('−∞', '−∞', 'Chèn âm vô cực', { go_tat: '-inf' }),
  duongVoCuc: k('+∞', '+∞', 'Chèn dương vô cực', { go_tat: 'inf' }),
  can: k('√', '√', 'Chèn căn bậc hai (trước một số, như √2)'),
  triTuyetDoi: k('|x|', '||', 'Chèn cặp dấu trị tuyệt đối', { con_tro: 1 }),
  binhPhuong: k('x²', '²', 'Chèn bình phương', { go_tat: '^2' }),
  // cú pháp máy (src/lib/expr.ts): chỉ nhận ký tự ASCII
  nhoHonBangMay: k('≤', '<=', 'Chèn dấu nhỏ hơn hoặc bằng (<=)', { go_tat: '<=' }),
  lonHonBangMay: k('≥', '>=', 'Chèn dấu lớn hơn hoặc bằng (>=)', { go_tat: '>=' }),
  nhoHon: k('<', '<', 'Chèn dấu nhỏ hơn'),
  lonHon: k('>', '>', 'Chèn dấu lớn hơn'),
  bangMay: k('=', '==', 'Chèn dấu bằng (==)', { go_tat: '==' }),
  khacMay: k('≠', '!=', 'Chèn dấu khác (!=)', { go_tat: '!=' }),
  vaMay: k('và', '&&', 'Chèn phép và (&&)', { go_tat: '&&' }),
  hoacMay: k('hoặc', '||', 'Chèn phép hoặc (||)', { go_tat: '||' }),
  luyThua: k('xⁿ', '^', 'Chèn phép luỹ thừa (^)', { go_tat: '^' }),
  mod: k('mod', 'mod()', 'Chèn hàm số dư mod(x, m)', { con_tro: 4 }),
  canMay: k('√', 'sqrt()', 'Chèn căn bậc hai sqrt()', { con_tro: 5, go_tat: 'sqrt(…)' }),
  pi: k('π', 'π', 'Chèn số pi', { go_tat: 'pi' }),
  phanSo: k('/', '/', 'Chèn dấu phân số'),
  tru: k('−', '-', 'Chèn dấu trừ'),
} satisfies Record<string, KyHieu>;

const K = KY_HIEU;
/** Bộ dựng sẵn. Chuỗi chèn khớp các bộ phân tích đang có; ô dùng bộ phân tích khác thì tự ghép từ KY_HIEU. */
export const BO_KY_HIEU = {
  /** logic mệnh đề: ¬ ∧ ∨ → ↔, ngoặc, hằng 0 1 */
  logic: [K.phuDinh, K.hoi, K.tuyen, K.keoTheo, K.tuongDuong, K.moNgoac, K.dongNgoac, K.hang0, K.hang1],
  /** đại số Boole: x′, ·, +, ⊕ */
  boole: [K.buBoole, K.nhanBoole, K.congBoole, K.tuyenLoaiTru, K.moNgoac, K.dongNgoac, K.hang0, K.hang1],
  /** biểu thức tập hợp: ∪ ∩ ∖ Δ, phần bù viết sau (A′), ∅ */
  tapHop: [K.hop, K.giao, K.hieu, K.hieuDoiXung, K.buTap, K.rong, K.moNgoac, K.dongNgoac],
  /** khoảng số và bất phương trình (đọc ≤ ≥ ≠ ∞ √n ℝ ∅ trực tiếp) */
  khoang: [K.nhoHonBang, K.lonHonBang, K.khac, K.moNgoac, K.dongNgoac, K.moVuong, K.dongVuong, K.chamPhay, K.amVoCuc, K.duongVoCuc, K.can, K.hop, K.rong, K.tapR, K.triTuyetDoi, K.binhPhuong],
  /** điều kiện viết theo cú pháp máy của src/lib/expr.ts (so sánh, và/hoặc, mod) */
  dieuKien: [K.nhoHonBangMay, K.lonHonBangMay, K.nhoHon, K.lonHon, K.bangMay, K.khacMay, K.vaMay, K.hoacMay, K.luyThua, K.mod, K.moNgoac, K.dongNgoac],
  /** đáp số (parseAnswer): phân số, dấu trừ, căn, π, luỹ thừa */
  dapSo: [K.phanSo, K.tru, K.canMay, K.pi, K.luyThua, K.moNgoac, K.dongNgoac],
  /** phân số đơn giản: a/b, số âm */
  phanSo: [K.phanSo, K.tru],
} satisfies Record<string, KyHieu[]>;

export interface BanPhimKyHieuProps {
  ky_hieu: KyHieu[];
  /** ô đích: một ref hoặc nhiều ref (chèn vào ô được focus gần nhất, mặc định ô đầu) */
  o_nhap: RefONhap | RefONhap[];
  /** nhãn nhóm cho trình đọc màn hình */
  nhan?: string;
  /** thêm một dòng nhỏ nhắc cách gõ tắt (lấy từ go_tat của các nút) */
  nhac_go_tat?: boolean;
}

export function BanPhimKyHieu({ ky_hieu, o_nhap, nhan = 'Chèn ký hiệu', nhac_go_tat = false }: BanPhimKyHieuProps) {
  const ds = Array.isArray(o_nhap) ? o_nhap : [o_nhap];
  const ganNhat = useRef<ONhap | null>(null);

  useEffect(() => {
    const els = ds.map((r) => r.current).filter((e): e is ONhap => !!e);
    const nghe = (e: Event) => (ganNhat.current = e.currentTarget as ONhap);
    for (const el of els) el.addEventListener('focus', nghe);
    return () => {
      for (const el of els) el.removeEventListener('focus', nghe);
    };
  });

  const dich = (): ONhap | null => {
    const cac = ds.map((r) => r.current).filter((e): e is ONhap => !!e && e.isConnected);
    const g = ganNhat.current;
    return g && cac.includes(g) ? g : (cac[0] ?? null);
  };

  const bam = (kh: KyHieu) => {
    const el = dich();
    if (!el) return;
    el.focus();
    chenTaiConTro(el, kh.chen, kh.con_tro);
  };

  const goTat = ky_hieu.filter((x) => x.go_tat);
  return (
    <div class="tt-ban-phim-khoi">
      <div class="tt-ban-phim" role="group" aria-label={nhan}>
        {ky_hieu.map((kh) => (
          <button
            type="button"
            key={kh.chen + kh.nhan}
            data-chen={kh.chen}
            aria-label={kh.ten}
            title={kh.go_tat ? `${kh.ten}; gõ tắt: ${kh.go_tat}` : kh.ten}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => bam(kh)}
          >
            {kh.nhan}
          </button>
        ))}
      </div>
      {nhac_go_tat && goTat.length > 0 && (
        <p class="tt-note tt-go-tat">
          Có thể gõ tắt: {goTat.map((x) => `${x.nhan} ${x.go_tat}`).join(', ')}.
        </p>
      )}
    </div>
  );
}
