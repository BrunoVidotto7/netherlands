# Sterrennacht Amsterdam Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build an interactive, 100% artistic Amsterdam × Van Gogh moving-in invitation website (*morar, não passear*) for Isabela ("Zamel") from Bruno Vidotto, anchored by a living WebGL *The Starry Night* backdrop, circular painting + real-Amsterdam-photo medallions with golden architectural SVG studies, and a runaway `"Não"` / commemorative moving-in plate epilogue for early February.

**Architecture:** Single-page React 19 + TypeScript + Vite application styled with Tailwind CSS v4, Lenis inertial scrolling, and GSAP ScrollTrigger choreography. A fixed full-viewport dual-layer engine (WebGL 1 Structure Tensor + RK2 curved streamline advection shader paired with an aligned Canvas 2D impasto stroke + flow-line overlay) flows behind seven circular, box-free gallery rooms, with all 12 curated paintings and Amsterdam photographs optimized and bundled locally in `public/images/*.webp`.

**Tech Stack:** React 19, TypeScript 5.7, Vite 6, Tailwind CSS v4, GSAP (`ScrollTrigger`), Lenis, WebGL 1 + HTML5 2D Canvas, Vitest, React Testing Library, `cwebp`.

**Spec:** `docs/superpowers/specs/2026-11-26-amsterdam-van-gogh-design.md`

## Global Constraints

- **Palette ("Noite de Amsterdam — Galeria Fluida"):** `--color-midnight: #081020`, `--color-prussian: #132548`, `--color-almond-tint: #1d4956`, `--color-cream: #f5ecda`, `--color-cream-muted: rgba(245, 236, 218, 0.78)`, `--color-gold: #f0c259`, `--color-amber: #df8b42`, `--color-hairline: rgba(240, 194, 89, 0.28)`, `--color-glass-dark: rgba(8, 16, 32, 0.72)`. Never use static opaque section backgrounds hiding the moving *Starry Night* sky, rectangular cards, sharp boxes, or Dutch flag/windmill/rainbow-confetti clichés.
- **Typography:** `Bodoni Moda` (`font-optical-sizing: none`, `font-variation-settings: 'opsz' 11`, `font-weight: 500`) for display/room titles; `Cormorant Garamond` italic (`400`/`500`) for poetic subtitles/quotes; `DM Sans` (`400`/`500`) for prose, coordinates, and controls; `Mrs Saint Delafield` (`400`, left-to-right cursive, NOT mirrored) for Sala I Van Gogh letter margins; `Bad Script` (`400`) exclusively for Bruno Vidotto's closing note and signature.
- **Living *Starry Night* Cadence (Approved "Suave"):** `cycle = 6.2`, `amp = 0.062`, `particleSpeed = 0.00050`, `256×203` Structure Tensor flow map, DPR capped at `2`, adaptive Canvas 2D stroke count (`600` desktop / `280` `< 768px`), seamless borderless elliptical `.hero-radial-veil` behind Sala I title.
- **Organic Shapes Only:** Paintings and real Amsterdam photographs appear inside circular medallions (`border-radius: 50%`) with golden orbital rings; buttons/toggles/arenas use rounded pills (`border-radius: 999px`, `48px` arena fallback on narrow mobile).
- **Personalization (isolated in `src/content/personal.ts`):** Recipient `Isabela`, nickname `Zamel`, sender `Bruno Vidotto`, start date `Início de Fevereiro` (no fixed year), destination `Amsterdam, Países Baixos`, invite `"Você aceita morar comigo em Amsterdam?"`, stamp `MUDANÇA APROVADA`, title `AMSTERDAM · NOSSA CASA`, status `Nova vida aprovada por unanimidade`.
- **Spoiler Protection:** Sala VII stays mounted in the vertical scroll flow (matching `italy/`), while right-edge desktop nav dot `VII · Epílogo` starts muted and disabled (`epilogueUnlocked === false`) until scroll reaches Sala VI or VII. Top bar remains `AMSTERDAM · VAN GOGH` + `SALA I / VII` + 1px hairline + `Pausar céu` / `Animar céu`.
- **Responsive, Reliability & Quality Gate:** `375px` to `1440px+`, silent by default (no audio autoplay), pure static `dist/` build, `.gitignore` ignores `.superpowers/`, `node_modules/`, `dist/`. Per global rule, the `code-quality-reviewer` custom subagent must review every task during execution.

## Review Focus

1. **Preloader hang on slow/failed image or Structure Tensor prep:** `preloadAssets` must settle via per-asset error tolerance (`loadImage`, `fontsReady`, `extraTask`) and an overall `5000ms` safety timeout cap so the curtain always lifts cleanly. *(Pinned in Task 2)*
2. **WebGL unavailable/lost context, `0×0` viewport `NaN`, and `prefers-reduced-motion` / `Pausar céu`:** `screenToImageUV`/`imageUVToScreen` must guard against `0×0` dimensions without returning `NaN`, `StarryBackdrop` must fall back cleanly to static imagery when `getContext('webgl')` is `null`, stop animation frames when `paused` is `true`, and cancel all rAF loops/listeners on unmount. *(Pinned in Task 4)*
3. **Early spoiler click on right-margin dot `VII · Epílogo`:** Clicking dot `VII` while `epilogueUnlocked` is `false` must be disabled/ignored with neutral label `VII · Epílogo` until scroll enters Sala VI or VII. *(Pinned in Task 3)*
4. **Runaway `"Não"` clipping or overlapping `"Sim"` on narrow mobile (`375px`):** `computeRunawayPosition` must keep the button strictly inside padded arena bounds and non-overlapping with `"Sim"`'s bounding rect with safety margin, using a deterministic farthest valid fallback corner when random sampling saturates. *(Pinned in Task 7)*
5. **Mobile touch firing `pointerdown` + `touchstart` + follow-up `click`:** Interacting with `"Não"` via touch, mouse, or keyboard must dodge cleanly once per interaction, cycle witty Van Gogh/Amsterdam footnotes, and never trigger a rejection state. *(Pinned in Task 7)*

---

## File Structure

```text
.gitignore
index.html
package.json
tsconfig.json
vite.config.ts
vitest.config.ts
public/
  images/
    starry-night.webp
    herengracht-painting.webp
    amsterdam-canals-night.webp
    langlois-bridge.webp
    amsterdam-magere-brug.webp
    bedroom-arles.webp
    amsterdam-jordaan-brick.webp
    amsterdam-het-schip.webp
    cafe-terrace.webp
    amsterdam-keizersgracht-night.webp
    almond-blossom.webp
    amsterdam-winter-canal.webp
src/
  main.tsx
  App.tsx
  index.css
  test-setup.ts
  styles/
    tokens.css
  content/
    personal.ts
    rooms.ts
    vanGoghLetters.ts
    __tests__/content.test.ts
  lib/
    reducedMotion.ts
    preloader.ts
    navigationState.ts
    starryFlowField.ts
    starryShader.ts
    handwriting.ts
    runawayPosition.ts
    __tests__/preloader.test.ts
    __tests__/navigationState.test.ts
    __tests__/reducedMotion.test.ts
    __tests__/starryFlowField.test.ts
    __tests__/handwriting.test.ts
    __tests__/runawayPosition.test.ts
  hooks/
    useSmoothScroll.ts
    __tests__/useSmoothScroll.test.ts
  components/
    Preloader.tsx
    GalleryChrome.tsx
    StarryBackdrop.tsx
    VanGoghMargins.tsx
    CircularMedallion.tsx
    CelebrationCanvas.tsx
    svg/
      CanalGablesOverlay.tsx
      DrawbridgeOverlay.tsx
      BedroomPerspectiveOverlay.tsx
      JourneyOrbitalSvg.tsx
    rooms/
      SalaIStarryNight.tsx
      SalaIICanalFacades.tsx
      SalaIIIBridges.tsx
      SalaIVHome.tsx
      SalaVCafeNights.tsx
      SalaVIAlmondBlossom.tsx
      SalaVIIEpilogue.tsx
    __tests__/Preloader.test.tsx
    __tests__/GalleryChrome.test.tsx
    __tests__/StarryBackdrop.test.tsx
    __tests__/VanGoghMargins.test.tsx
    rooms/__tests__/SalaIStarryNight.test.tsx
    rooms/__tests__/SalasIIToVI.test.tsx
    rooms/__tests__/SalaVIIEpilogue.test.tsx
  __tests__/App.test.tsx
```

---

### Task 1: Project Scaffolding, Design System Tokens, Content Config & Bundled Assets

**Files:**
- Create: `/Users/brunovidotto/Documents/bruno/projects/netherlands/.gitignore`, `package.json`, `tsconfig.json`, `vite.config.ts`, `vitest.config.ts`, `index.html`, `src/test-setup.ts`, `src/main.tsx`
- Create: `src/styles/tokens.css`, `src/index.css`
- Create: `src/content/personal.ts`, `src/content/rooms.ts`, `src/content/vanGoghLetters.ts`
- Create: `public/images/{starry-night,herengracht-painting,amsterdam-canals-night,langlois-bridge,amsterdam-magere-brug,bedroom-arles,amsterdam-jordaan-brick,amsterdam-het-schip,cafe-terrace,amsterdam-keizersgracht-night,almond-blossom,amsterdam-winter-canal}.webp`
- Test: `src/content/__tests__/content.test.ts`

**Interfaces:**
- Produces:
  - `src/content/personal.ts`: `PersonalConfig`, `PERSONAL_CONFIG: PersonalConfig` (`recipientName`, `recipientNickname`, `senderName`, `startDate`, `destination`, `revealEyebrow`, `revealParagraphs`, `inviteQuestion`, `dodgeFootnotes`, `closingQuote`, `approvalStampLabel`, `projectTitle`, `approvalStatus`, `originLabel`, `startPointLabel`).
  - `src/content/rooms.ts`: `RoomId = 1 | 2 | 3 | 4 | 5 | 6 | 7`, `RoomImageKey = 'starryNight' | 'herengrachtPainting' | 'amsterdamCanalsNight' | 'langloisBridge' | 'amsterdamMagereBrug' | 'bedroomArles' | 'amsterdamJordaanBrick' | 'amsterdamHetSchip' | 'cafeTerrace' | 'amsterdamKeizersgrachtNight' | 'almondBlossom' | 'amsterdamWinterCanal'`, `ROOM_IMAGES: Record<RoomImageKey, string>`, `ALL_PRELOAD_IMAGES: readonly string[]`, `RoomMeta` (`id`, `roman`, `slug`, `navLabel`, `title`, `subtitle`, `coordinates`, `prose`), `ROOMS: readonly RoomMeta[]`.
  - `src/content/vanGoghLetters.ts`: `VanGoghLetterExcerpt` (`id`, `citation`, `originalText`, `ptTranslation`, `desktopSlot`, `mobileSlot`), `VAN_GOGH_LETTERS: readonly VanGoghLetterExcerpt[]`.

- [ ] **Step 1: Initialize git, `.gitignore`, project tooling & `index.html`**

In `/Users/brunovidotto/Documents/bruno/projects/netherlands`, run `git init`, create `.gitignore` ignoring `node_modules/`, `dist/`, `.superpowers/`, `.DS_Store`, and scaffold `package.json` (`"name": "sterrennacht-amsterdam"`, dependencies `react`, `react-dom`, `gsap`, `lenis`; devDependencies `@tailwindcss/vite`, `@testing-library/jest-dom`, `@testing-library/react`, `@testing-library/user-event`, `@types/node`, `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`, `jsdom`, `tailwindcss`, `typescript`, `vite`, `vitest`). Configure `tsconfig.json`, `vite.config.ts` (chunking `react` and `motion`), `vitest.config.ts` (`environment: 'jsdom'`, `setupFiles: ['./src/test-setup.ts']`), `src/test-setup.ts`, `src/main.tsx`, and `index.html` (`lang="pt-BR"`, title `Amsterdam · Sob o Céu de Van Gogh`, Google Fonts for `Bad Script`, `Bodoni Moda` 400..700, `Cormorant Garamond` 400..600 + italic, `DM Sans` 400..500, `Mrs Saint Delafield`). Run `npm install`.

- [ ] **Step 2: Create nocturnal design tokens and organic stylesheet**

Create `src/styles/tokens.css` defining all palette tokens from Global Constraints, `.font-display` (`font-optical-sizing: none; font-variation-settings: 'opsz' 11; font-weight: 500;`), `.font-serif-italic`, `.font-sans`, `.font-signature`, `.font-letter`, `.eyebrow-label`, `.hero-radial-veil` (borderless elliptical midnight radial mist), `.medallion-orb` (`border-radius: 50%` + orbital gold hairline), `.medallion-photo-grade` (subtle warm-nocturnal integration filter + inner radial edge feathering), `.btn-pill`, `.btn-pill-gold`, and `.btn-pill-ghost`. Import `@import "tailwindcss";` and `./styles/tokens.css` in `src/index.css` with `#081020` base canvas and `overflow-x: clip`.

- [ ] **Step 3: Bundle and optimize the 12 local WebP paintings and Amsterdam photographs**

Convert the 4 already-downloaded paintings in `.superpowers/brainstorm/66204-1795701107/content/{starry-night,bedroom-arles,cafe-terrace,almond-blossom}.jpg` via `cwebp -q 84` into `public/images/{starry-night,bedroom-arles,cafe-terrace,almond-blossom}.webp`. Download the remaining 8 verified Wikimedia Commons public-domain/CC files (`User-Agent: AmsterdamArtSite/1.0`, `sleep 1` between calls to avoid HTTP 429) at `1600px` max width and convert via `cwebp -q 84` into `public/images/`:
- `herengracht-painting.webp`: `File:Gerrit Adriaensz. Berckheyde - Gezicht op de Herengracht in Amsterdam, vanaf de Vijzelstraat - Google Art Project.jpg`
- `langlois-bridge.webp`: `File:Van Gogh - Die Brücke von Langlois in Arles2.jpeg`
- `amsterdam-canals-night.webp`: `File:Amsterdam Canal Night View Dancing Houses 2026.jpg`
- `amsterdam-magere-brug.webp`: `File:Magere Brug at night.jpg`
- `amsterdam-jordaan-brick.webp`: `File:Amsterdam (NL), Anne-Frank-Huis -- 2015 -- 7185.jpg`
- `amsterdam-het-schip.webp`: `File:Museum Het Schip, raam Amsterdamse school.JPG`
- `amsterdam-keizersgracht-night.webp`: `File:Keizersgracht by Night (15518472832).jpg` (fallback `File:Prinsengracht Canal By Night.jpg`)
- `amsterdam-winter-canal.webp`: `File:Amsterdam free canal photo with brick old bridge, location Reguliersgracht 01-2022, Fons Heijnbroek.jpg`

- [ ] **Step 4: Write failing content & local asset manifest test**

```ts
// src/content/__tests__/content.test.ts
import { existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ALL_PRELOAD_IMAGES, ROOMS } from '../rooms';
import { PERSONAL_CONFIG } from '../personal';
import { VAN_GOGH_LETTERS } from '../vanGoghLetters';

describe('content configuration and bundled local assets', () => {
  it('defines 7 rooms in Roman order with a spoiler-safe VII Epílogo label', () => {
    expect(ROOMS).toHaveLength(7);
    expect(ROOMS.map((r) => r.roman)).toEqual(['I', 'II', 'III', 'IV', 'V', 'VI', 'VII']);
    expect(ROOMS[6].navLabel).toBe('VII · Epílogo');
    expect(ROOMS[6].navLabel.toLowerCase()).not.toContain('zamel');
  });

  it('contains Bruno and Zamel move-in values verbatim', () => {
    expect(PERSONAL_CONFIG.recipientName).toBe('Isabela');
    expect(PERSONAL_CONFIG.recipientNickname).toBe('Zamel');
    expect(PERSONAL_CONFIG.senderName).toBe('Bruno Vidotto');
    expect(PERSONAL_CONFIG.startDate).toBe('Início de Fevereiro');
    expect(PERSONAL_CONFIG.destination).toBe('Amsterdam, Países Baixos');
    expect(PERSONAL_CONFIG.inviteQuestion).toBe('Você aceita morar comigo em Amsterdam?');
    expect(PERSONAL_CONFIG.dodgeFootnotes.length).toBeGreaterThanOrEqual(7);
    expect(PERSONAL_CONFIG.approvalStampLabel).toBe('MUDANÇA APROVADA');
  });

  it('defines 4 authentic Van Gogh letter excerpts with Portuguese translations', () => {
    expect(VAN_GOGH_LETTERS).toHaveLength(4);
    for (const letter of VAN_GOGH_LETTERS) {
      expect(letter.originalText.trim().length).toBeGreaterThan(20);
      expect(letter.ptTranslation.trim().length).toBeGreaterThan(20);
      expect(letter.citation.trim().length).toBeGreaterThan(5);
    }
  });

  it('resolves all 12 preloaded local WebP images in public/images/', () => {
    expect(ALL_PRELOAD_IMAGES).toHaveLength(12);
    for (const url of ALL_PRELOAD_IMAGES) {
      expect(url.startsWith('/images/')).toBe(true);
      expect(url.endsWith('.webp')).toBe(true);
      const diskPath = resolve(process.cwd(), 'public', url.slice(1));
      expect(existsSync(diskPath), `missing ${diskPath}`).toBe(true);
      expect(statSync(diskPath).size).toBeGreaterThan(15_000);
    }
  });
});
```

- [ ] **Step 5: Run test to verify it fails**

Run: `npx vitest run src/content/__tests__/content.test.ts`
Expected: FAIL because `personal.ts`, `rooms.ts`, and `vanGoghLetters.ts` do not exist yet.

- [ ] **Step 6: Create `src/content/personal.ts`, `src/content/rooms.ts`, and `src/content/vanGoghLetters.ts`**

Populate all typed exports matching the Interfaces block and spec: `PERSONAL_CONFIG` with poetic Brazilian Portuguese move-in copy for Zamel + 7 witty Van Gogh/Amsterdam architecture `dodgeFootnotes`; `ROOMS` covering Salas I–VII (`starry-night`, `fachadas`, `pontes`, `casa`, `noites`, `fevereiro`, `epilogo`); `VAN_GOGH_LETTERS` with 4 real short excerpts from Vincent's letters to Theo (stars/dreaming, yellow house/shelter, night colors, almond blossom/new life) plus faithful Portuguese translations.

- [ ] **Step 7: Run tests and verify TypeScript & build**

Run: `npx vitest run src/content/__tests__/content.test.ts && npx tsc --noEmit`
Expected: PASS (4 tests) and zero TypeScript errors.

- [ ] **Step 8: Commit**

```bash
git add .gitignore package.json package-lock.json tsconfig.json vite.config.ts vitest.config.ts index.html public/images src/
git commit -m "feat: scaffold netherlands project, nocturnal tokens, content and local WebP assets"
```

---

### Task 2: Nocturnal Preloader Engine & Curtain Component

**Files:**
- Create: `src/lib/preloader.ts`, `src/components/Preloader.tsx`
- Test: `src/lib/__tests__/preloader.test.ts`, `src/components/__tests__/Preloader.test.tsx`

**Interfaces:**
- Produces:
  - `src/lib/preloader.ts`: `PreloadOptions` (`imageUrls`, `fontsReady?`, `extraTask?`, `timeoutMs?`, `loadImage?`, `onProgress?`), `PreloadResult` (`loaded`, `failed`, `timedOut`), `preloadAssets(options: PreloadOptions): Promise<PreloadResult>`.
  - `src/components/Preloader.tsx`: `PreloaderProps` (`imageUrls: readonly string[]`, `flowReadyPromise?: Promise<unknown>`, `onReady: () => void`), `Preloader`.

- [ ] **Step 1: Write failing unit and component tests (Review Focus #1)**

```ts
// src/lib/__tests__/preloader.test.ts
import { afterEach, describe, expect, it, vi } from 'vitest';
import { preloadAssets } from '../preloader';

afterEach(() => {
  vi.useRealTimers();
});

describe('preloadAssets', () => {
  it('settles via 5000ms safety timeout when an image stalls', async () => {
    vi.useFakeTimers();
    const promise = preloadAssets({
      imageUrls: ['/images/starry-night.webp', '/images/stalled.webp'],
      fontsReady: Promise.resolve(),
      extraTask: Promise.resolve(),
      timeoutMs: 5000,
      loadImage: (url) => (url.includes('stalled') ? new Promise(() => {}) : Promise.resolve()),
    });
    await vi.advanceTimersByTimeAsync(5000);
    const result = await promise;
    expect(result.timedOut).toBe(true);
    expect(result.loaded).toBe(1);
  });

  it('tolerates rejected images and rejected extraTask without blocking', async () => {
    const progress: number[] = [];
    const result = await preloadAssets({
      imageUrls: ['/images/ok.webp', '/images/fail.webp'],
      fontsReady: Promise.reject(new Error('fonts')),
      extraTask: Promise.reject(new Error('flow')),
      loadImage: (url) => (url.includes('fail') ? Promise.reject(new Error('404')) : Promise.resolve()),
      onProgress: (pct) => progress.push(pct),
    });
    expect(result).toEqual({ loaded: 1, failed: 1, timedOut: false });
    expect(progress[progress.length - 1]).toBe(100);
  });
});
```

Also write `src/components/__tests__/Preloader.test.tsx` verifying `role="status"`, counter reaching `100`, and `onReady` firing once assets resolve.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/lib/__tests__/preloader.test.ts src/components/__tests__/Preloader.test.tsx`
Expected: FAIL with module-not-found errors.

- [ ] **Step 3: Implement `preloadAssets` in `src/lib/preloader.ts` and `Preloader` in `src/components/Preloader.tsx`**

Implement `preloadAssets` concurrently awaiting `imageUrls`, `fontsReady`, and optional `extraTask` settled safely inside `Promise.race` against `timeoutMs = 5000` (with timer cleanup). Implement `Preloader` on `#081020` featuring an animated golden SVG starry spiral (`0° → 360°` via `strokeDashoffset`), crisp `00 → 100` numeric counter, cycling status text (`PREPARANDO A TELA` / `ALINHANDO AS PINCELADAS`), and fade-out invoking `onReady`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/lib/__tests__/preloader.test.ts src/components/__tests__/Preloader.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/preloader.ts src/components/Preloader.tsx src/lib/__tests__/preloader.test.ts src/components/__tests__/Preloader.test.tsx
git commit -m "feat: add nocturnal preloader engine with 5s timeout safety"
```

---

### Task 3: Spoiler-Safe Navigation State, Reduced Motion, Smooth Scroll & Gallery Chrome

**Files:**
- Create: `src/lib/reducedMotion.ts`, `src/lib/navigationState.ts`, `src/hooks/useSmoothScroll.ts`, `src/components/GalleryChrome.tsx`
- Test: `src/lib/__tests__/reducedMotion.test.ts`, `src/lib/__tests__/navigationState.test.ts`, `src/hooks/__tests__/useSmoothScroll.test.ts`, `src/components/__tests__/GalleryChrome.test.tsx`

**Interfaces:**
- Consumes: `ROOMS`, `RoomId`, `RoomMeta` from `src/content/rooms.ts`.
- Produces:
  - `src/lib/reducedMotion.ts`: `prefersReducedMotion(): boolean`.
  - `src/lib/navigationState.ts`: `shouldUnlockEpilogue(activeRoom: RoomId, alreadyUnlocked: boolean): boolean`, `canJumpToRoom(target: RoomId, epilogueUnlocked: boolean): boolean`.
  - `src/hooks/useSmoothScroll.ts`: `SmoothScrollControls` (`scrollToSection: (slug: string) => void`, `scrollToTop: () => void`), `useSmoothScroll(enabled: boolean): SmoothScrollControls`.
  - `src/components/GalleryChrome.tsx`: `GalleryChromeProps` (`activeRoom: RoomId`, `scrollProgress: number`, `epilogueUnlocked: boolean`, `paused: boolean`, `onTogglePause: () => void`, `onNavigate: (room: RoomId) => void`), `GalleryChrome`.

- [ ] **Step 1: Write failing tests for navigation lock, reduced motion, smooth scroll & chrome (Review Focus #3)**

Write unit tests for `navigationState` (locked until room `6` or `7`, sticky once unlocked, `canJumpToRoom(7, false) === false`, `canJumpToRoom(7, true) === true`), `reducedMotion`, `useSmoothScroll` (Lenis cleanup + reduced-motion native fallback), and `GalleryChrome.test.tsx`:
- Top bar displays `AMSTERDAM · VAN GOGH`, `SALA I / VII`, progressbar value, and motion toggle button (`Pausar céu` when `paused === false`, `Animar céu` when `paused === true`, `aria-pressed={paused}`).
- Clicking right-edge dot `VII · Epílogo` when `epilogueUnlocked === false` keeps the button `disabled` and does NOT call `onNavigate(7)`.
- Clicking `VII · Epílogo` when `epilogueUnlocked === true` calls `onNavigate(7)`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/lib/__tests__/navigationState.test.ts src/lib/__tests__/reducedMotion.test.ts src/hooks/__tests__/useSmoothScroll.test.ts src/components/__tests__/GalleryChrome.test.tsx`
Expected: FAIL with missing modules.

- [ ] **Step 3: Implement `reducedMotion.ts`, `navigationState.ts`, `useSmoothScroll.ts` and `GalleryChrome.tsx`**

Implement clean helpers (epilogue unlocks at `activeRoom >= 6`), Lenis + GSAP ticker hook with clean unmount teardown, and translucent nocturnal `GalleryChrome` (`bg-[var(--color-glass-dark)] backdrop-blur-md`) with `Pausar céu` / `Animar céu` rounded pill (`aria-pressed={paused}`) and 7 right-margin circular dots (`lad-lab` style).

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/lib/__tests__/navigationState.test.ts src/lib/__tests__/reducedMotion.test.ts src/hooks/__tests__/useSmoothScroll.test.ts src/components/__tests__/GalleryChrome.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/reducedMotion.ts src/lib/navigationState.ts src/hooks/useSmoothScroll.ts src/components/GalleryChrome.tsx src/lib/__tests__ src/hooks/__tests__ src/components/__tests__
git commit -m "feat: add spoiler-safe navigation state, smooth scroll and gallery chrome"
```

---

### Task 4: Living *Starry Night* WebGL Structure Tensor Engine & Impasto Layer

**Files:**
- Create: `src/lib/starryFlowField.ts`, `src/lib/starryShader.ts`, `src/components/StarryBackdrop.tsx`
- Test: `src/lib/__tests__/starryFlowField.test.ts`, `src/components/__tests__/StarryBackdrop.test.tsx`

**Interfaces:**
- Consumes: `ROOM_IMAGES.starryNight` from `src/content/rooms.ts`.
- Produces:
  - `src/lib/starryFlowField.ts`: `STARRY_FLOW_WIDTH = 256`, `STARRY_FLOW_HEIGHT = 203`, `STARRY_SUAVE_PRESET` (`{ cycle: 6.2, amp: 0.062, particleSpeed: 0.0005 }`), `STARRY_VORTICES`, `FlowFieldResult` (`rgba: Uint8Array`, `flowX: Float32Array`, `flowY: Float32Array`, `weight: Float32Array`, `pixels: Uint8ClampedArray`, `texAspect: number`), `computeGuideVector(u: number, v: number, texAspect: number): [number, number]`, `computeStructureTensorField(pixels: Uint8ClampedArray, width: number, height: number, texAspect: number): FlowFieldResult`, `screenToImageUV(sx: number, sy: number, screenW: number, screenH: number, texAspect: number, zoom: number): [number, number]`, `imageUVToScreen(u: number, v: number, screenW: number, screenH: number, texAspect: number, zoom: number): [number, number]`.
  - `src/lib/starryShader.ts`: `STARRY_VERT_SRC`, `STARRY_FRAG_SRC`, `StarryGLResources`, `initStarryWebGL(gl: WebGLRenderingContext, img: HTMLImageElement, flowData: FlowFieldResult, texW: number, texH: number): StarryGLResources | null`.
  - `src/components/StarryBackdrop.tsx`: `StarryBackdropProps` (`scrollDim: number`, `almondTint: number`, `paused: boolean`, `showFlowLines: boolean`, `onFlowReady?: () => void`), `StarryBackdrop`.

- [ ] **Step 1: Write failing tests for Structure Tensor math, UV projection & `StarryBackdrop` resilience (Review Focus #2)**

```ts
// src/lib/__tests__/starryFlowField.test.ts
import { describe, expect, it } from 'vitest';
import {
  STARRY_SUAVE_PRESET,
  computeGuideVector,
  computeStructureTensorField,
  imageUVToScreen,
  screenToImageUV,
} from '../starryFlowField';

describe('starryFlowField', () => {
  it('exports the approved Suave motion preset', () => {
    expect(STARRY_SUAVE_PRESET).toEqual({ cycle: 6.2, amp: 0.062, particleSpeed: 0.0005 });
  });

  it('produces unit-length vectors aligned with guide direction and masks village below y=0.73', () => {
    const w = 64;
    const h = 50;
    const pixels = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        const idx = (y * w + x) * 4;
        const val = Math.round(128 + 80 * Math.sin(x * 0.4 + y * 0.2));
        pixels[idx] = val;
        pixels[idx + 1] = val;
        pixels[idx + 2] = 200;
        pixels[idx + 3] = 255;
      }
    }
    const result = computeStructureTensorField(pixels, w, h, 1.26);
    const skyIdx = Math.floor(h * 0.35) * w + Math.floor(w * 0.47);
    expect(Math.hypot(result.flowX[skyIdx], result.flowY[skyIdx])).toBeCloseTo(1, 3);
    const [gx, gy] = computeGuideVector(0.47, 0.35, 1.26);
    expect(result.flowX[skyIdx] * gx + result.flowY[skyIdx] * gy).toBeGreaterThanOrEqual(0);
    const villageIdx = Math.floor(h * 0.9) * w + Math.floor(w * 0.5);
    expect(result.weight[villageIdx]).toBe(0);
  });

  it('round-trips screen/image UVs cleanly and avoids NaN on 0x0 viewports', () => {
    const [u, v] = screenToImageUV(360, 240, 1440, 900, 1.26, 1.04);
    const [sx, sy] = imageUVToScreen(u, v, 1440, 900, 1.26, 1.04);
    expect(sx).toBeCloseTo(360, 4);
    expect(sy).toBeCloseTo(240, 4);

    const zeroUV = screenToImageUV(0, 0, 0, 0, 0, 0);
    expect(Number.isFinite(zeroUV[0])).toBe(true);
    expect(Number.isFinite(zeroUV[1])).toBe(true);
  });
});
```

Also write `src/components/__tests__/StarryBackdrop.test.tsx`:
- Mocks `HTMLCanvasElement.prototype.getContext` returning `null` for `'webgl'` and verifies the fallback `<img>` with `/images/starry-night.webp` becomes visible without throwing.
- Verifies `data-paused={String(paused)}`, `data-flow-lines={String(showFlowLines)}`, and that `cancelAnimationFrame` is called on unmount.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/lib/__tests__/starryFlowField.test.ts src/components/__tests__/StarryBackdrop.test.tsx`
Expected: FAIL with missing modules.

- [ ] **Step 3: Port `starryFlowField.ts`, `starryShader.ts`, and `StarryBackdrop.tsx` from `starry-hero-v4.html`**

- In `src/lib/starryFlowField.ts`: implement `computeGuideVector` (9 *Starry Night* vortices + S-curve sky stream), `computeStructureTensorField` (Sobel gradients, 2× separable radius-4 blur, minor eigenvector tangent, sign disambiguation against guide, 78/22 blend, radius-2 smooth + normalize, `skyMask * cypressProtect` packed into `RGBA8`), and guarded `screenToImageUV`/`imageUVToScreen` (`Math.max(1, ...)` preventing `/0` `NaN`).
- In `src/lib/starryShader.ts`: include `uAlmondTint` in `STARRY_FRAG_SRC` so Sala VI blends `--color-almond-tint` (`#1d4956`) smoothly into `uScrollDim` veil without stopping swirls.
- In `src/components/StarryBackdrop.tsx`: fixed dual-layer backdrop (`position: fixed; inset: 0`), DPR capped at `2`, `600` desktop / `280` mobile Canvas 2D impasto strokes, plus subtle golden vortex rings & curved flow lines rendered on `#brush-overlay` when `showFlowLines` is `true` (pausing cleanly when `paused` is `true` and attenuating with `scrollDim`). Invoke `onFlowReady?.()` after texture/flow upload (or fallback), and clean up rAF, resize/pointer listeners, and GL textures/buffers on unmount.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/lib/__tests__/starryFlowField.test.ts src/components/__tests__/StarryBackdrop.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/starryFlowField.ts src/lib/starryShader.ts src/components/StarryBackdrop.tsx src/lib/__tests__/starryFlowField.test.ts src/components/__tests__/StarryBackdrop.test.tsx
git commit -m "feat: add WebGL Structure Tensor Starry Night engine and Canvas 2D impasto backdrop"
```

---

### Task 5: Sala I Opening Hero & Live Handwritten Van Gogh Margin Letters

**Files:**
- Create: `src/lib/handwriting.ts`, `src/components/VanGoghMargins.tsx`, `src/components/rooms/SalaIStarryNight.tsx`
- Test: `src/lib/__tests__/handwriting.test.ts`, `src/components/__tests__/VanGoghMargins.test.tsx`, `src/components/rooms/__tests__/SalaIStarryNight.test.tsx`

**Interfaces:**
- Consumes: `ROOMS[0]` (`src/content/rooms.ts`), `VAN_GOGH_LETTERS` (`src/content/vanGoghLetters.ts`), `prefersReducedMotion` (`src/lib/reducedMotion.ts`).
- Produces:
  - `src/lib/handwriting.ts`: `Rng`, `LineStyle`, `CharJitter`, `createRng`, `breakLines`, `lineStyles`, `charJitter`, `linePauseMs`, `writingDurations`.
  - `src/components/VanGoghMargins.tsx`: `VanGoghMarginsProps` (`paused?: boolean`), `VanGoghMargins`.
  - `src/components/rooms/SalaIStarryNight.tsx`: `SalaIStarryNightProps` (`showFlowLines: boolean`, `onToggleFlowLines: () => void`, `onEnterExhibition: () => void`), `SalaIStarryNight`.

- [ ] **Step 1: Write failing tests for handwriting helpers, margin letters & Sala I hero**

- `src/lib/__tests__/handwriting.test.ts`: deterministic `createRng` output, `breakLines` respects `maxLines` and word boundaries, `writingDurations` stays within `14000ms`.
- `src/components/__tests__/VanGoghMargins.test.tsx`: renders all 4 `VAN_GOGH_LETTERS` excerpts (no extra margin drawings, left-to-right `.font-letter` without `scaleX(-1)`), completes immediately under `prefers-reduced-motion`, waits while an ancestor has `[inert]`, and crossfades to `ptTranslation` on hover/click.
- `src/components/rooms/__tests__/SalaIStarryNight.test.tsx`: renders `#abertura` with `SOB O CÉU EM ESPIRAL`, `.hero-radial-veil` wrapper (no rectangular card background), `Entrar na Exposição` button triggering `onEnterExhibition`, and `Ver Linhas de Fluxo` pill toggling `aria-pressed={showFlowLines}` and invoking `onToggleFlowLines`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/lib/__tests__/handwriting.test.ts src/components/__tests__/VanGoghMargins.test.tsx src/components/rooms/__tests__/SalaIStarryNight.test.tsx`
Expected: FAIL with missing modules.

- [ ] **Step 3: Implement `handwriting.ts`, `VanGoghMargins.tsx`, and `SalaIStarryNight.tsx`**

Port pure seeded handwriting utilities from `italy/src/lib/handwriting.ts` (adjusting `maxTotalMs` default to `14000` for ~14s fill-and-stop). Build `VanGoghMargins` rendering **only** the 4 authentic letter excerpts (`Mrs Saint Delafield`) left-to-right in the 4 outer corners on desktop (`lg+`) and top/bottom bands on mobile, observing ancestor `[inert]` removal via `MutationObserver` before starting rAF clip-path reveal, pausing if `paused` is `true`, and toggling Portuguese translation on hover/tap. Build `SalaIStarryNight` floating cleanly over the living backdrop with `.hero-radial-veil` behind the display title.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/lib/__tests__/handwriting.test.ts src/components/__tests__/VanGoghMargins.test.tsx src/components/rooms/__tests__/SalaIStarryNight.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/handwriting.ts src/components/VanGoghMargins.tsx src/components/rooms/SalaIStarryNight.tsx src/lib/__tests__/handwriting.test.ts src/components/__tests__/VanGoghMargins.test.tsx src/components/rooms/__tests__/SalaIStarryNight.test.tsx
git commit -m "feat: add Sala I opening hero and handwritten Van Gogh margin letters"
```

---

### Task 6: Circular Medallions, Architectural SVG Studies, Ambient Petals & Salas II–VI

**Files:**
- Create: `src/components/CircularMedallion.tsx`, `src/components/CelebrationCanvas.tsx`
- Create: `src/components/svg/{CanalGablesOverlay,DrawbridgeOverlay,BedroomPerspectiveOverlay}.tsx`
- Create: `src/components/rooms/{SalaIICanalFacades,SalaIIIBridges,SalaIVHome,SalaVCafeNights,SalaVIAlmondBlossom}.tsx`
- Test: `src/components/rooms/__tests__/SalasIIToVI.test.tsx`

**Interfaces:**
- Consumes: `ROOMS`, `ROOM_IMAGES` (`src/content/rooms.ts`), `prefersReducedMotion` (`src/lib/reducedMotion.ts`).
- Produces:
  - `src/components/CircularMedallion.tsx`: `CircularMedallionProps` (`src: string`, `alt: string`, `size?: 'sm' | 'md' | 'lg'`, `tone?: 'painting' | 'photo'`, `motion?: 'drift' | 'lantern' | 'breeze' | 'none'`, `dimImage?: boolean`, `overlay?: ReactNode`, `label?: string`), `CircularMedallion`.
  - `src/components/CelebrationCanvas.tsx`: `CelebrationCanvasProps` (`mode: 'ambient-petals' | 'celebration'`, `paused?: boolean`), `CelebrationCanvas`.
  - `src/components/svg/CanalGablesOverlay.tsx`: `GableType = 'trap' | 'klok' | 'hals' | 'tuit'`, `CanalGablesOverlay({ activeGable, showOpVlucht })`.
  - `src/components/svg/DrawbridgeOverlay.tsx`: `DrawbridgeOverlay({ lifted })`.
  - `src/components/svg/BedroomPerspectiveOverlay.tsx`: `BedroomPerspectiveOverlay({ showPerspective })`.
  - `src/components/rooms/SalaVIAlmondBlossom.tsx`: `SalaVIAlmondBlossomProps` (`paused?: boolean`, `onJumpToEpilogue: () => void`), `SalaVIAlmondBlossom`.

- [ ] **Step 1: Write failing interactive tests for Salas II–VI**

Write `src/components/rooms/__tests__/SalasIIToVI.test.tsx` asserting:
- **Sala II (`#fachadas`):** displays real Amsterdam canal photo medallion + Berckheyde painting medallion; clicking each of the 4 gable pills (`Trapgevel · Degrau`, `Klokgevel · Sino`, `Halsgevel · Pescoço`, `Tuitgevel · Bico`) and `Inclinação op vlucht` updates `aria-pressed`, SVG `data-gable` / `data-op-vlucht`, and architectural note text.
- **Sala III (`#pontes`):** displays *A Ponte Langlois* + real *Magere Brug* photo medallion; clicking `Acionar o Contrapeso` toggles `data-lifted="true"` on `DrawbridgeOverlay` and reveals the structural lever explanation.
- **Sala IV (`#casa`):** displays *O Quarto em Arles* + Jordaan + *Het Schip* medallions; clicking `Ver a Perspectiva de Vincent` toggles vanishing lines SVG (`data-perspective="true"`).
- **Sala V (`#noites`):** displays *Terraço do Café* + Keizersgracht night photo medallions; clicking `Acender a Luz do Café` toggles warm lantern aura (`data-lit="true"`) and allows cycling through all 3 everyday Amsterdam life vignettes.
- **Sala VI (`#fevereiro`):** displays *Amendoeira em Flor* + winter canal photo medallions + `CelebrationCanvas` (`mode="ambient-petals"`); clicking `Abrir a Carta de Fevereiro` reveals the cursive bridge note and button invoking `onJumpToEpilogue`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/components/rooms/__tests__/SalasIIToVI.test.tsx`
Expected: FAIL with missing modules.

- [ ] **Step 3: Implement `CircularMedallion`, `CelebrationCanvas`, SVG overlays, and `SalaII`–`SalaVI`**

Ensure all imagery is strictly circular (`border-radius: 50%` via `CircularMedallion`, zero square cards), section backgrounds remain `bg-transparent` so the live *Starry Night* backdrop moves visibly behind every room, SVG overlays carry `.js-draw-path` classes for GSAP reveal + crisp golden `#f0c259` strokes, and `CelebrationCanvas` supports both gentle drifting almond petals (`'ambient-petals'`) and celebratory petals + rising golden starlight sparks (`'celebration'`), cleaning up rAF on unmount and respecting `paused` / `prefersReducedMotion`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/components/rooms/__tests__/SalasIIToVI.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/CircularMedallion.tsx src/components/CelebrationCanvas.tsx src/components/svg/CanalGablesOverlay.tsx src/components/svg/DrawbridgeOverlay.tsx src/components/svg/BedroomPerspectiveOverlay.tsx src/components/rooms/SalaII*.tsx src/components/rooms/SalaIII*.tsx src/components/rooms/SalaIV*.tsx src/components/rooms/SalaV*.tsx src/components/rooms/SalaVI*.tsx src/components/rooms/__tests__/SalasIIToVI.test.tsx
git commit -m "feat: add circular medallions, architectural SVG overlays and Salas II to VI"
```

---

### Task 7: Sala VII Epilogue — Runaway `"Não"` Arena, Celebration & Commemorative Plate

**Files:**
- Create: `src/lib/runawayPosition.ts`, `src/components/svg/JourneyOrbitalSvg.tsx`, `src/components/rooms/SalaVIIEpilogue.tsx`
- Test: `src/lib/__tests__/runawayPosition.test.ts`, `src/components/rooms/__tests__/SalaVIIEpilogue.test.tsx`

**Interfaces:**
- Consumes: `ROOMS[6]` (`src/content/rooms.ts`), `PERSONAL_CONFIG` (`src/content/personal.ts`), `CelebrationCanvas` (`src/components/CelebrationCanvas.tsx`), `prefersReducedMotion` (`src/lib/reducedMotion.ts`).
- Produces:
  - `src/lib/runawayPosition.ts`: `Rect`, `RunawayInput`, `computeRunawayPosition(input: RunawayInput): { x: number; y: number }`.
  - `src/components/svg/JourneyOrbitalSvg.tsx`: `JourneyOrbitalSvg`.
  - `src/components/rooms/SalaVIIEpilogue.tsx`: `SalaVIIEpilogueProps` (`onReplay: () => void`, `paused?: boolean`), `SalaVIIEpilogue`.

- [ ] **Step 1: Write failing tests for bounded runaway math & epilogue interactions (Review Focus #4 & #5)**

- `src/lib/__tests__/runawayPosition.test.ts`: port collision/bounds suite including narrow `375px` mobile arena (`arenaWidth: 320, arenaHeight: 220`) over 200 iterations verifying zero out-of-bounds positions, zero overlap with `"Sim"` rect (`avoidMargin: 12`), minimum `48px` jump when space permits, and deterministic fallback corner when `rng` returns center-colliding samples.
- `src/components/rooms/__tests__/SalaVIIEpilogue.test.tsx`:
  - Renders `Zamel,`, `PERSONAL_CONFIG.revealParagraphs`, `JourneyOrbitalSvg`, rounded arena (`data-testid="invite-arena"`), `"Sim"`, and `"Não"`.
  - Tests mouse proximity/mouseenter, duplicate `pointerdown`+`touchstart`+`click` (only 1 dodge increment per tap!), and keyboard click on `"Não"` — never entering a rejected state, always updating `dodge-footnote` through `PERSONAL_CONFIG.dodgeFootnotes`.
  - Clicking `"Sim"` transitions `data-state="approved"`, mounts `CelebrationCanvas`, displays `MUDANÇA APROVADA`, `AMSTERDAM · NOSSA CASA`, `Início de Fevereiro`, `Bruno Vidotto & Isabela (Zamel)`, `PERSONAL_CONFIG.closingQuote`, and `Rever a Exposição` invoking `onReplay`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/lib/__tests__/runawayPosition.test.ts src/components/rooms/__tests__/SalaVIIEpilogue.test.tsx`
Expected: FAIL with missing modules.

- [ ] **Step 3: Implement `runawayPosition.ts`, `JourneyOrbitalSvg.tsx`, and `SalaVIIEpilogue.tsx`**

Implement `computeRunawayPosition` cleanly (bounded padded coordinates + farthest valid corner fallback). Build `JourneyOrbitalSvg` (`BRASIL` ── `INÍCIO DE FEVEREIRO` ── `AMSTERDAM · NOSSA CASA` along a golden orbital arc). Build `SalaVIIEpilogue` with rounded organic arena (`rounded-[48px] sm:rounded-full`), rounded luminous `"Sim"` / runaway `"Não"` pills, and rounded celebratory certificate plate (`rounded-[36px]` double golden hairline ring on translucent `#081020/85`) over `CelebrationCanvas` (`mode="celebration"`).

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/lib/__tests__/runawayPosition.test.ts src/components/rooms/__tests__/SalaVIIEpilogue.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/runawayPosition.ts src/components/svg/JourneyOrbitalSvg.tsx src/components/rooms/SalaVIIEpilogue.tsx src/lib/__tests__/runawayPosition.test.ts src/components/rooms/__tests__/SalaVIIEpilogue.test.tsx
git commit -m "feat: add Sala VII epilogue with rounded runaway arena and commemorative plate"
```

---

### Task 8: Root `App.tsx` Orchestration, GSAP Scroll Choreography & Final Build Verification

**Files:**
- Create: `src/App.tsx`
- Test: `src/__tests__/App.test.tsx`

**Interfaces:**
- Consumes: `Preloader`, `GalleryChrome`, `StarryBackdrop`, `SalaI`–`SalaVII`, `useSmoothScroll`, `shouldUnlockEpilogue`, `canJumpToRoom`, `prefersReducedMotion`, `ROOMS`, `ALL_PRELOAD_IMAGES`.
- Produces: `src/App.tsx`: `App` (named + default export).

- [ ] **Step 1: Write failing integration test `src/__tests__/App.test.tsx`**

Verify:
- Renders `Preloader` while keeping main experience `inert` until preloading settles.
- Once ready, mounts `StarryBackdrop` (`data-testid="starry-backdrop"`), `GalleryChrome`, and all 7 rooms (`#abertura` through `#epilogo`).
- Clicking `Pausar céu` in `GalleryChrome` switches `StarryBackdrop` to `data-paused="true"`.
- Clicking `Ver Linhas de Fluxo` in Sala I switches `StarryBackdrop` to `data-flow-lines="true"`.
- Right-edge dot `VII · Epílogo` starts disabled (`disabled`) before reaching Sala VI.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/__tests__/App.test.tsx`
Expected: FAIL because `src/App.tsx` does not exist yet.

- [ ] **Step 3: Implement `src/App.tsx`**

Wire `Preloader` (`flowReadyPromise` backed by a ref-deferred promise resolved via `StarryBackdrop`'s `onFlowReady` — mount `StarryBackdrop` at the root alongside `Preloader`, outside the `inert` content wrapper, so the Structure Tensor computation runs during preloading without deadlock), `StarryBackdrop` (`scrollDim` scrubbed via GSAP from `0.0` at Sala I to `0.54` through Salas II–V and `0.62` at Sala VII, `almondTint` smoothly scrubbed `0 → 0.85 → 0` across Sala VI), `GalleryChrome` (`paused` initialized from `prefersReducedMotion()` and toggled by user; `epilogueUnlocked` driven by `shouldUnlockEpilogue`), `useSmoothScroll`, GSAP `ScrollTrigger` heading/SVG-path reveals (inside `gsap.context` cleaned up on unmount), and all 7 rooms (`SalaIStarryNight` through `SalaVIIEpilogue`, passing `paused` into `SalaVIAlmondBlossom` and `SalaVIIEpilogue`).

- [ ] **Step 4: Run full test suite, TypeScript typecheck & production build**

Run: `npm test && npm run build && ls -lh dist/assets`
Expected: All Vitest suites PASS, `tsc --noEmit` exits `0`, and `vite build` emits clean static `dist/` bundles.

- [ ] **Step 5: Commit**

```bash
git add src/App.tsx src/__tests__/App.test.tsx
git commit -m "feat: wire App orchestration, scroll choreography and complete exhibition"
```
