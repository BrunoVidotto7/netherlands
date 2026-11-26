import { type JSX, memo, useCallback, useRef, useState } from 'react';
import { GalleryChrome } from './components/GalleryChrome';
import { Preloader } from './components/Preloader';
import { StarryBackdrop } from './components/StarryBackdrop';
import { SalaIICanalFacades } from './components/rooms/SalaIICanalFacades';
import { SalaIIIBridges } from './components/rooms/SalaIIIBridges';
import { SalaIStarryNight } from './components/rooms/SalaIStarryNight';
import { SalaIVHome } from './components/rooms/SalaIVHome';
import { SalaComidas } from './components/rooms/SalaComidas';
import { SalaCafeNights } from './components/rooms/SalaCafeNights';
import { SalaMadrugada } from './components/rooms/SalaMadrugada';
import { SalaAlmondBlossom } from './components/rooms/SalaAlmondBlossom';
import { SalaEpilogue } from './components/rooms/SalaEpilogue';
import { ALL_PRELOAD_IMAGES, EPILOGUE_ROOM, ROOMS, getRoom, type RoomId } from './content/rooms';
import { useDeferred } from './hooks/useDeferred';
import { useExhibitionChoreography } from './hooks/useExhibitionChoreography';
import { useScrollLock } from './hooks/useScrollLock';
import { useSmoothScroll } from './hooks/useSmoothScroll';
import { canJumpToRoom } from './lib/navigationState';
import { prefersReducedMotion } from './lib/reducedMotion';

const GALLERY_SLUG = getRoom('fachadas').slug;
const EPILOGUE_SLUG = EPILOGUE_ROOM.slug;

interface ExhibitionRoomsProps {
  paused: boolean;
  showFlowLines: boolean;
  onToggleFlowLines: () => void;
  onEnterExhibition: () => void;
  onJumpToEpilogue: () => void;
  onReplay: () => void;
}

/** Per-frame scroll/backdrop updates never re-render the rooms. */
const ExhibitionRooms = memo(function ExhibitionRooms({
  paused,
  showFlowLines,
  onToggleFlowLines,
  onEnterExhibition,
  onJumpToEpilogue,
  onReplay,
}: ExhibitionRoomsProps): JSX.Element {
  return (
    <>
      <SalaIStarryNight
        showFlowLines={showFlowLines}
        onToggleFlowLines={onToggleFlowLines}
        onEnterExhibition={onEnterExhibition}
        paused={paused}
      />
      <SalaIICanalFacades />
      <SalaIIIBridges />
      <SalaIVHome />
      <SalaComidas />
      <SalaCafeNights />
      <SalaMadrugada paused={paused} />
      <SalaAlmondBlossom paused={paused} onJumpToEpilogue={onJumpToEpilogue} />
      <SalaEpilogue paused={paused} onReplay={onReplay} />
    </>
  );
});

function slugOf(room: RoomId): string | undefined {
  return ROOMS.find((meta) => meta.id === room)?.slug;
}

/**
 * Root Sterrennacht Amsterdam exhibition: the living Starry Night backdrop and the
 * nocturnal preloader share the root (so Structure Tensor prep runs while the curtain
 * is up), and the gallery chrome plus all rooms stay `inert` until it lifts.
 */
export function App(): JSX.Element {
  const [isReady, setIsReady] = useState(false);
  const [paused, setPaused] = useState(prefersReducedMotion);
  const [showFlowLines, setShowFlowLines] = useState(false);
  const flowReady = useDeferred();

  const rootRef = useRef<HTMLDivElement | null>(null);
  const mainRef = useRef<HTMLElement | null>(null);

  const { activeRoom, epilogueUnlocked, scrollProgress, backdrop } = useExhibitionChoreography(
    isReady,
    rootRef,
    mainRef,
  );
  const { scrollToSection, scrollToTop } = useSmoothScroll(isReady);
  useScrollLock(!isReady);

  const handleReady = useCallback(() => setIsReady(true), []);
  const togglePause = useCallback(() => setPaused((prev) => !prev), []);
  const toggleFlowLines = useCallback(() => setShowFlowLines((prev) => !prev), []);
  const enterExhibition = useCallback(() => scrollToSection(GALLERY_SLUG), [scrollToSection]);
  const jumpToEpilogue = useCallback(() => scrollToSection(EPILOGUE_SLUG), [scrollToSection]);

  const navigateToRoom = useCallback(
    (room: RoomId) => {
      const slug = slugOf(room);
      if (slug && canJumpToRoom(room, epilogueUnlocked)) {
        scrollToSection(slug);
      }
    },
    [epilogueUnlocked, scrollToSection],
  );

  return (
    <div ref={rootRef} className="relative min-h-screen text-[var(--color-cream)]">
      <StarryBackdrop
        scrollDim={backdrop.scrollDim}
        almondTint={backdrop.almondTint}
        nightCafeTint={backdrop.nightCafeTint}
        paused={paused}
        showFlowLines={showFlowLines}
        onFlowReady={flowReady.resolve}
      />

      {isReady ? null : (
        <Preloader
          imageUrls={ALL_PRELOAD_IMAGES}
          flowReadyPromise={flowReady.promise}
          onReady={handleReady}
        />
      )}

      <div
        data-exhibition-content=""
        inert={!isReady}
        aria-hidden={isReady ? undefined : true}
        className="relative z-10"
      >
        <GalleryChrome
          activeRoom={activeRoom}
          scrollProgress={scrollProgress}
          epilogueUnlocked={epilogueUnlocked}
          paused={paused}
          onTogglePause={togglePause}
          onNavigate={navigateToRoom}
        />

        <main ref={mainRef}>
          <ExhibitionRooms
            paused={paused}
            showFlowLines={showFlowLines}
            onToggleFlowLines={toggleFlowLines}
            onEnterExhibition={enterExhibition}
            onJumpToEpilogue={jumpToEpilogue}
            onReplay={scrollToTop}
          />
        </main>
      </div>
    </div>
  );
}

export default App;
