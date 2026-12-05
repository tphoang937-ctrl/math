import type { PlayerState } from './usePlayer';

/** Nút phát / dừng / về đầu (và bước trước/sau nếu có bước). */
export function PlayerControls({ player, stepped, label = 'Chạy' }: { player: PlayerState; stepped?: boolean; label?: string }) {
  return (
    <div class="tt-player" role="group" aria-label="Điều khiển hoạt ảnh">
      {stepped && (
        <button type="button" onClick={player.prev} aria-label="Bước trước">
          ◀
        </button>
      )}
      {player.playing ? (
        <button type="button" onClick={player.pause}>
          ❚❚ Dừng
        </button>
      ) : (
        <button type="button" onClick={player.play}>
          ▶ {label}
        </button>
      )}
      {stepped && (
        <button type="button" onClick={player.next} aria-label="Bước sau">
          ▶|
        </button>
      )}
      <button type="button" onClick={player.reset}>
        ↺ Về đầu
      </button>
    </div>
  );
}
