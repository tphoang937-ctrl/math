/**
 * Giữ hình khi người học đang gõ dở biểu thức.
 *
 *   const ket = useMemo(() => thuPhanTich(src), [src]);              // { e } hoặc { loi }
 *   const { giaTri: e, dangCho } = useHopLeGanNhat(ket.e ?? null);  // e: của biểu thức hợp lệ gần nhất
 *   <Demo
 *     readout={<KetQuaCho dang_cho={dangCho} loi={ket.loi} co_hinh_cu={e !== null}>{kết quả theo e}</KetQuaCho>}
 *   >
 *     <KhungCho dang_cho={dangCho}>{hình theo e, hoặc hình rỗng cùng kích thước khi e === null}</KhungCho>
 *   </Demo>
 *
 * Hình không biến mất (khung không co, trang không nhảy): chỉ mờ đi và có nhãn chờ nhỏ phủ lên.
 * Vùng kết quả xếp kết quả cũ (ẩn, vẫn giữ chỗ) và thông báo chờ chồng lên nhau, nên chiều cao không giảm.
 */
import type { ComponentChildren } from 'preact';
import { useLayoutEffect, useRef } from 'preact/hooks';

/** Giá trị hợp lệ gần nhất: `giaTri` hiện tại nếu khác null/undefined, ngược lại giá trị hợp lệ trước đó (null nếu chưa có). */
export function useHopLeGanNhat<T>(giaTri: T | null | undefined): { giaTri: T | null; dangCho: boolean } {
  const gan = useRef<T | null>(null);
  const hopLe = giaTri !== null && giaTri !== undefined;
  if (hopLe) gan.current = giaTri;
  return { giaTri: hopLe ? giaTri : gan.current, dangCho: !hopLe };
}

/**
 * Ref cho một vùng "treo": sau mỗi lần vẽ (và khi cỡ đổi), đặt min-height bằng chiều cao lớn nhất đã đo,
 * nên vùng không co lại khi nội dung nhỏ đi và nội dung bên dưới không bị kéo lên.
 */
export function useGiuChieuCao<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const lonNhat = useRef(0);
  const do_ = () => {
    const el = ref.current;
    if (!el) return;
    const h = el.offsetHeight;
    if (h > lonNhat.current) {
      lonNhat.current = h;
      el.style.minHeight = `${h}px`;
    }
  };
  useLayoutEffect(do_);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(do_);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return ref;
}

const NHAN_CHO = 'Đang chờ biểu thức hợp lệ…';

/**
 * Khung treo quanh hình/bảng: giữ chiều cao lớn nhất đã hiện; khi đang chờ thì làm mờ và phủ nhãn chờ.
 * `cao_giu_cho`: chiều cao đặt sẵn từ đầu (ví dụ "17rem" cho bảng 3 biến) để lần đầu bảng cao lên cũng không đẩy trang.
 * `cuon`: nội dung cao hơn trần thì cuộn bên trong khung (tiêu đề bảng dính trên đầu).
 * `loi`: ghi luôn lý do trên nhãn (role=status) khi minh hoạ không có vùng KetQuaCho riêng cho phần này.
 */
export function KhungCho({
  dang_cho,
  children,
  nhan = NHAN_CHO,
  loi,
  cao_giu_cho,
  cuon = false,
}: {
  dang_cho: boolean;
  children?: ComponentChildren;
  nhan?: string;
  loi?: string | null;
  cao_giu_cho?: string;
  cuon?: boolean;
}) {
  const noi = useGiuChieuCao<HTMLDivElement>();
  return (
    <div
      class="tt-khung-cho"
      data-dang-cho={dang_cho ? '' : undefined}
      aria-busy={dang_cho ? 'true' : 'false'}
      style={cao_giu_cho ? { minHeight: cao_giu_cho } : undefined}
    >
      <div ref={noi} class={cuon ? 'tt-khung-cho-noi tt-cuon-doc' : 'tt-khung-cho-noi'}>
        {children}
      </div>
      {dang_cho && (
        <div class="tt-khung-cho-nhan" {...(loi ? { role: 'status' } : { 'aria-hidden': 'true' })}>
          <span class="tt-cho-cham" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          {loi ? (
            <span class="tt-loi-diu">
              <span class="tt-loi-diu-tieu-de">{nhan}</span> {loi}
            </span>
          ) : (
            nhan
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Vùng kết quả: hợp lệ thì hiện kết quả; đang chờ thì hiện thông báo dịu kèm lý do,
 * kết quả cũ vẫn giữ chỗ (ẩn) nên vùng không co lại.
 */
export function KetQuaCho({
  dang_cho,
  loi,
  co_hinh_cu = false,
  children,
}: {
  dang_cho: boolean;
  loi?: string | null;
  /** đã có biểu thức hợp lệ trước đó (hình đang giữ là của nó) */
  co_hinh_cu?: boolean;
  children?: ComponentChildren;
}) {
  const ref = useGiuChieuCao<HTMLDivElement>();
  return (
    <div ref={ref} class="tt-ket-qua-cho" data-dang-cho={dang_cho ? '' : undefined}>
      <div class="tt-ket-qua-lop" aria-hidden={dang_cho ? 'true' : undefined} data-an={dang_cho ? '' : undefined}>
        {children}
      </div>
      {dang_cho && (
        <p class="tt-ket-qua-lop tt-loi-diu">
          <span class="tt-loi-diu-tieu-de">{NHAN_CHO}</span> {loi}
          {co_hinh_cu && ' Hình và kết quả đang giữ theo biểu thức hợp lệ gần nhất.'}
        </p>
      )}
    </div>
  );
}
