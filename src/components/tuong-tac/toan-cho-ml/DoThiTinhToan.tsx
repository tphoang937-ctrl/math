/**
 * Đồ thị tính toán: lan truyền xuôi tính giá trị từng nút, lan truyền ngược tính v̄ = ∂(đầu ra)/∂v
 * từng bước, mỗi bước = đạo hàm cục bộ × gradient từ trên, cộng dồn qua các nhánh.
 */
import { useState } from 'preact/hooks';
import { Demo, Select, Slider, Tex } from '../core';
import { DO_THI_MAU, KY_HIEU_DAO_HAM, cacBuoc, daoHamCucBo, tinhNguoc, tinhXuoi } from './lib/do-thi-tinh-toan';
import { so } from './lib/chu';

export interface DoThiTinhToanProps {
  do_thi?: string;
}

const TEN_PHEP: Record<string, string> = { cong: '+', tru: '−', nhan: '×', sigmoid: 'σ', 'binh-phuong': '( )²', exp: 'exp', sin: 'sin', vao: '' };
const W = 640;
const Hh = 320;
const px = (t: number) => 40 + (t / 100) * (W - 80);
const py = (t: number) => 24 + (t / 100) * (Hh - 48);

export default function DoThiTinhToan({ do_thi = 'co-ban' }: DoThiTinhToanProps) {
  const [id, setId] = useState(DO_THI_MAU[do_thi] ? do_thi : 'co-ban');
  const G = DO_THI_MAU[id];
  const macDinh = (g: typeof G) => Object.fromEntries(g.nut.filter((n) => n.op === 'vao').map((n) => [n.id, n.mac_dinh ?? 0]));
  const [vao, setVao] = useState<Record<string, number>>(macDinh(G));
  const [buoc, setBuoc] = useState(0);
  const buocs = cacBuoc(G);
  const v = tinhXuoi(G, vao);
  const d = tinhNguoc(G, v);
  const ra = G.nut[G.nut.length - 1];
  const dauVao = G.nut.filter((n) => n.op === 'vao');

  const daXuoi = (nid: string) => G.nut.find((n) => n.id === nid)!.op === 'vao' || buocs.findIndex((b) => b.loai === 'xuoi' && b.id === nid) < buoc;
  const daNguoc = (nid: string) => buocs.findIndex((b) => b.loai === 'nguoc' && b.id === nid) < buoc;
  const hienTai = buoc > 0 ? buocs[buoc - 1] : null;

  const saiPhan = Object.fromEntries(
    dauVao.map((n) => {
      const e = 1e-6;
      const a = tinhXuoi(G, { ...vao, [n.id]: vao[n.id] + e })[ra.id];
      const b = tinhXuoi(G, { ...vao, [n.id]: vao[n.id] - e })[ra.id];
      return [n.id, (a - b) / (2 * e)];
    }),
  );
  const gradVao = buoc >= buocs.length ? Object.fromEntries(dauVao.map((n) => [n.id, Math.round(d[n.id] * 1e9) / 1e9])) : {};

  const giaiThich = () => {
    if (!hienTai) return 'Bấm “Bước sau” để bắt đầu lan truyền xuôi: tính giá trị các nút theo thứ tự từ trái sang phải.';
    const n = G.nut.find((t) => t.id === hienTai.id)!;
    if (hienTai.loai === 'xuoi') {
      const a = n.vao.map((k) => `${k} = ${so(v[k], 3)}`).join(', ');
      return `Xuôi: ${n.id} = ${TEN_PHEP[n.op] === '( )²' ? `${n.vao[0]}²` : TEN_PHEP[n.op].length > 1 ? `${TEN_PHEP[n.op]}(${n.vao[0]})` : n.vao.join(` ${TEN_PHEP[n.op]} `)} với ${a}, nên ${n.id} = ${so(v[n.id], 4)}.`;
    }
    if (n.id === ra.id) return `Ngược: khởi đầu ∂${ra.id}/∂${ra.id} = 1.`;
    const nguoiDung = G.nut.filter((u) => u.vao.includes(n.id));
    const phan = nguoiDung.flatMap((u) => {
      const cb = daoHamCucBo(u.op, u.vao.map((k) => v[k]), v[u.id]);
      return u.vao.map((k, j) => (k === n.id ? `(cục bộ ∂${u.id}/∂${n.id} = ${so(cb[j], 4)}) × (từ trên ${u.id}̄ = ${so(d[u.id], 4)})` : null)).filter(Boolean) as string[];
    });
    const quyTac = [...new Set(nguoiDung.map((u) => KY_HIEU_DAO_HAM[u.op]))].join('; ');
    return `Ngược: ${n.id}̄ = ${phan.join(' + ')} = ${so(d[n.id], 4)}. Quy tắc dùng: ${quyTac}.${phan.length > 1 ? ' Nút có nhiều đường ra nên cộng dồn các đóng góp.' : ''}`;
  };

  const doiDoThi = (k: string) => {
    setId(k);
    setVao(macDinh(DO_THI_MAU[k]));
    setBuoc(0);
  };

  return (
    <Demo
      title={`Đồ thị tính toán: ${G.ten}`}
      controls={
        <>
          <Select label="Đồ thị" value={id} options={Object.entries(DO_THI_MAU).map(([value, g]) => ({ value, label: g.ten }))} onChange={doiDoThi} />
          {dauVao.map((n) => (
            <Slider
              key={n.id}
              label={n.id}
              value={vao[n.id]}
              min={-3}
              max={3}
              step={0.5}
              onChange={(t) => {
                setVao((o) => ({ ...o, [n.id]: t }));
              }}
              format={(t) => so(t)}
            />
          ))}
          <div class="tt-player" role="group" aria-label="Điều khiển từng bước">
            <button type="button" onClick={() => setBuoc((b) => Math.max(0, b - 1))}>
              ◀ Bước trước
            </button>
            <button type="button" onClick={() => setBuoc((b) => Math.min(buocs.length, b + 1))}>
              Bước sau ▶
            </button>
            <button type="button" onClick={() => setBuoc(buocs.length)}>
              Chạy hết
            </button>
            <button type="button" onClick={() => setBuoc(0)}>
              ↺ Về đầu
            </button>
          </div>
        </>
      }
      readout={
        <div>
          <p>
            <Tex tex={G.tex} />
          </p>
          <p data-buoc={String(buoc)}>
            Bước {buoc}/{buocs.length}. {giaiThich()}
          </p>
          <p data-grad-vao={JSON.stringify(gradVao)} data-sai-phan={JSON.stringify(saiPhan)}>
            {buoc >= buocs.length
              ? `Gradient theo đầu vào: ${dauVao.map((n) => `∂${ra.id}/∂${n.id} = ${so(d[n.id], 4)} (sai phân: ${so(saiPhan[n.id], 4)})`).join('; ')}.`
              : 'Gradient theo đầu vào hiện khi chạy xong lượt ngược.'}
          </p>
        </div>
      }
      note="Mỗi nút ghi giá trị (trên) và gradient v̄ = ∂(đầu ra)/∂v (dưới, màu cam) khi đã tính tới. Một lượt ngược cho gradient theo mọi đầu vào cùng lúc; sai phân phải tính lại hàm hai lần cho mỗi đầu vào."
    >
      <svg class="ml-do-thi" viewBox={`0 0 ${W} ${Hh}`} role="img" aria-label={`Đồ thị tính toán của ${G.ten}`}>
        {G.nut.flatMap((n) =>
          n.vao.map((k) => {
            const a = G.nut.find((t) => t.id === k)!;
            const sang = hienTai?.loai === 'nguoc' && hienTai.id === k;
            return <line key={`${k}-${n.id}`} x1={px(a.x)} y1={py(a.y)} x2={px(n.x)} y2={py(n.y)} class={sang ? 'ml-canh ml-canh-sang' : 'ml-canh'} />;
          }),
        )}
        {G.nut.map((n) => {
          const sang = hienTai?.id === n.id;
          return (
            <g key={n.id} class={`ml-nut${sang ? ' ml-nut-sang' : ''}${n.op === 'vao' ? ' ml-nut-vao' : ''}`} transform={`translate(${px(n.x)},${py(n.y)})`}>
              <rect x={-38} y={-24} width={76} height={48} rx={8} />
              <text y={-8} text-anchor="middle" class="ml-nut-ten">
                {n.op === 'vao' ? n.id : `${n.id} ${TEN_PHEP[n.op]}`}
              </text>
              <text y={8} text-anchor="middle" class="ml-nut-gt">
                {daXuoi(n.id) ? so(v[n.id], 3) : '?'}
              </text>
              <text y={21} text-anchor="middle" class="ml-nut-grad">
                {daNguoc(n.id) ? `∂: ${so(d[n.id], 3)}` : ''}
              </text>
            </g>
          );
        })}
      </svg>
    </Demo>
  );
}
