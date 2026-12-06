import { useState } from 'preact/hooks';
import { Demo } from '../core';
import { lessonHref } from '../../../lib/url';
import { CAY, diTheo, type CauHoi } from './lib/chon-kiem-dinh';
import './thong-ke.css';

/**
 * Sơ đồ chọn phép kiểm định: trả lời từng câu hỏi (mục đích, số nhóm, độc lập/cặp, tính chuẩn),
 * cuối cùng ra phép kiểm định, menu SPSS, bảng cần đọc, giả thuyết và bài học để ôn.
 */
export default function SoDoChonKiemDinh() {
  const [duong, setDuong] = useState<string[]>([]);
  const nut = diTheo(duong);
  // nhãn các lựa chọn đã chọn
  const daChon: { cau: string; nhan: string }[] = [];
  let n: CauHoi = CAY;
  for (const id of duong) {
    const lc = n.lua_chon.find((l) => l.id === id)!;
    daChon.push({ cau: n.cau_hoi, nhan: lc.nhan });
    if (lc.tiep.loai === 'cau-hoi') n = lc.tiep;
  }
  return (
    <Demo
      title="Sơ đồ chọn phép kiểm định"
      controls={
        duong.length > 0 && (
          <div class="tk-chon-nut">
            <button type="button" onClick={() => setDuong(duong.slice(0, -1))}>
              Quay lại một bước
            </button>
            <button type="button" onClick={() => setDuong([])}>
              Làm lại từ đầu
            </button>
          </div>
        )
      }
      note="Hai câu hỏi then chốt: biến cần phân tích là định lượng (đo được) hay định tính (đếm số lượng); các nhóm độc lập hay theo cặp. Câu về tính chuẩn quyết định dùng kiểm định tham số hay kiểm định theo hạng."
    >
      <div class="tk-chon">
        {daChon.length > 0 && (
          <ol class="tk-chon-da">
            {daChon.map((d, i) => (
              <li key={i}>
                <span class="tk-nhat">{d.cau}</span> <strong>{d.nhan}</strong>
              </li>
            ))}
          </ol>
        )}
        {nut.loai === 'cau-hoi' ? (
          <div class="tk-chon-hoi">
            <p class="tk-chon-cau">{nut.cau_hoi}</p>
            <div class="tk-chon-lc">
              {nut.lua_chon.map((l) => (
                <button key={l.id} type="button" onClick={() => setDuong([...duong, l.id])}>
                  <strong>{l.nhan}</strong>
                  {l.goi_y && <span class="tk-nhat"> – {l.goi_y}</span>}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div class="tk-chon-kq">
            <p class="tk-chon-ten">{nut.ten}</p>
            <dl>
              <dt>Menu SPSS</dt>
              <dd>{nut.spss}</dd>
              <dt>Bảng cần đọc</dt>
              <dd>{nut.bang.join(' · ')}</dd>
              <dt>Giả thuyết</dt>
              <dd>{nut.gia_thuyet}</dd>
              {nut.luu_y && (
                <>
                  <dt>Lưu ý</dt>
                  <dd>{nut.luu_y}</dd>
                </>
              )}
            </dl>
            <a href={lessonHref(nut.bai)}>Ôn lại bài học →</a>
          </div>
        )}
      </div>
    </Demo>
  );
}
