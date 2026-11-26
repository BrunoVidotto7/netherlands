import type { JSX, ReactNode } from 'react';
import type { RoomMeta } from '../../content/rooms';

export interface RoomSectionProps {
  room: RoomMeta;
  tag: string;
  backgroundLayer?: ReactNode;
  children: ReactNode;
}

/**
 * Shared borderless, transparent gallery room scaffold (`bg-transparent`) for
 * gallery rooms so the living Starry Night sky flows continuously behind every room.
 */
export function RoomSection({
  room,
  tag,
  backgroundLayer,
  children,
}: RoomSectionProps): JSX.Element {
  const headingId = roomHeadingId(room);

  return (
    <section
      id={room.slug}
      aria-labelledby={headingId}
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-x-clip bg-transparent px-5 py-24 text-[var(--color-cream)] sm:px-8 sm:py-28 lg:px-12"
    >
      {backgroundLayer}

      <div className="relative z-10 mx-auto flex w-full max-w-[1360px] flex-1 flex-col justify-between gap-10">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-hairline)] pb-4">
          <span className="eyebrow-label text-[var(--color-gold)]">
            {`SALA ${room.roman} · ${tag}`}
          </span>
          <span className="eyebrow-label text-[var(--color-cream-muted)]">
            {room.coordinates}
          </span>
        </header>

        <div className="my-auto flex flex-col gap-12 py-4">
          <div className="mx-auto max-w-3xl text-center">
            <h2
              id={headingId}
              className="font-display js-reveal-heading text-[clamp(2rem,5vw,4.1rem)] leading-[1.03] tracking-[-0.01em] uppercase text-[var(--color-cream)]"
            >
              {room.title}
            </h2>
            <p className="font-serif-italic mt-3 text-[clamp(1.1rem,2.1vw,1.55rem)] leading-[1.35] text-[var(--color-gold)]">
              {room.subtitle}
            </p>
            <p className="font-sans mx-auto mt-4 max-w-2xl text-[15px] leading-[1.68] text-[var(--color-cream-muted)] sm:text-base">
              {room.prose}
            </p>
          </div>

          {children}
        </div>

        <div
          aria-hidden="true"
          className="h-px w-full bg-gradient-to-r from-transparent via-[var(--color-hairline)] to-transparent"
        />
      </div>
    </section>
  );
}

export function roomHeadingId(room: RoomMeta): string {
  return `sala-${room.roman.toLowerCase()}-heading`;
}
