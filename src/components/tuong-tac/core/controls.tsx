/** Điều khiển HTML dùng chung: thanh trượt, chọn ví dụ, công tắc, ô số. */
import type { ComponentChildren } from 'preact';
import { useIdTT } from './useIdTT';
import { fmt } from '../../../lib/math/format';

export interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  /** cách hiển thị giá trị; mặc định fmt(v) */
  format?: (v: number) => string;
  /** thang log: thanh trượt chạy theo log10(v) (v > 0) */
  log?: boolean;
}

export function Slider({ label, value, min, max, step, onChange, format = (v) => fmt(v), log }: SliderProps) {
  const id = useIdTT('thanh-truot');
  const toPos = (v: number) => (log ? Math.log10(v) : v);
  const fromPos = (p: number) => (log ? 10 ** p : p);
  const lo = toPos(min);
  const hi = toPos(max);
  return (
    <div class="tt-slider">
      <label for={id}>
        {label} = <output>{format(value)}</output>
      </label>
      <input
        id={id}
        type="range"
        min={lo}
        max={hi}
        step={log ? (hi - lo) / 500 : (step ?? (max - min) / 200)}
        value={toPos(value)}
        aria-valuetext={format(value)}
        onInput={(e) => onChange(fromPos(Number((e.target as HTMLInputElement).value)))}
      />
    </div>
  );
}

export function Select<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  const id = useIdTT('chon');
  return (
    <div class="tt-select">
      <label for={id}>{label}</label>
      <select id={id} value={value} onChange={(e) => onChange((e.target as HTMLSelectElement).value as T)}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label class="tt-toggle">
      <input type="checkbox" checked={checked} onChange={(e) => onChange((e.target as HTMLInputElement).checked)} />
      {label}
    </label>
  );
}

export function NumberInput({
  label,
  value,
  onChange,
  step = 0.1,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  step?: number;
}) {
  return (
    <label class="tt-number">
      <span>{label}</span>
      <input
        type="number"
        step={step}
        value={Number(value.toFixed(3))}
        onInput={(e) => {
          const v = Number((e.target as HTMLInputElement).value);
          if (Number.isFinite(v)) onChange(v);
        }}
      />
    </label>
  );
}

/** Khung chung của một minh hoạ: tiêu đề, vùng vẽ, bảng điều khiển, chú thích. */
export function Demo({
  title,
  children,
  controls,
  readout,
  note,
}: {
  title: string;
  children: ComponentChildren;
  controls?: ComponentChildren;
  readout?: ComponentChildren;
  note?: ComponentChildren;
}) {
  return (
    <figure class="tt-demo">
      <figcaption class="tt-title">{title}</figcaption>
      <div class="tt-canvas">{children}</div>
      {controls && <div class="tt-controls">{controls}</div>}
      {readout && (
        <div class="tt-readout" aria-live="polite">
          {readout}
        </div>
      )}
      {note && <p class="tt-note">{note}</p>}
    </figure>
  );
}
