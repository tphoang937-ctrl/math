import { useState } from 'preact/hooks';
import { Select, Toggle, Demo } from '../core';
import { sinhSigmaDaiSo } from './lib/do-do';

const TEN = ['a', 'b', 'c', 'd'];
const N = TEN.length;
const tap = (...ps: number[]) => ps.reduce((m, p) => m | (1 << p), 0);
const MAU: { id: string; label: string; sinh: number[] }[] = [
  { id: 'ab', label: 'F = {{a, b}}', sinh: [tap(0, 1)] },
  { id: 'a-ab', label: 'F = {{a}, {a, b}}', sinh: [tap(0), tap(0, 1)] },
  { id: 'ab-bc', label: 'F = {{a, b}, {b, c}}', sinh: [tap(0, 1), tap(1, 2)] },
  { id: 'a-b-c', label: 'F = {{a}, {b}, {c}}', sinh: [tap(0), tap(1), tap(2)] },
];
const viet = (m: number) => {
  if (m === 0) return '∅';
  const ds = TEN.filter((_, p) => (m >> p) & 1);
  return `{${ds.join(', ')}}`;
};

/**
 * σ-đại số sinh bởi một họ F trên X = {a, b, c, d}: chia X thành các nguyên tử (điểm không phân biệt được bằng các tập của F),
 * σ(F) gồm mọi hợp của nguyên tử. Chọn tập B để hỏi B có đo được theo σ(F) không.
 */
export default function SinhSigmaDaiSo({ mau = 'ab' }: { mau?: string }) {
  const [id, setId] = useState(mau);
  const [B, setB] = useState(0);
  const M = MAU.find((m) => m.id === id) ?? MAU[0]!;
  const { nguyenTu, tap: S } = sinhSigmaDaiSo(N, M.sinh);
  const thuoc = S.includes(B);
  const ds = [...S].sort((x, y) => x.toString(2).replace(/0/g, '').length - y.toString(2).replace(/0/g, '').length || x - y);

  return (
    <Demo
      title="σ-đại số sinh bởi một họ tập"
      controls={
        <>
          <Select label="Họ sinh" value={M.id} options={MAU.map((m) => ({ value: m.id, label: m.label }))} onChange={setId} />
          <fieldset class="tt-nhom-chon">
            <legend>Tập B</legend>
            {TEN.map((t, p) => (
              <Toggle key={t} label={t} checked={((B >> p) & 1) === 1} onChange={(v) => setB(v ? B | (1 << p) : B & ~(1 << p))} />
            ))}
          </fieldset>
        </>
      }
      readout={
        <>
          <p>
            Nguyên tử: {nguyenTu.map(viet).join(', ')}. Có {nguyenTu.length} nguyên tử nên σ(F) có {S.length} tập (= 2
            <sup>{nguyenTu.length}</sup>).
          </p>
          <p>σ(F) = {`{ ${ds.map(viet).join(', ')} }`}.</p>
          <p>
            B = {viet(B)} {thuoc ? 'thuộc σ(F): đo được.' : 'không thuộc σ(F): không đo được, vì B cắt một nguyên tử mà không chứa trọn nó.'}
          </p>
        </>
      }
      note="Đọc σ(F) như “thông tin quan sát được”: nếu chỉ biết kết quả có thuộc từng tập của F hay không, ta không phân biệt được hai điểm cùng một nguyên tử. Biến cố đo được là biến cố trả lời được bằng thông tin đó."
    >
      <div role="img" aria-label={`X chia thành ${nguyenTu.length} nguyên tử`} style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--k-3)', padding: 'var(--k-4)' }}>
        {nguyenTu.map((a) => (
          <div
            key={a}
            style={{
              display: 'flex',
              gap: 'var(--k-2)',
              padding: 'var(--k-2) var(--k-3)',
              border: '2px solid var(--chinh)',
              borderRadius: 'var(--bo)',
            }}
          >
            {TEN.map((t, p) =>
              (a >> p) & 1 ? (
                <span
                  key={t}
                  style={{
                    minWidth: '2rem',
                    textAlign: 'center',
                    padding: 'var(--k-1)',
                    borderRadius: 'var(--bo-nho)',
                    fontWeight: 600,
                    background: (B >> p) & 1 ? 'var(--phu)' : 'var(--nen-2)',
                    color: (B >> p) & 1 ? 'var(--tren-chinh)' : 'var(--chu)',
                  }}
                >
                  {t}
                </span>
              ) : null,
            )}
          </div>
        ))}
      </div>
    </Demo>
  );
}
