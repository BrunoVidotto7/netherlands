import { EPILOGUE_ROOM, ROOMS, getRoom, type RoomId, type RoomMeta } from '../content/rooms';
import { canJumpToRoom } from '../lib/navigationState';

export interface GalleryChromeProps {
  activeRoom: RoomId;
  /** Normalized scroll progress clamped to [0, 1]. */
  scrollProgress: number;
  epilogueUnlocked: boolean;
  paused: boolean;
  onTogglePause: () => void;
  onNavigate: (room: RoomId) => void;
}

function getRoomMeta(activeRoom: RoomId): RoomMeta {
  return ROOMS.find((room) => room.id === activeRoom) ?? getRoom('abertura');
}

function normalizeProgressPercent(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  const clamped = Math.max(0, Math.min(1, value));
  return Math.round(clamped * 100);
}

function getDotColorClass(isActive: boolean, unlocked: boolean): string {
  if (isActive) {
    return 'bg-[var(--color-gold)] scale-125 shadow-[0_0_12px_rgba(240,194,89,0.75)]';
  }
  if (unlocked) {
    return 'bg-[var(--color-cream-muted)] opacity-55 group-hover:opacity-100 group-hover:bg-[var(--color-gold)]';
  }
  return 'bg-[var(--color-cream-muted)] opacity-20';
}

function getDotLabelClass(isActive: boolean, unlocked: boolean): string {
  if (isActive) {
    return 'text-[var(--color-gold)] opacity-90';
  }
  if (unlocked) {
    return 'text-[var(--color-cream-muted)] opacity-0 group-hover:opacity-90 group-focus-visible:opacity-90';
  }
  return 'text-[var(--color-cream-muted)] opacity-0';
}

interface ChapterDotProps {
  room: RoomMeta;
  isActive: boolean;
  unlocked: boolean;
  onNavigate: (room: RoomId) => void;
}

function ChapterDot({ room, isActive, unlocked, onNavigate }: ChapterDotProps) {
  return (
    <button
      type="button"
      disabled={!unlocked}
      aria-label={room.navLabel}
      aria-current={isActive ? 'step' : undefined}
      onClick={() => {
        if (unlocked) {
          onNavigate(room.id);
        }
      }}
      className={`group flex items-center gap-3 py-1 focus-visible:outline-none ${
        unlocked ? 'cursor-pointer' : 'cursor-not-allowed'
      }`}
    >
      <span
        aria-hidden="true"
        className={`eyebrow-label text-[10px] tracking-[0.16em] transition-opacity duration-200 ${getDotLabelClass(
          isActive,
          unlocked,
        )}`}
      >
        {room.navLabel}
      </span>
      <span
        aria-hidden="true"
        style={{ borderRadius: '50%' }}
        className={`block h-2.5 w-2.5 rounded-full transition-all duration-200 group-focus-visible:ring-2 group-focus-visible:ring-[var(--color-gold)] group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-[var(--color-midnight)] ${getDotColorClass(
          isActive,
          unlocked,
        )}`}
      />
    </button>
  );
}

/**
 * Translucent nocturnal gallery header bar with 1px progress hairline, sky motion
 * toggle pill, and spoiler-protected right-edge chapter dots.
 */
export function GalleryChrome({
  activeRoom,
  scrollProgress,
  epilogueUnlocked,
  paused,
  onTogglePause,
  onNavigate,
}: GalleryChromeProps) {
  const currentRoom = getRoomMeta(activeRoom);
  const progressPercent = normalizeProgressPercent(scrollProgress);

  return (
    <>
      <header className="fixed top-0 right-0 left-0 z-40 border-b border-[var(--color-hairline)] bg-[var(--color-glass-dark)] backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <span className="eyebrow-label tracking-[0.2em] text-[var(--color-cream)]">
            AMSTERDAM · VAN GOGH
          </span>

          <div className="flex items-center gap-3 sm:gap-5">
            <span className="eyebrow-label text-[var(--color-cream-muted)]">
              {`SALA ${currentRoom.roman} / ${EPILOGUE_ROOM.roman}`}
            </span>

            <button
              type="button"
              aria-pressed={paused}
              onClick={onTogglePause}
              style={{ borderRadius: '999px' }}
              className="btn-pill btn-pill-ghost rounded-full px-3.5 py-1.5 text-[0.6875rem]"
            >
              {paused ? 'Animar céu' : 'Pausar céu'}
            </button>
          </div>
        </div>

        <div className="absolute right-0 bottom-0 left-0 h-px bg-[var(--color-hairline)]">
          <div
            role="progressbar"
            aria-label="Progresso da travessia"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progressPercent}
            className="h-full bg-[var(--color-gold)] transition-[width] duration-150 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </header>

      <nav
        aria-label="Salas da exposição"
        className="fixed top-1/2 right-5 z-40 hidden -translate-y-1/2 flex-col items-end gap-2 md:flex"
      >
        {ROOMS.map((room) => (
          <ChapterDot
            key={room.id}
            room={room}
            isActive={room.id === activeRoom}
            unlocked={canJumpToRoom(room.id, epilogueUnlocked)}
            onNavigate={onNavigate}
          />
        ))}
      </nav>
    </>
  );
}
