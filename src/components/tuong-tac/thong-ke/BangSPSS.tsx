import { useMemo, useState } from 'preact/hooks';
import { Demo, Tex } from '../core';
import { bangOneSample, bangBinomial, bangPaired, bangIndependent, bangAnova, bangCrosstabs, bangMannWhitney, bangWilcoxon, bangKruskal, bangCorrelations, bangRegression, type KetQuaSpss, type BangSpss } from './lib/spss';
import './thong-ke.css';

/* eslint-disable @typescript-eslint/no-explicit-any */
const MAU: Record<string, (so_lieu: any) => KetQuaSpss> = {
  'one-sample-t': bangOneSample,
  binomial: bangBinomial,
  'paired-t': bangPaired,
  'independent-t': bangIndependent,
  anova: bangAnova,
  crosstabs: bangCrosstabs,
  'mann-whitney': bangMannWhitney,
  wilcoxon: bangWilcoxon,
  kruskal: bangKruskal,
  correlations: bangCorrelations,
  regression: bangRegression,
};

export interface BangSPSSProps {
  /** loại bảng: one-sample-t, binomial, … */
  mau: string;
  /** số liệu tóm tắt cho loại bảng đó (xem lib/spss.ts) */
  so_lieu: Record<string, unknown>;
  /** khoá các ô bị che (chế độ luyện tập: tự tính rồi bấm để kiểm tra) */
  an?: string[];
  /** tiêu đề khung */
  tieu_de?: string;
  /** chỉ số hàng được tô sáng trong từng bảng, ví dụ hàng được chọn theo Levene: { "1": 0 } */
  hang_sang?: Record<string, number>;
}

function Bang({ b, chon, mo, an, sang, onChon }: { b: BangSpss; chon: string | null; mo: Set<string>; an: Set<string>; sang?: number; onChon: (id: string) => void }) {
  return (
    <div class="tk-spss-khung">
      <table class="tk-spss">
        <caption>{b.tieu_de}</caption>
        <thead>
          {b.phu_de && (
            <tr>
              <th colSpan={b.so_cot_nhan} />
              <th colSpan={b.cot.length}>{b.phu_de}</th>
            </tr>
          )}
          <tr>
            <th colSpan={b.so_cot_nhan} />
            {b.cot.map((c) => (
              <th key={c}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {b.hang.map((h, i) => (
            <tr key={i} class={sang === i ? 'tk-hang-sang' : undefined}>
              {h.nhan.map((n, j) => (
                <td key={j} class="tk-nhan">
                  {n}
                </td>
              ))}
              {h.o.map((o, j) => {
                if (!o) return <td key={j} class="tk-so-o" />;
                const bi = o.id !== undefined && an.has(o.id) && !mo.has(o.id);
                const cls = `tk-o${bi ? ' tk-an' : ''}${o.id && chon === o.id ? ' tk-chon' : ''}`;
                return (
                  <td key={j} class="tk-so-o">
                    <button type="button" class={cls} aria-label={bi ? '? (ô bị che, bấm để xem)' : o.gt} onClick={() => o.id && onChon(o.id)}>
                      {bi ? '?' : o.gt}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
          {b.chu_thich?.map((c, i) => (
            <tr key={`c${i}`}>
              <td class="tk-chu-thich" colSpan={b.so_cot_nhan + b.cot.length}>
                {c}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Bảng kết quả kiểu SPSS dựng từ số liệu tóm tắt. Bấm vào một ô để xem tên cột, ý nghĩa,
 * công thức và phép thay số; ô nào không suy ra được từ bảng thì nói rõ.
 */
export default function BangSPSS({ mau, so_lieu, an = [], tieu_de, hang_sang = {} }: BangSPSSProps) {
  const khoa = JSON.stringify(so_lieu);
  const kq = useMemo(() => MAU[mau]?.(so_lieu), [mau, khoa]);
  const [chon, setChon] = useState<string | null>(null);
  const [mo, setMo] = useState<Set<string>>(new Set());
  if (!kq) return <p>Chưa có mẫu bảng "{mau}".</p>;
  const anSet = new Set(an);
  const g = chon ? kq.giai_thich[chon] : undefined;
  const bam = (id: string) => {
    setChon(id);
    if (anSet.has(id)) setMo((m) => new Set(m).add(id));
  };
  return (
    <Demo
      title={tieu_de ?? `Bảng kết quả SPSS: bấm vào một ô số để xem giải thích`}
      readout={
        g ? (
          <div class="tk-giai-thich">
            <h4>{g.ten}</h4>
            <p>{g.y_nghia}</p>
            {g.cong_thuc && (
              <p>
                Công thức: <Tex tex={g.cong_thuc} />
              </p>
            )}
            {g.thay_so && (
              <p>
                Thay số: <Tex tex={g.thay_so} />
              </p>
            )}
            {g.ghi_chu && <p class="tk-nhat">{g.ghi_chu}</p>}
          </div>
        ) : (
          <p>Chọn một ô số trong bảng.{an.length ? ' Ô "?" bị che: tự tính trước rồi bấm để kiểm tra.' : ''}</p>
        )
      }
    >
      {kq.bang.map((b, i) => (
        <Bang key={i} b={b} chon={chon} mo={mo} an={anSet} sang={hang_sang[String(i)]} onChon={bam} />
      ))}
    </Demo>
  );
}
