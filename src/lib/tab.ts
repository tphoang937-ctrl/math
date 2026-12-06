/**
 * Bộ điều khiển tab phía trình duyệt cho khung do build sinh (src/lib/rehype-chia-tab.ts, ThucChien.astro).
 * Tiếp cận tăng cường: không có JS thì thanh tab ẩn, mọi ô hiện. ganTab() dựng vai trò WAI-ARIA
 * (tablist/tab/tabpanel, chọn theo focus), mũi tên trái/phải, Home/End, nút "Hiện tất cả",
 * nhớ tab đang chọn theo bài (localStorage, an toàn khi lỗi). hienPhanTu() mở đúng tab chứa một phần tử
 * (neo sâu, bấm mục lục). Ô ẩn bằng thuộc tính hidden: DOM giữ nguyên, trạng thái bên trong không mất.
 */
export const KHOA_TAB = 'math-tab';

export function chiSoKeTiep(phim: string, i: number, n: number): number | null {
  if (phim === 'ArrowRight') return (i + 1) % n;
  if (phim === 'ArrowLeft') return (i - 1 + n) % n;
  if (phim === 'Home') return 0;
  if (phim === 'End') return n - 1;
  return null;
}

type BoNho = Pick<Storage, 'getItem' | 'setItem'> | undefined;
type DaNho = Record<string, Record<string, string>>;

function docDaNho(s: BoNho): DaNho {
  try {
    const v = JSON.parse(s?.getItem(KHOA_TAB) ?? '{}');
    return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  } catch {
    return {};
  }
}

interface DieuKhien {
  chon(khoa: string, opts?: { focus?: boolean; nho?: boolean }): void;
}
const DA_GAN = new WeakMap<HTMLElement, DieuKhien>();
let dem = 0;

export function ganTab(khung: HTMLElement, { bai = '', boNho }: { bai?: string; boNho?: BoNho } = {}) {
  if (DA_GAN.has(khung)) return DA_GAN.get(khung)!;
  const muc = khung.dataset.chiaTab ?? '';
  const thanh = khung.querySelector<HTMLElement>(':scope > [data-thanh-tab]');
  const ds = thanh?.querySelector<HTMLElement>('[data-ds-tab]');
  const nut = [...(ds?.querySelectorAll<HTMLButtonElement>('button[data-tab]') ?? [])];
  const o = [...khung.querySelectorAll<HTMLElement>(':scope > [data-o-tab]')];
  const tatCa = thanh?.querySelector<HTMLButtonElement>('[data-hien-tat-ca]');
  if (!thanh || !ds || !nut.length || nut.length !== o.length) return undefined;

  const goc = `tab${++dem}`;
  ds.setAttribute('role', 'tablist');
  if (ds.dataset.nhan) ds.setAttribute('aria-label', ds.dataset.nhan);
  nut.forEach((b, i) => {
    b.id ||= `${goc}-${i}`;
    b.setAttribute('role', 'tab');
    o[i].setAttribute('role', 'tabpanel');
    o[i].setAttribute('aria-labelledby', b.id);
    o[i].tabIndex = 0;
  });

  const nho = (khoa: string) => {
    if (!bai) return;
    try {
      const v = docDaNho(boNho);
      v[bai] = { ...v[bai], [muc]: khoa };
      boNho?.setItem(KHOA_TAB, JSON.stringify(v));
    } catch {
      /* bộ nhớ bị chặn: không nhớ */
    }
  };
  const datTatCa = (bat: boolean) => {
    khung.toggleAttribute('data-tat-ca', bat);
    tatCa?.setAttribute('aria-pressed', String(bat));
  };
  const chon: DieuKhien['chon'] = (khoa, { focus = false, nho: luu = true } = {}) => {
    const k = Math.max(0, nut.findIndex((b) => b.dataset.tab === khoa));
    datTatCa(false);
    nut.forEach((b, i) => {
      b.setAttribute('aria-selected', String(i === k));
      b.tabIndex = i === k ? 0 : -1;
      o[i].hidden = i !== k;
    });
    if (focus) {
      nut[k].focus();
      nut[k].scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    }
    if (luu) nho(nut[k].dataset.tab!);
  };

  nut.forEach((b, i) => {
    b.addEventListener('click', () => chon(b.dataset.tab!));
    b.addEventListener('keydown', (e) => {
      const k = chiSoKeTiep(e.key, i, nut.length);
      if (k === null) return;
      e.preventDefault();
      chon(nut[k].dataset.tab!, { focus: true });
    });
  });
  // cuối mỗi ô: nút sang tab tiếp theo (học hết một phần thì đi tiếp, không phải cuộn lên thanh tab)
  o.slice(0, -1).forEach((x, i) => {
    const sau = nut[i + 1];
    const hop = document.createElement('p');
    hop.className = 'tab-tiep';
    const b = document.createElement('button');
    b.type = 'button';
    const nhan = sau.cloneNode(true) as HTMLElement;
    nhan.querySelectorAll('.dem-tab').forEach((d) => d.remove());
    b.append('Tiếp: ', ...[...nhan.childNodes]);
    b.normalize();
    if (b.lastChild?.nodeType === Node.TEXT_NODE) b.lastChild.textContent = b.lastChild.textContent!.trimEnd();
    b.addEventListener('click', () => chon(sau.dataset.tab!, { focus: true }));
    hop.append(b);
    x.append(hop);
  });
  tatCa?.addEventListener('click', () => {
    const bat = !khung.hasAttribute('data-tat-ca');
    if (bat) {
      o.forEach((x) => (x.hidden = false));
      datTatCa(true);
    } else chon(nut.find((b) => b.getAttribute('aria-selected') === 'true')?.dataset.tab ?? '', { nho: false });
  });

  const daNho = bai ? docDaNho(boNho)[bai]?.[muc] : undefined;
  chon(daNho && nut.some((b) => b.dataset.tab === daNho) ? daNho : nut[0].dataset.tab!, { nho: false });
  thanh.hidden = false;
  khung.dataset.tabBat = '';
  const dk = { chon };
  DA_GAN.set(khung, dk);
  return dk;
}

/** Phần tử nằm trong một ô tab: chọn đúng tab để nó hiện. Trả về true nếu phần tử thuộc khung tab đã gắn. */
export function hienPhanTu(el: Element | null): boolean {
  const o = el?.closest<HTMLElement>('[data-o-tab]');
  const khung = o?.parentElement;
  const dk = khung && DA_GAN.get(khung);
  if (!o || !dk) return false;
  if (o.hidden) dk.chon(o.dataset.oTab!);
  // khung lồng nhau (hiếm): mở cả khung ngoài
  hienPhanTu(khung.parentElement);
  return true;
}
