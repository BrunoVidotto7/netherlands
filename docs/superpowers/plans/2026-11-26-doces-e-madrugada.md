# Doces, Depois da Meia-Noite & the Golden Omafiets Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Extend the Sterrennacht Amsterdam invitation from seven to nine rooms. Add **Sala V · Doces** (`#doces`): a Van Gogh apple still life plus five famous Amsterdam sweets, each with its own golden line study. Add **Sala VII · Depois da Meia-Noite** (`#madrugada`): *The Night Café*, an architectural Amsterdam-Noord night photo, a silent golden techno "breath" and a light wink about the free city. While the visitor crosses Sala VII, tint the living *Starry Night* sky with the Night Café's red and green. Put a golden *omafiets* on the top progress line for the whole visit, and fit the mobile top bar on one line. First, remove every hard-coded "7" so the room list alone decides numbering, the counter, the dots and the epilogue lock.

**Architecture:** This builds on the existing React 19 + TypeScript + Vite single page. `src/content/rooms.ts` becomes the only source of numbering: rooms are declared in order without `id`/`roman`, and `ROOMS` derives `id`, `roman` and `navLabel` from position. Code looks rooms up by a typed slug (`getRoom('fevereiro')`). The epilogue is always the last room, and the epilogue unlocks at the `fevereiro` slug. Backdrop levels stay a **pure function of scroll** (`computeBackdropLevels`). A new `nightCafe` segment feeds a new `nightCafeTint` level and a new `uNightCafeTint` shader uniform. Almond and Night Café veils blend through one shared normalized-weights function, used by both the GLSL veil and the no-WebGL fallback. All new motion is compositor-only (`opacity`/`transform`). Glow filters stay on static layers only.

**Tech Stack:** React 19, TypeScript 5.7, Vite 6, Tailwind CSS v4, GSAP (`ScrollTrigger`), Lenis, WebGL 1, Vitest, React Testing Library, `cwebp`/`dwebp`, macOS `sips`.

**Spec:** `docs/superpowers/specs/2026-11-26-doces-e-madrugada-design.md` (extends `docs/superpowers/specs/2026-11-26-amsterdam-van-gogh-design.md`; prior plan: `docs/superpowers/plans/2026-11-26-amsterdam-van-gogh.md`)

## Global Constraints

- **Everything in the original plan's Global Constraints still applies:** the palette comes only from tokens, the typography stays the same, shapes stay organic (circular medallions, `999px` pills, no rectangular cards, no opaque section backgrounds), layout works from `375px` to `1440px+`, `prefers-reduced-motion` and `Pausar céu` are respected, the site stays silent, the build stays static, and there are no Dutch clichés (flag, windmill, rainbow confetti, tulips).
- **Room order (approved):** `I Abertura · II Fachadas · III Pontes · IV A Casa · V Doces · VI Noites · VII Depois da Meia-Noite · VIII Fevereiro · IX Epílogo`. Slugs: `abertura, fachadas, pontes, casa, doces, noites, madrugada, fevereiro, epilogo`.
- **No hard-coded room numbers outside `src/content/rooms.ts`.** Code looks rooms up by slug (`getRoom(slug)`). The epilogue is `EPILOGUE_ROOM` (the last room), and the unlock room is `EPILOGUE_UNLOCK_SLUG = 'fevereiro'`. Tests may pin literal numerals only where the point is to lock the approved order (content test, final App test).
- **Images:** local `public/images/*.webp` only, made with `cwebp -q 84`. Every new image is **cropped to a square around its subject**, at most `1600×1600` and at least `1000×1000`. Sources are Wikimedia Commons (any PD/CC license, no credits line). Use a generic `User-Agent` and `sleep 1` between calls. Each image is **rendered to a thumbnail and looked at** before it is committed (vivid, sharp, no watermark/text overlay, and no people in the night photo). If an image fails, follow the fallback order in Task 2.
- **Photosensitivity (WCAG 2.3.1):** nothing may flash 3 or more times per second. The techno pulse is a smooth `opacity`/`transform` breath. Peaks are spaced at least one beat apart (124 BPM, about 2.07 peaks/s), with no hard on/off steps.
- **Explicit-content anti-goals:** the Madrugada room only hints. It has no people, no bodies and no graphic terms, and it names no real clubs or parties. Neighbourhoods and city events (Amsterdam-Noord, old shipyard sheds, ADE in October) are allowed. The approved house rule wording is **"liberdade, consentimento e zero julgamento"**, ending at **"são regra da casa."**. Exception decided by Bruno (2026-11-26): after the text, a click-through collection of five night photos he chose (people included), with a faint static golden ⚤ over the photo; alt texts stay non-graphic. He also replaced the Noord medallion with his Red Light District canal photo (`amsterdamRedLightNight`, label "De Wallen") and removed the "ADE em outubro" line.
- **Glow/performance rule (established in `7c67979`):** `.golden-line-glow` (`filter: drop-shadow`) goes only on **static** layers. Anything that animates continuously or moves with scroll (pulse rings, the bicycle) carries no `filter`, and its animated properties are only `opacity`/`transform`. This mirrors the `medallion-motion-lantern` pattern in `src/styles/tokens.css`.
- **Per-frame rendering:** the bicycle may re-render only when the already-quantized `scrollProgress` (0.005 steps) changes. Rooms stay memoized in `ExhibitionRooms` and must not re-render on scroll.
- **Workspace rules:** work only in `/Users/brunovidotto/Documents/bruno/projects/netherlands/.worktrees/sterrennacht-amsterdam` (branch `feat/sterrennacht-amsterdam`). Never use `git stash`. Leave the Vite dev server on port `5179` running; it may be used read-only for visual checks. Another agent may edit `src/styles/tokens.css` and `public/images/amsterdam-magere-brug.webp`. Never touch the Magere Brug image. **Re-read `tokens.css` right before each edit and only append or insert, never rewrite it.**
- **Quality gate:** per the global rule, the `code-quality-reviewer` subagent reviews **every task** before it is marked done. Fix its findings, or justify them in the task report, before moving on.
- **Commits:** each task ends with exactly one commit. The second `-m` adds the blank line and the trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **Epilogue lock regression after renumbering:** the lock must follow the *slug* `fevereiro` (Sala VIII after renumbering) and the *last* room (`IX · Epílogo`), never fixed numbers. Reaching Sala VII (Madrugada) must **not** unlock the epilogue. Once unlocked, it stays unlocked. *(Pinned in Task 1; re-checked in Tasks 3, 4 and 7)*
2. **Duplicate heading ids after renumbering:** `SalaVIIEpilogue` hard-codes `HEADING_ID = 'sala-vii-heading'`, and `RoomSection` builds `sala-${roman}-heading`. Once Madrugada becomes Sala VII, two elements would share `sala-vii-heading` and `aria-labelledby` would point at the wrong heading. All heading ids must come from one `roomHeadingId(room)` helper and be unique. *(Pinned in Task 1, asserted again in Task 7)*
3. **Backdrop purity / last-writer bug (prior review finding):** `nightCafeTint` must be computed inside the pure `computeBackdropLevels` from recorded segment progress. No tween or second writer may set it, and an instant jump in any trigger order must land on the same levels. The hook's `quantize` + `sameLevels` must include the new field. `StarryBackdrop`'s paused-redraw effect must list `nightCafeTint` in its dependencies, or a paused sky will never show the tint. *(Pinned in Task 5)*
4. **VII/VIII tint crossfade:** the Madrugada and Fevereiro segments overlap by about one viewport, so both tints are non-zero at the boundary. The veil must blend through `computeVeilWeights`: weights are normalized, never negative, and sum to 1, with the same formula in GLSL and in the fallback veil. Mixing one tint after the other would make one colour always win. *(Pinned in Task 5)*
5. **Photosensitivity:** the pulse timing comes from `src/lib/technoPulse.ts`, and a unit test proves the gap between aggregate peaks is at least `334ms` (fewer than 3/s). Keyframes animate only `opacity`/`transform` with easing (no `steps()`, no `filter`). Rings are static when `paused` or under reduced motion. *(Pinned in Task 4)*
6. **Explicit-content anti-goals:** a deny-list test scans everything the Madrugada room renders (text, `alt`, labels, room meta) for graphic terms and real club names. The Noord photo must show no people. *(Pinned in Task 4; image check in Task 2)*
7. **Filter on animated elements:** sweet studies, the techno pulse and the bicycle must keep `golden-line-glow` off anything that animates or moves. Tests assert that the animated nodes have no glow ancestor, and that the CSS keyframes contain no `filter`. *(Pinned in Tasks 3, 4 and 6)*
8. **375px top-bar overflow with the bicycle:** `AMSTERDAM · VAN GOGH`, the longest counter `SALA VIII / IX` and the pause control must fit on **one line** at `375px`, and the bicycle must never cover the counter or the button. The pause button keeps its accessible name (`Pausar céu` / `Animar céu`) when it shows only an icon. *(Pinned in Task 6)*
9. **Image quality:** this is the Magere Brug lesson. Every new image must be checked visually and be square, between `1000` and `1600` px, sharp, vivid and free of watermarks. A WebP header test enforces the dimensions. Substitutions are reported. *(Pinned in Task 2)*
10. **Stale count copy:** `PERSONAL_CONFIG.revealParagraphs` says "durante seis salas". A test ties that word to `ROOMS.length - 1`, so the copy cannot drift when rooms change. *(Pinned in Task 1; updated in Tasks 3 and 4)*
11. **GSAP draw-in on swapped paths:** `setupSvgPathReveals` writes inline `strokeDasharray` on the paths present at registration. When the sweet selector swaps geometry, React must remount each sweet's paths (a `<g key={type}>`), so a reused `<path>` never keeps another sweet's dash length. *(Pinned in Task 3)*

---

## File Structure

```text
public/images/
  still-life-apples.webp            (new, square)
  night-cafe.webp                   (new, square)
  sweet-stroopwafel.webp            (new, square)
  sweet-poffertjes.webp             (new, square)
  sweet-appeltaart.webp             (new, square)
  sweet-oliebollen.webp             (new, square)
  sweet-tompouce.webp               (new, square)
  amsterdam-noord-night.webp        (new, square; omitted only under the Task 2 fallback)
src/
  App.tsx                                         (modify)
  styles/tokens.css                               (modify: append only)
  content/
    rooms.ts                                      (modify: derived numbering, getRoom, EPILOGUE_ROOM, new rooms + images)
    personal.ts                                   (modify: "durante oito salas")
    sweets.ts                                     (new: SweetType, SweetEntry, SWEET_CATALOG)
    __tests__/content.test.ts                     (modify)
  lib/
    navigationState.ts                            (modify: slug-based lock)
    exhibitionChoreography.ts                     (modify: nightCafe segment + level)
    starryShader.ts                               (modify: uNightCafeTint, computeVeilWeights)
    technoPulse.ts                                (new)
    progressRider.ts                              (new)
    __tests__/navigationState.test.ts             (modify)
    __tests__/exhibitionChoreography.test.ts      (modify)
    __tests__/technoPulse.test.ts                 (new)
    __tests__/progressRider.test.ts               (new)
    __tests__/starryShader.test.ts                (new)
  hooks/
    useExhibitionChoreography.ts                  (modify: quantize nightCafeTint)
  test-utils/
    cssBlock.ts                                   (new: shared CSS block reader, extracted from CircularMedallion.test)
  components/
    GalleryChrome.tsx                             (modify: derived counter, rider lane, one-line mobile bar)
    StarryBackdrop.tsx                            (modify: nightCafeTint prop, fallback veil)
    svg/
      SweetStudyOverlay.tsx                       (new)
      TechnoPulseOverlay.tsx                      (new)
      OmafietsRider.tsx                           (new)
    rooms/
      RoomSection.tsx                             (modify: export roomHeadingId)
      SalaIStarryNight.tsx                        (modify: getRoom, roomHeadingId)
      SalaIICanalFacades.tsx | SalaIIIBridges.tsx | SalaIVHome.tsx   (modify: getRoom)
      SalaVCafeNights.tsx      → SalaCafeNights.tsx      (git mv + getRoom)
      SalaVIAlmondBlossom.tsx  → SalaAlmondBlossom.tsx   (git mv + getRoom)
      SalaVIIEpilogue.tsx      → SalaEpilogue.tsx        (git mv + EPILOGUE_ROOM + roomHeadingId)
      SalaDoces.tsx                               (new)
      SalaMadrugada.tsx                           (new)
      __tests__/SalaIStarryNight.test.tsx         (modify)
      __tests__/SalasIIToVI.test.tsx   → __tests__/GalleryRooms.test.tsx   (git mv + getRoom)
      __tests__/SalaVIIEpilogue.test.tsx → __tests__/SalaEpilogue.test.tsx (git mv + EPILOGUE_ROOM)
      __tests__/SalaDoces.test.tsx                (new)
      __tests__/SalaMadrugada.test.tsx            (new)
    __tests__/GalleryChrome.test.tsx              (modify)
    __tests__/StarryBackdrop.test.tsx             (modify)
    __tests__/CircularMedallion.test.tsx          (modify: import cssBlock from test-utils)
  __tests__/App.test.tsx                          (modify)
```

**Naming decision:** rooms whose position the extension shifts lose their numeral (`SalaCafeNights`, `SalaAlmondBlossom`, `SalaEpilogue`), and the two new rooms never get one (`SalaDoces`, `SalaMadrugada`). Salas I–IV keep their names because their numerals stay true. Future insertions after Sala IV then need no renames.

---

### Task 1: Generalize the Room Count (pure refactor, behaviour identical with 7 rooms)

**Files:**
- Modify: `src/content/rooms.ts`, `src/lib/navigationState.ts`, `src/lib/exhibitionChoreography.ts` (slug typing only), `src/App.tsx`, `src/components/GalleryChrome.tsx`, `src/components/rooms/RoomSection.tsx`, `src/components/rooms/SalaIStarryNight.tsx`, `src/components/rooms/SalaIICanalFacades.tsx`, `src/components/rooms/SalaIIIBridges.tsx`, `src/components/rooms/SalaIVHome.tsx`
- Rename (`git mv`) + modify: `src/components/rooms/SalaVCafeNights.tsx` → `SalaCafeNights.tsx`, `SalaVIAlmondBlossom.tsx` → `SalaAlmondBlossom.tsx`, `SalaVIIEpilogue.tsx` → `SalaEpilogue.tsx`
- Test: `src/content/__tests__/content.test.ts`, `src/lib/__tests__/navigationState.test.ts`, `src/components/__tests__/GalleryChrome.test.tsx`, `src/__tests__/App.test.tsx`, `src/components/rooms/__tests__/SalaIStarryNight.test.tsx`; rename (`git mv`) `src/components/rooms/__tests__/SalasIIToVI.test.tsx` → `GalleryRooms.test.tsx` and `SalaVIIEpilogue.test.tsx` → `SalaEpilogue.test.tsx`

**Interfaces:**
- Consumes: the existing `ROOMS` content (titles, subtitles, coordinates, prose), unchanged.
- Produces:
  - `src/content/rooms.ts`:
    - `RoomDefinition` (`slug: string`, `navName: string`, `title: string`, `subtitle: string`, `coordinates: string`, `prose: string`), declared once in order as `const ROOM_DEFINITIONS = [...] as const satisfies readonly RoomDefinition[]`.
    - `type RoomSlug = (typeof ROOM_DEFINITIONS)[number]['slug']`.
    - `type RoomId = number`, the 1-based position.
    - `RoomMeta` (`id: RoomId`, `roman: string`, `slug: RoomSlug`, `navLabel: string`, `title`, `subtitle`, `coordinates`, `prose`).
    - `toRoman(value: number): string`.
    - `ROOMS: readonly RoomMeta[]` with `id = index + 1`, `roman = toRoman(id)` and `navLabel = \`${roman} · ${navName}\``.
    - `getRoom(slug: RoomSlug): RoomMeta`, which throws on an unknown slug.
    - `EPILOGUE_ROOM: RoomMeta`, which is `ROOMS[ROOMS.length - 1]`.
    - `RoomImageKey`, `ROOM_IMAGES` and `ALL_PRELOAD_IMAGES` stay unchanged.
  - `src/lib/navigationState.ts`: `EPILOGUE_UNLOCK_SLUG: RoomSlug = 'fevereiro'`, `shouldUnlockEpilogue(activeRoom: RoomId, alreadyUnlocked: boolean): boolean` (unlocks when `activeRoom >= getRoom(EPILOGUE_UNLOCK_SLUG).id`), `canJumpToRoom(target: RoomId, epilogueUnlocked: boolean): boolean` (`target < EPILOGUE_ROOM.id || epilogueUnlocked`).
  - `src/components/rooms/RoomSection.tsx`: `roomHeadingId(room: RoomMeta): string` → `` `sala-${room.roman.toLowerCase()}-heading` ``.
  - `src/components/rooms/SalaCafeNights.tsx`: `SalaCafeNights`.
  - `src/components/rooms/SalaAlmondBlossom.tsx`: `SalaAlmondBlossomProps` (`paused?: boolean`, `onJumpToEpilogue: () => void`), `SalaAlmondBlossom`.
  - `src/components/rooms/SalaEpilogue.tsx`: `SalaEpilogueProps` (`onReplay: () => void`, `paused?: boolean`), `SalaEpilogue`.
  - `GalleryChrome` keeps the same props. The counter becomes `` `SALA ${currentRoom.roman} / ${EPILOGUE_ROOM.roman}` ``.

- [ ] **Step 1: Write failing tests for derived numbering, the slug lock and stale count copy (Review Focus #1, #2, #10)**

Add to `src/content/__tests__/content.test.ts`. Replace the existing "defines 7 rooms" test, and keep the other three tests as they are:

```ts
import { EPILOGUE_ROOM, ROOMS, getRoom, toRoman } from '../rooms';

const APPROVED_SLUGS = ['abertura', 'fachadas', 'pontes', 'casa', 'noites', 'fevereiro', 'epilogo'];
const PT_COUNT_WORDS: Record<number, string> = { 6: 'seis', 7: 'sete', 8: 'oito', 9: 'nove', 10: 'dez' };

it('converts positions to Roman numerals', () => {
  expect([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12].map(toRoman)).toEqual(
    ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XII'],
  );
});

it('keeps the approved room order', () => {
  expect(ROOMS.map((room) => room.slug)).toEqual(APPROVED_SLUGS);
});

it('derives id, roman and navLabel from position, with unique slugs', () => {
  ROOMS.forEach((room, index) => {
    expect(room.id).toBe(index + 1);
    expect(room.roman).toBe(toRoman(index + 1));
    expect(room.navLabel.startsWith(`${room.roman} · `)).toBe(true);
  });
  expect(new Set(ROOMS.map((room) => room.slug)).size).toBe(ROOMS.length);
});

it('treats the last room as the spoiler-safe epilogue and looks rooms up by slug', () => {
  expect(EPILOGUE_ROOM).toBe(ROOMS[ROOMS.length - 1]);
  expect(EPILOGUE_ROOM.slug).toBe('epilogo');
  expect(EPILOGUE_ROOM.navLabel).toBe(`${EPILOGUE_ROOM.roman} · Epílogo`);
  expect(EPILOGUE_ROOM.navLabel.toLowerCase()).not.toContain('zamel');
  expect(getRoom('fevereiro').slug).toBe('fevereiro');
  expect(() => getRoom('nope' as never)).toThrow(/nope/);
});

it('names the number of rooms before the epilogue in the reveal copy', () => {
  const word = PT_COUNT_WORDS[ROOMS.length - 1];
  expect(PERSONAL_CONFIG.revealParagraphs.join(' ')).toContain(`durante ${word} salas`);
});
```

Rewrite `src/lib/__tests__/navigationState.test.ts` against derived values:

```ts
import { EPILOGUE_ROOM, ROOMS, getRoom } from '../../content/rooms';
import { EPILOGUE_UNLOCK_SLUG, canJumpToRoom, shouldUnlockEpilogue } from '../navigationState';

const UNLOCK_ID = getRoom(EPILOGUE_UNLOCK_SLUG).id;
const before = ROOMS.filter((room) => room.id < UNLOCK_ID).map((room) => room.id);

it('unlocks at Fevereiro, which leads straight into the last room', () => {
  expect(EPILOGUE_UNLOCK_SLUG).toBe('fevereiro');
  expect(EPILOGUE_ROOM.id - UNLOCK_ID).toBe(1);
});
it('keeps the epilogue locked in every room before Fevereiro', () => {
  for (const id of before) expect(shouldUnlockEpilogue(id, false)).toBe(false);
});
it('unlocks at Fevereiro or the epilogue and stays sticky afterwards', () => {
  expect(shouldUnlockEpilogue(UNLOCK_ID, false)).toBe(true);
  expect(shouldUnlockEpilogue(EPILOGUE_ROOM.id, false)).toBe(true);
  for (const id of before) expect(shouldUnlockEpilogue(id, true)).toBe(true);
});
it('gates only the epilogue', () => {
  for (const room of ROOMS.slice(0, -1)) expect(canJumpToRoom(room.id, false)).toBe(true);
  expect(canJumpToRoom(EPILOGUE_ROOM.id, false)).toBe(false);
  expect(canJumpToRoom(EPILOGUE_ROOM.id, true)).toBe(true);
});
```

Update the other existing tests so that none of them contains a room literal that will change later:
- `GalleryChrome.test.tsx`: `'SALA I / VII'` → `` `SALA I / ${EPILOGUE_ROOM.roman}` ``, `'SALA IV / VII'` → `` `SALA ${getRoom('casa').roman} / ${EPILOGUE_ROOM.roman}` ``, `'VII · Epílogo'` → `EPILOGUE_ROOM.navLabel`, `onNavigate(7)` → `EPILOGUE_ROOM.id`, `activeRoom={6}` → `getRoom('fevereiro').id`, `activeRoom={7}` → `EPILOGUE_ROOM.id`.
- `App.test.tsx`: add a helper ``const counter = (slug: RoomSlug) => `SALA ${getRoom(slug).roman} / ${EPILOGUE_ROOM.roman}`;``. Replace every `'SALA X / VII'` with `counter(...)` and every `'VII · Epílogo'` with `EPILOGUE_ROOM.navLabel`. Change `sections[6].id` to `sections.at(-1)?.id`. Rename "all seven rooms" to "every room". Add an assertion that heading ids are unique and that each `section[aria-labelledby]` resolves to an `h2` inside that same section:

```ts
const ids = Array.from(container.querySelectorAll('main h2[id]'), (h) => h.id);
expect(new Set(ids).size).toBe(ids.length);
for (const section of sections) {
  const target = document.getElementById(section.getAttribute('aria-labelledby') ?? '');
  expect(section.contains(target)).toBe(true);
}
```

- Room tests: replace `ROOMS[n]` with `getRoom('<slug>')`, and replace `ROOMS[6]` with `EPILOGUE_ROOM`. Rename the files with `git mv` and update their imports to `SalaCafeNights`, `SalaAlmondBlossom` and `SalaEpilogue`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/content src/lib/__tests__/navigationState.test.ts src/components src/__tests__/App.test.tsx`
Expected: FAIL. `toRoman`, `getRoom`, `EPILOGUE_ROOM`, `EPILOGUE_UNLOCK_SLUG` and `roomHeadingId` are not exported yet, and the renamed component modules are missing.

- [ ] **Step 3: Implement derived numbering and slug lookups**

- `rooms.ts`: move the seven room objects into `ROOM_DEFINITIONS`. Drop `id` and `roman`, and turn `navLabel` into `navName` (`'Abertura'`, `'Fachadas'`, `'Pontes'`, `'A Casa'`, `'Noites'`, `'Fevereiro'`, `'Epílogo'`). Derive `ROOMS`, add `toRoman` (standard subtractive table), `getRoom` and `EPILOGUE_ROOM`. The rendered labels must stay byte-identical (`'IV · A Casa'`, `'VII · Epílogo'`).
- `navigationState.ts`: export `EPILOGUE_UNLOCK_SLUG`, and compute both thresholds from `getRoom` and `EPILOGUE_ROOM`. Drop the numeric constants.
- `exhibitionChoreography.ts`: type `BackdropSegment.slug` as `RoomSlug`. Behaviour does not change.
- `RoomSection.tsx`: export `roomHeadingId` and use it. `SalaIStarryNight.tsx` and `SalaEpilogue.tsx` (renamed from `SalaVIIEpilogue`) use `roomHeadingId(getRoom('abertura'))` and `roomHeadingId(EPILOGUE_ROOM)` instead of literal ids.
- Every `Sala*.tsx` uses `getRoom('<slug>')` instead of `ROOMS[n]`. `git mv` the three shifting rooms and rename their exported symbols and prop interfaces.
- `App.tsx`: `GALLERY_SLUG = getRoom('fachadas').slug`, `EPILOGUE_SLUG = EPILOGUE_ROOM.slug`. Update the imports for the renamed rooms. Make the comments count-free ("every room").
- `GalleryChrome.tsx`: counter `` `SALA ${currentRoom.roman} / ${EPILOGUE_ROOM.roman}` ``. The dots already map `ROOMS`.
- Fix any doc comment that names a room count or range ("Salas II–VI", "seven rooms") so it no longer does.

- [ ] **Step 4: Run tests and the typecheck to verify they pass**

Run: `npm test && npx tsc --noEmit && git grep -nE "ROOMS\[[0-9]\]|'sala-[ivx]+-heading'|/ VII'" src`
Expected: every suite passes, tsc exits `0`, and the grep prints nothing. The behaviour is unchanged with 7 rooms.

- [ ] **Step 5: Code-quality review**

Dispatch the `code-quality-reviewer` subagent on the Task 1 diff. Focus: Review Focus #1/#2/#10, the derived types (no `as` casts that hide a missing slug), and that the renames are complete.

- [ ] **Step 6: Commit**

```bash
git add -A src/content src/lib src/components src/App.tsx src/__tests__   # never src/styles: tokens.css may hold another agent's edits
git commit -m "refactor: derive room numbering, epilogue lock and counter from the room list" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 2: Source, Crop and Visually Verify the Eight New Images

**Files:**
- Create: `public/images/{still-life-apples,night-cafe,sweet-stroopwafel,sweet-poffertjes,sweet-appeltaart,sweet-oliebollen,sweet-tompouce,amsterdam-noord-night}.webp`
- Modify: `src/content/rooms.ts` (`RoomImageKey`, `ROOM_IMAGES`)
- Test: `src/content/__tests__/content.test.ts`
- Scratch (gitignored): `.superpowers/image-sourcing/<key>/` for downloads and thumbnails. Give each download its own empty folder.

**Interfaces:**
- Consumes: `ROOM_IMAGES`, `ALL_PRELOAD_IMAGES` (`src/content/rooms.ts`).
- Produces: new `RoomImageKey` members `'stillLifeApples' | 'nightCafe' | 'sweetStroopwafel' | 'sweetPoffertjes' | 'sweetAppeltaart' | 'sweetOliebollen' | 'sweetTompouce' | 'amsterdamNoordNight'` and the matching `ROOM_IMAGES` entries (`/images/still-life-apples.webp` and so on). If a sweet is substituted (step 3), its key, file name and later catalog `type` all use the substitute's name, for example `sweetSpeculaas` / `sweet-speculaas.webp` / `'speculaas'`.

- [ ] **Step 1: Write failing asset tests (Review Focus #9)**

Add to `src/content/__tests__/content.test.ts`:

```ts
import { readFileSync } from 'node:fs';
import { ROOM_IMAGES, type RoomImageKey } from '../rooms';

const EXTENSION_IMAGE_KEYS = [
  'stillLifeApples', 'nightCafe',
  'sweetStroopwafel', 'sweetPoffertjes', 'sweetAppeltaart', 'sweetOliebollen', 'sweetTompouce',
  'amsterdamNoordNight',
] as const satisfies readonly RoomImageKey[];

/** Reads canvas size from a WebP header (lossy VP8, lossless VP8L or extended VP8X). */
function readWebpSize(buf: Buffer): { width: number; height: number } {
  if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WEBP') {
    throw new Error('not a WebP file');
  }
  const chunk = buf.toString('ascii', 12, 16);
  if (chunk === 'VP8 ') return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
  if (chunk === 'VP8X') return { width: 1 + buf.readUIntLE(24, 3), height: 1 + buf.readUIntLE(27, 3) };
  if (chunk === 'VP8L') {
    const bits = buf.readUInt32LE(21);
    return { width: 1 + (bits & 0x3fff), height: 1 + ((bits >> 14) & 0x3fff) };
  }
  throw new Error(`unknown WebP chunk ${chunk}`);
}

it('bundles each extension image as a square WebP between 1000px and 1600px', () => {
  for (const key of EXTENSION_IMAGE_KEYS) {
    const diskPath = resolve(process.cwd(), 'public', ROOM_IMAGES[key].slice(1));
    const { width, height } = readWebpSize(readFileSync(diskPath));
    expect(Math.abs(width - height), key).toBeLessThanOrEqual(2);
    expect(Math.min(width, height), key).toBeGreaterThanOrEqual(1000);
    expect(Math.max(width, height), key).toBeLessThanOrEqual(1600);
  }
});
```

Change the preload test from `toHaveLength(12)` to `toHaveLength(20)`, keeping its existence and `> 15_000` byte checks.

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run src/content/__tests__/content.test.ts`
Expected: FAIL. The new keys do not exist yet (TypeScript error in `satisfies`, and missing files).

- [ ] **Step 3: Find and download sources (quality bar: source ≥ 1600px on the short side when possible, sharp, vivid, no watermark)**

Use the Commons API with a generic UA and `sleep 1` between **every** call (the API returns 429 otherwise):

```bash
UA='Mozilla/5.0 (compatible; ImageFetcher/1.0)'
API='https://commons.wikimedia.org/w/api.php'
# Search (namespace 6 = File:)
curl -s -A "$UA" "$API?action=query&format=json&list=search&srnamespace=6&srlimit=20&srsearch=$(python3 -c 'import urllib.parse,sys;print(urllib.parse.quote(sys.argv[1]))' 'stroopwafel')"
sleep 1
# Inspect one candidate: size, mime, license, original URL
curl -s -A "$UA" "$API?action=query&format=json&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiextmetadatafilter=LicenseShortName&titles=File:<name>"
sleep 1
mkdir -p .superpowers/image-sourcing/<key> && curl -sL -A "$UA" -o .superpowers/image-sourcing/<key>/source.jpg '<original url>'
```

Search terms to start from. These are candidates to verify through the API, not known file names:
- `stillLifeApples`: Van Gogh apple still lifes, e.g. `"Van Gogh" "Basket of Apples"`, `"Van Gogh" "still life" apples`. **Prefer the brighter Paris 1887 canvases** over the dark Nuenen 1885 palette (quality bar: vivid). The image must be the painting only, with no frame or gallery wall.
- `nightCafe`: `"Le café de nuit" Van Gogh` / `"The Night Café" Van Gogh` (Yale, 1888). Choose the highest-resolution colour-accurate scan.
- Sweets: `stroopwafel`, `poffertjes`, `appeltaart` / `"Dutch apple pie"`, `oliebollen` / `oliebol`, `tompouce` / `tompoes`. Choose appetising close-ups with the sweet filling the frame and no packaging text or shop signs.
- `amsterdamNoordNight`: `NDSM night`, `NDSM-werf`, `Kraanspoor night`, `"Amsterdam-Noord" night`, `"Eye Filmmuseum" night`. It must be architectural, with **no people at all** and no club or party signage.

**Fallback order when a source fails the bar** (from the spec, §3):
1. Another Commons file (different angle or resolution).
2. Unsplash or Pexels (free licenses). Download the largest size the page offers.
3. A sharp source below 1600px, provided the square crop is still **≥ 1000px** on a side.
4. **Sweets:** swap the sweet for another famous one sold in Amsterdam, in this order: speculaas → hagelslag → drop. **Noord:** if no people-free Noord night photo exists, drop `amsterdamNoordNight` from `ROOM_IMAGES` and from `EXTENSION_IMAGE_KEYS`, set the preload count to `19`, and note it for Task 4. Sala VII's second medallion then becomes a pulse-only circle with no photo.

- [ ] **Step 4: Crop to a square around the subject, encode and look at every image**

```bash
sips -g pixelWidth -g pixelHeight .superpowers/image-sourcing/<key>/source.jpg
# Pick a square S×S at offset (X,Y) that centres the subject (the medallion uses centred object-cover).
# Add `-resize 1600 1600` only when S > 1600; never upscale.
cwebp -q 84 -crop X Y S S [-resize 1600 1600] .superpowers/image-sourcing/<key>/source.jpg -o public/images/<file>.webp
dwebp public/images/<file>.webp -o .superpowers/image-sourcing/<key>/check.png
sips -Z 640 .superpowers/image-sourcing/<key>/check.png
```

**Open every `check.png` with the Read tool and look at it.** Reject and redo the image if it is blurry or noisy, washed out or dull, has a watermark/text/logo, has the subject off-centre or clipped by the circle (mentally inscribe a circle in the square), or (for Noord) contains any person. For the Night Café, keep the billiard table and the hanging lamps inside the inscribed circle.

Add the eight keys to `RoomImageKey`/`ROOM_IMAGES`, in room order after `amsterdamHetSchip` (sweets/still life) and after `amsterdamKeizersgrachtNight` (Night Café/Noord).

- [ ] **Step 5: Run tests to verify they pass**

Run: `npx vitest run src/content/__tests__/content.test.ts && npx tsc --noEmit`
Expected: PASS. The new images are square, between 1000 and 1600px, and larger than 15 KB.

- [ ] **Step 6: Code-quality review + sourcing report**

Dispatch the `code-quality-reviewer` subagent on the diff and the header-parser test. In the task report, list for each image the Commons/Unsplash/Pexels page URL, its license, the source size, the crop box and the final size. Name every substitution and every fallback used.

- [ ] **Step 7: Commit**

```bash
git add public/images/still-life-apples.webp public/images/night-cafe.webp public/images/sweet-*.webp public/images/amsterdam-noord-night.webp src/content/rooms.ts src/content/__tests__/content.test.ts
git commit -m "feat: bundle square WebP images for Doces and Depois da Meia-Noite" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

(Leave the Noord path out of `git add` under the Noord fallback. Never stage `amsterdam-magere-brug.webp`.)

---

### Task 3: Sala V · Doces (`#doces`) with Five Golden Sweet Studies

**Files:**
- Create: `src/content/sweets.ts`, `src/components/svg/SweetStudyOverlay.tsx`, `src/components/rooms/SalaDoces.tsx`
- Modify: `src/content/rooms.ts` (insert the `doces` definition after `casa`), `src/content/personal.ts` ("durante sete salas"), `src/App.tsx` (mount `<SalaDoces />` after `<SalaIVHome />`)
- Test: `src/components/rooms/__tests__/SalaDoces.test.tsx`, `src/content/__tests__/content.test.ts` (approved slug list), `src/lib/__tests__/navigationState.test.ts` (unchanged and expected to stay green; it proves the lock follows the slug)

**Interfaces:**
- Consumes: `getRoom('doces')`, `ROOM_IMAGES` (`src/content/rooms.ts`), `CircularMedallion` (`size`, `tone`, `motion`, `overlay`, `label`, `className`), `RoomSection` (`room`, `tag`, `children`).
- Produces:
  - `src/content/sweets.ts`: `SweetType = 'stroopwafel' | 'poffertjes' | 'appeltaart' | 'oliebollen' | 'tompouce'` (substitutes from Task 2 replace their member), `SweetEntry` (`type: SweetType`, `label: string`, `image: RoomImageKey`, `alt: string`, `caption: string`), `SWEET_CATALOG: readonly SweetEntry[]` (5 entries in the order above).
  - `src/components/svg/SweetStudyOverlay.tsx`: `SweetStudyOverlayProps` (`activeSweet: SweetType`), `SweetStudyOverlay` (root `data-testid="sweet-study-overlay"`, `data-sweet={activeSweet}`).
  - `src/components/rooms/SalaDoces.tsx`: `SalaDoces(): JSX.Element`.
  - `ROOMS` grows to 8. `doces` is `V · Doces`, and `noites`/`fevereiro`/`epilogo` shift to VI/VII/VIII.

- [ ] **Step 1: Write failing tests**

`src/components/rooms/__tests__/SalaDoces.test.tsx`. Reuse the `mockMatchMedia` / `assertCircularMedallions` pattern from `GalleryRooms.test.tsx`:
- Renders `section#doces` with `bg-transparent`, the `getRoom('doces').title` heading (`Doces de Amsterdam`), its coordinates, and `SALA V · STROOPWAFEL & COMPANHIA`.
- Exactly 2 circular medallions: a featured `lg` **photo** medallion showing `ROOM_IMAGES[SWEET_CATALOG[0].image]` that carries the overlay, and an `md` **painting** medallion with `ROOM_IMAGES.stillLifeApples`.
- A `role="group"` named `Escolha um doce de Amsterdam` holds five pills labelled with `SWEET_CATALOG[i].label`. The first pill starts `aria-pressed="true"`.
- For each sweet: clicking its pill sets that pill (and only that pill) to `aria-pressed="true"`. The lg `<img>` `src`/`alt` switch to the entry's image and alt. The overlay gets `data-sweet={type}`, and `data-testid="sweet-caption"` (`aria-live="polite"`) shows `entry.caption`.
- **Glow rule (Review Focus #7):** the overlay's glow sits on a static group `data-testid="sweet-study-glow"` with `golden-line-glow`. No element inside the overlay has a `class` containing `motion-` or `animate-`, and no inline `animation` style.
- **Remount rule (Review Focus #11):** the `<path>` nodes rendered for `stroopwafel` are not the same DOM nodes after switching to `poffertjes` and back (`expect(before[0].isConnected).toBe(false)`).
- Every solid stroke has `js-draw-path`. Every dashed stroke has a valid `stroke-dasharray` (reuse the `assertGlowingLineStudy` logic).

`content.test.ts`: change `APPROVED_SLUGS` to `['abertura', 'fachadas', 'pontes', 'casa', 'doces', 'noites', 'fevereiro', 'epilogo']`. The "durante N salas" test now expects `sete`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/components/rooms/__tests__/SalaDoces.test.tsx src/content`
Expected: FAIL. `SalaDoces`, `sweets.ts` and the `doces` room are missing, and the copy still says `seis`.

- [ ] **Step 3: Implement content, overlay and room**

- `rooms.ts`: insert after `casa`: `slug: 'doces'`, `navName: 'Doces'`, `title: 'Doces de Amsterdam'`, subtitle along the lines of `'Natureza-Morta com Maçãs (Van Gogh) × as vitrines doces da cidade'`, and coordinates of Albert Cuypmarkt (`'52°21′21″N · 04°53′37″E · ALBERT CUYPMARKT'`; check the coordinates). Prose: everyday life for two, the smell of caramel, the cold outside, in the same voice as the other rooms.
- `sweets.ts`: five entries with pill labels `Stroopwafel`, `Poffertjes`, `Appeltaart`, `Oliebollen`, `Tompouce`, Portuguese `alt` text describing the real photo, and a cosy one-line `caption`. Drafts (the builder owns the final copy):
  - Stroopwafel: "Apoiado na xícara quente até o caramelo amolecer: o primeiro gole do inverno."
  - Poffertjes: "Uma dúzia de nuvenzinhas com manteiga derretendo e açúcar de confeiteiro, dividida em dois garfos."
  - Appeltaart: "Alta, de treliça, com canela e uma colherada generosa de chantilly. Domingo resolvido."
  - Oliebollen: "O cheiro de massa frita na barraquinha avisando que o ano está virando."
  - Tompouce: "Cobertura rosa (laranja no Dia do Rei) que ninguém consegue comer sem se sujar."
- `SweetStudyOverlay.tsx`: `viewBox="0 0 320 320"`, `aria-hidden`, golden `#f0c259` strokes with amber `#df8b42` accents. A static glow `<g data-testid="sweet-study-glow" className="golden-line-glow">` wraps a `<g key={activeSweet}>` holding that sweet's geometry. Suggested studies:
  - stroopwafel: rim circles plus a diagonal waffle grid clipped to the disc;
  - poffertjes: a plate ellipse with five domes and sugar dots;
  - appeltaart: a tall cylinder with a lattice on the top ellipse and a cream swirl;
  - oliebollen: a sphere with a highlight arc and scattered sugar dots;
  - tompouce: a rounded layered block with an icing band.

  Solid strokes get `js-draw-path`, and the overlay has no animation of its own.
- `SalaDoces.tsx`: mirror the `GABLE_CATALOG` pattern of `SalaIICanalFacades`. Use `useState<SweetType>(SWEET_CATALOG[0].type)` and `RoomSection room={getRoom('doces')} tag="STROOPWAFEL & COMPANHIA"`. Layout: `flex-col` stacked below `xl`, side by side from `xl` up. The lg photo medallion (`tone="photo"`, `motion="drift"`, overlay, label `Doces de Amsterdam · Fotografia real`) sits next to the md still-life painting (`tone="painting"`, `motion="drift"`, `className="xl:mt-28"`, label with the chosen painting's real title and year). Below them: the pill group (`btn-pill btn-pill-ghost`, `aria-pressed`) and a `hero-radial-veil` caption with the `sweet-caption` test id.
- `personal.ts`: `durante seis salas` → `durante sete salas`.
- `App.tsx`: mount `<SalaDoces />` between `<SalaIVHome />` and `<SalaCafeNights />`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test && npx tsc --noEmit`
Expected: PASS. In particular, the derived tests in `navigationState.test.ts`, `GalleryChrome.test.tsx` and `App.test.tsx` stay green, with the epilogue now `VIII · Epílogo` and the unlock at `VII · Fevereiro`.

- [ ] **Step 5: Code-quality review**

Dispatch the `code-quality-reviewer` subagent. Focus: Review Focus #7/#11, the catalog/selector symmetry with Sala II, and image `alt` quality.

- [ ] **Step 6: Commit**

```bash
git add src/content/sweets.ts src/content/rooms.ts src/content/personal.ts src/components/svg/SweetStudyOverlay.tsx src/components/rooms/SalaDoces.tsx src/App.tsx src/components/rooms/__tests__/SalaDoces.test.tsx src/content/__tests__/content.test.ts
git commit -m "feat: add Sala V Doces with five golden sweet studies" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

> **Update (2026-11-26, Bruno's request):** Task 3 shipped as **Sala V · Comidas de Amsterdam** (`#comidas`). Names: `foods.ts` (`FoodType`, `FOOD_CATALOG`), `SalaComidas`, `FoodStudyOverlay`, image keys `food*` and files `food-*.webp`, log event `food_selection`. Five items: stroopwafel, poffertjes, appeltaart, tompouce, friet (fries with parmesan and truffle mayo); oliebollen and crookie removed. `ALL_PRELOAD_IMAGES` has 20 entries. Later tasks that say `doces`, "sweets" or "five" refer to this room.

### Task 4: Sala VII · Depois da Meia-Noite (`#madrugada`) with the Silent Golden Techno Pulse

**Files:**
- Create: `src/lib/technoPulse.ts`, `src/components/svg/TechnoPulseOverlay.tsx`, `src/components/rooms/SalaMadrugada.tsx`, `src/test-utils/cssBlock.ts`
- Modify: `src/content/rooms.ts` (insert `madrugada` after `noites`), `src/content/personal.ts` ("durante oito salas"), `src/App.tsx` (mount `<SalaMadrugada paused={paused} />` after `<SalaCafeNights />`), `src/styles/tokens.css` (**append** the pulse ring class, its keyframes and a reduced-motion rule; re-read first), `src/components/__tests__/CircularMedallion.test.tsx` (import the shared `cssBlock`)
- Test: `src/lib/__tests__/technoPulse.test.ts`, `src/components/rooms/__tests__/SalaMadrugada.test.tsx`, `src/content/__tests__/content.test.ts`, `src/lib/__tests__/navigationState.test.ts`

**Interfaces:**
- Consumes: `getRoom('madrugada')`, `ROOM_IMAGES.nightCafe`, `ROOM_IMAGES.amsterdamNoordNight` (absent under the Task 2 Noord fallback), `CircularMedallion`, `RoomSection`, `prefersReducedMotion`.
- Produces:
  - `src/lib/technoPulse.ts`: `TECHNO_BPM = 124`, `BEAT_MS = 60_000 / TECHNO_BPM` (≈ 483.9), `PULSE_RING_COUNT = 3`, `PULSE_PERIOD_MS = PULSE_RING_COUNT * BEAT_MS` (one ring breathes over three beats), `PULSE_RING_DELAYS_MS: readonly number[]` (`[0, BEAT_MS, 2 * BEAT_MS]`), `PULSE_STROKE_OPACITY = { calm: 0.55, intensified: 0.85 }`, `pulsePeakTimesMs(periodMs: number, delaysMs: readonly number[]): number[]` (sorted distinct peak phases in `[0, periodMs)`), `minPeakGapMs(periodMs: number, delaysMs: readonly number[]): number` (the smallest circular gap between aggregate peaks).
  - `src/components/svg/TechnoPulseOverlay.tsx`: `TechnoPulseOverlayProps` (`animated: boolean`, `intensified: boolean`), `TechnoPulseOverlay`. The root has `data-testid="techno-pulse-overlay"`, `data-animated`, `data-intensified`. Its static SVG layer is `data-testid="techno-glow-layer"` (`golden-line-glow`), and its HTML rings are `data-testid="techno-pulse-ring"` (×3, `.techno-pulse-ring` only when `animated`).
  - `src/components/rooms/SalaMadrugada.tsx`: `SalaMadrugadaProps` (`paused?: boolean`), `SalaMadrugada`.
  - `src/test-utils/cssBlock.ts`: `cssBlock(css: string, selector: string): string`, moved verbatim from `CircularMedallion.test.tsx`.
  - `ROOMS` grows to 9: `madrugada` is `VII · Madrugada`, `fevereiro` is `VIII · Fevereiro`, and `epilogo` is `IX · Epílogo`.

- [ ] **Step 1: Write failing tests (Review Focus #1, #5, #6, #7)**

`src/lib/__tests__/technoPulse.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import {
  BEAT_MS, PULSE_PERIOD_MS, PULSE_RING_DELAYS_MS, TECHNO_BPM, minPeakGapMs, pulsePeakTimesMs,
} from '../technoPulse';

describe('technoPulse timing (WCAG 2.3.1)', () => {
  it('breathes on a 124 BPM grid', () => {
    expect(TECHNO_BPM).toBe(124);
    expect(BEAT_MS).toBeCloseTo(483.87, 1);
    expect(PULSE_PERIOD_MS).toBeCloseTo(3 * BEAT_MS, 6);
  });

  it('never peaks 3 or more times per second across all rings combined', () => {
    expect(minPeakGapMs(PULSE_PERIOD_MS, PULSE_RING_DELAYS_MS)).toBeGreaterThanOrEqual(1000 / 3 + 1);
    const peaksPerSecond = (pulsePeakTimesMs(PULSE_PERIOD_MS, PULSE_RING_DELAYS_MS).length * 1000) / PULSE_PERIOD_MS;
    expect(peaksPerSecond).toBeLessThan(3);
  });

  it('detects clustered peaks so a future tweak cannot sneak a strobe in', () => {
    expect(minPeakGapMs(900, [0, 100, 450])).toBe(100);
    expect(pulsePeakTimesMs(900, [0, 900, -450])).toEqual([0, 450]);
  });
});
```

`src/components/rooms/__tests__/SalaMadrugada.test.tsx`:
- Renders `section#madrugada` (`bg-transparent`), the heading `getRoom('madrugada').title` (`Depois da Meia-Noite`) and `SALA VII · LE CAFÉ DE NUIT`. It shows an `lg` painting medallion with `ROOM_IMAGES.nightCafe` and an `md` medallion carrying `TechnoPulseOverlay`. The md medallion uses `ROOM_IMAGES.amsterdamRedLightNight` (owner override, see line 20; originally `amsterdamNoordNight`). Under the Noord fallback, it is instead a `data-testid="madrugada-pulse-medallion"` circle (`border-radius: 50%`) with no `<img>`.
- The wink copy `data-testid="madrugada-wink"` contains `liberdade, consentimento e zero julgamento` and ends at `são regra da casa.`.
- **Anti-goals (Review Focus #6):** build `const corpus = [container.textContent, ...imgs.map(i => i.alt), getRoom('madrugada').title, getRoom('madrugada').subtitle, getRoom('madrugada').prose].join(' ')` and assert it does **not** match:

```ts
const GRAPHIC = /\b(sexo|sexual|sexy|nud[aeo]s?|nudez|pelad[ao]s?|orgia|fetiche|darkroom|corpos?|transa\w*|kink\w*)\b/i;
const REAL_CLUBS = /\b(berghain|de school|shelter|garage noord|radion|lofi|marktkantine|paradiso|melkweg|thuishaven|het sieraad|warehouse elementenstraat|club nyx|church|bret)\b/i;
expect(corpus).not.toMatch(GRAPHIC);
expect(corpus).not.toMatch(REAL_CLUBS);
```

- **Pulse (Review Focus #5, #7):** with `paused={false}` and no reduced motion, there are 3 `techno-pulse-ring` nodes with class `techno-pulse-ring`, and their inline `animationDelay`/`animationDuration` match `PULSE_RING_DELAYS_MS[i]`/`PULSE_PERIOD_MS` (rounded ms). No ring has an ancestor `.golden-line-glow` (`ring.closest('.golden-line-glow') === null`), and `techno-glow-layer` has no `techno-pulse-ring` descendant. With `paused={true}`, or under reduced motion, `data-animated="false"` and no ring has the class.
- **CSS:** `cssBlock(css, '@keyframes techno-pulse')` contains `opacity` and `transform`, and does not contain `filter` or `steps(`. `cssBlock(css, '.techno-pulse-ring {')` does not contain `filter`. The `@media (prefers-reduced-motion: reduce)` block names `.techno-pulse-ring` with `animation: none`.
- **Toggle:** the pill `Apagar as luzes` (`aria-pressed`) flips `data-intensified` and switches both medallions to `dimImage` (the `opacity-60` image class). The ring timing stays identical when intensified; only `strokeOpacity`/`borderColor` alpha rises to `PULSE_STROKE_OPACITY.intensified`.

`content.test.ts`: `APPROVED_SLUGS` becomes `['abertura', 'fachadas', 'pontes', 'casa', 'doces', 'noites', 'madrugada', 'fevereiro', 'epilogo']`, the copy test expects `oito`, and add:

```ts
it('pins the approved nine-room numbering', () => {
  expect(ROOMS.map((room) => room.navLabel)).toEqual([
    'I · Abertura', 'II · Fachadas', 'III · Pontes', 'IV · A Casa', 'V · Doces',
    'VI · Noites', 'VII · Madrugada', 'VIII · Fevereiro', 'IX · Epílogo',
  ]);
});
```

`navigationState.test.ts` (Review Focus #1): add `expect(shouldUnlockEpilogue(getRoom('madrugada').id, false)).toBe(false)`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/lib/__tests__/technoPulse.test.ts src/components/rooms/__tests__/SalaMadrugada.test.tsx src/content src/lib/__tests__/navigationState.test.ts`
Expected: FAIL. The modules are missing, the `madrugada` slug is not a `RoomSlug`, and the copy still says `sete`.

- [ ] **Step 3: Implement the pulse helper, CSS, overlay and room**

- `technoPulse.ts`: pure constants plus the two helpers. Normalize phases with `((d % p) + p) % p`, round to 0.001 ms and de-duplicate.
- `src/test-utils/cssBlock.ts`: move `cssBlock` out of `CircularMedallion.test.tsx` and import it in both test files.
- `tokens.css` (**re-read, then append inside the existing `@layer` that holds `.medallion-motion-lantern`**). The `.techno-pulse-ring` rule is `position: absolute; border-radius: 50%; border: 1.5px solid color-mix(in srgb, var(--color-gold) 70%, transparent); opacity: 0.35; will-change: opacity, transform; animation: techno-pulse 1452ms ease-in-out infinite;`, with no `filter`. Add `@keyframes techno-pulse { 0%, 100% { opacity: 0.35; transform: scale(0.97); } 50% { opacity: 1; transform: scale(1.03); } }`, and add `.techno-pulse-ring { animation: none; }` to the existing reduced-motion block. The real duration and delay come from inline styles fed by `technoPulse.ts`, so the CSS default is only a fallback. **Put the main `.techno-pulse-ring {` rule *before* the reduced-motion block.** `cssBlock` returns the first match, so a later main rule would make the test read the `animation: none` override instead.
- `TechnoPulseOverlay.tsx`: an HTML root `div` (`relative h-full w-full`, `aria-hidden`). Inside it:
  1. A static SVG `<g className="golden-line-glow" data-testid="techno-glow-layer">` of concentric orbital ellipses/arcs echoing the Starry Night swirls, with no animation.
  2. Three sibling `<span data-testid="techno-pulse-ring">` circles at decreasing insets (`inset-[12%]`, `inset-[24%]`, `inset-[36%]`). When `animated`, each gets class `techno-pulse-ring` and `style={{ animationDuration: \`${Math.round(PULSE_PERIOD_MS)}ms\`, animationDelay: \`${Math.round(PULSE_RING_DELAYS_MS[i])}ms\` }}`. Their border alpha follows `intensified`.

  The overlay never animates `filter`, `box-shadow` or layout properties.
- `SalaMadrugada.tsx`: `RoomSection room={getRoom('madrugada')} tag="LE CAFÉ DE NUIT"`. Compute `animated = !paused && !prefersReducedMotion()`. Show an lg painting medallion (`ROOM_IMAGES.nightCafe`, `motion="lantern"`, label `Vincent van Gogh · O Café Noturno (1888)`) and an md Noord medallion (`tone="photo"`, `motion="none"`, `className="xl:mt-28"`, overlay `<TechnoPulseOverlay animated={animated} intensified={lightsOff} />`, label `Amsterdam-Noord · Galpões do antigo estaleiro à noite`). Under the Noord fallback, use a pulse-only circle with `.medallion-orb`, `borderRadius: '50%'` and the overlay. Below them sit the `Apagar as luzes` pill (`btn-pill`, `aria-pressed={lightsOff}`), which also passes `dimImage={lightsOff}` to both medallions, and the `hero-radial-veil` wink block. The wink holds Van Gogh's line (letter to Theo, Sept. 1888: the café as a place "où l'on peut se ruiner, devenir fou, commettre des crimes", shown in `font-letter` `lang="fr"` with a Portuguese gloss), then `data-testid="madrugada-wink"`: "Em Amsterdam, a noite não tem hora para acabar. Liberdade, consentimento e zero julgamento são regra da casa." (owner cut the ending, see line 20) (The optional ADE footnote was removed by the owner, see line 20.)
- `rooms.ts`: insert after `noites`: `slug: 'madrugada'`, `navName: 'Madrugada'`, `title: 'Depois da Meia-Noite'`, subtitle `'O Café Noturno (1888) × Amsterdam-Noord quando a cidade não dorme'`, coordinates for the NDSM area (`'52°24′03″N · 04°53′30″E · AMSTERDAM-NOORD'`; check them; NDSM is a district/wharf name, not a club). The prose is a light wink, never descriptive.
- `personal.ts`: `durante sete salas` → `durante oito salas`.
- `App.tsx`: mount `<SalaMadrugada paused={paused} />` between `<SalaCafeNights />` and `<SalaAlmondBlossom … />`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test && npx tsc --noEmit`
Expected: PASS. All derived suites stay green with 9 rooms: the counter is `/ IX`, the dot is `IX · Epílogo`, and the unlock happens at `VIII · Fevereiro` but not at `VII · Madrugada`.

- [ ] **Step 5: Visual check of the pulse**

Open `http://localhost:5179/#madrugada` (the running server; do not restart it) with whatever browser tooling is available. Watch about 5 seconds and confirm a soft, slow breath with no visible flash, and that `Pausar céu` freezes it. If no browser tooling is available, say so in the report.

- [ ] **Step 6: Code-quality review**

Dispatch the `code-quality-reviewer` subagent. Focus: Review Focus #1/#5/#6/#7, the copy tone, and that the pulse respects `paused`/reduced motion.

- [ ] **Step 7: Commit**

```bash
git add src/lib/technoPulse.ts src/lib/__tests__/technoPulse.test.ts src/test-utils/cssBlock.ts src/components/svg/TechnoPulseOverlay.tsx src/components/rooms/SalaMadrugada.tsx src/components/rooms/__tests__/SalaMadrugada.test.tsx src/components/__tests__/CircularMedallion.test.tsx src/content/rooms.ts src/content/personal.ts src/content/__tests__/content.test.ts src/lib/__tests__/navigationState.test.ts src/App.tsx src/styles/tokens.css
git commit -m "feat: add Sala VII Depois da Meia-Noite with silent golden techno pulse" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 5: Night Café Sky Tint (`nightCafeTint` → `uNightCafeTint`)

**Files:**
- Modify: `src/lib/exhibitionChoreography.ts`, `src/hooks/useExhibitionChoreography.ts`, `src/lib/starryShader.ts`, `src/components/StarryBackdrop.tsx`, `src/App.tsx`, `src/styles/tokens.css` (**append** `--color-night-cafe-red: #4a1414;` and `--color-night-cafe-green: #17382a;` beside `--color-almond-tint`; re-read first)
- Test: `src/lib/__tests__/exhibitionChoreography.test.ts`, `src/lib/__tests__/starryShader.test.ts` (new), `src/components/__tests__/StarryBackdrop.test.tsx`, `src/__tests__/App.test.tsx`

**Interfaces:**
- Consumes: section `#madrugada` (Task 4), `ScrollTrigger` progress.
- Produces:
  - `src/lib/exhibitionChoreography.ts`:
    - `BackdropLevels` becomes `{ scrollDim, almondTint, nightCafeTint }`.
    - `BackdropProgress` becomes `{ opening, nightCafe, almond, epilogue }`.
    - `NIGHT_CAFE_TINT_PEAK = 0.8`.
    - `almondTintEase` is renamed `sectionTintEase(progress: number): number`, the same `sin(π·clamp(p))`, used by both tints.
    - `INITIAL_BACKDROP_LEVELS.nightCafeTint = 0`.
    - `computeBackdropLevels(progress: BackdropProgress): BackdropLevels` adds `nightCafeTint: NIGHT_CAFE_TINT_PEAK * sectionTintEase(progress.nightCafe)`.
    - `BACKDROP_SEGMENTS` gains `{ slug: 'madrugada', key: 'nightCafe', start: 'top bottom', end: 'bottom top' }`, placed between `abertura` and `fevereiro` in document order.
  - `src/lib/starryShader.ts`:
    - `VeilWeights` (`midnight`, `almond`, `nightCafe`).
    - `computeVeilWeights(almondTint: number, nightCafeTint: number): VeilWeights`: clamp each to [0, 1], `total = max(1, a + n)`, `almond = a / total`, `nightCafe = n / total`, `midnight = 1 - almond - nightCafe`.
    - `STARRY_FRAG_SRC` adds `uniform float uNightCafeTint;` and the same normalization. The Night Café veil colour is `mix(nightCafeRed, nightCafeGreen, smoothstep(0.35, 0.85, vUv.y))`: green ceiling at the top, red walls below, with `red = vec3(0.290, 0.078, 0.078)` and `green = vec3(0.090, 0.220, 0.165)`. The final veil is `midnightVeil * w.midnight + almondVeil * w.almond + cafeVeil * w.nightCafe`.
    - `StarryGLUniforms.uNightCafeTint` and `StarryFrameUniformValues.nightCafeTint` are added. `drawStarryFrame` calls `gl.uniform1f(uniforms.uNightCafeTint, frame.nightCafeTint)`.
  - `src/components/StarryBackdrop.tsx`: `StarryBackdropProps.nightCafeTint: number` (required, like `almondTint`). The fallback veil gets a `data-testid="night-cafe-veil"` layer.

- [ ] **Step 1: Write failing tests (Review Focus #3, #4)**

`exhibitionChoreography.test.ts`:
- Rename the `almondTintEase` describe to `sectionTintEase`. Add `nightCafe: 0` to every existing `computeBackdropLevels` input and `nightCafeTint: 0` to every `toEqual` result.
- New: `computeBackdropLevels({ opening: 1, nightCafe: 0.5, almond: 0, epilogue: 0 })` equals `{ scrollDim: 0.54, almondTint: 0, nightCafeTint: NIGHT_CAFE_TINT_PEAK }`, and at `nightCafe: 1` the tint is close to 0 (it returns to normal outside the room).
- New: the boundary overlap (`nightCafe: 0.75, almond: 0.25`) gives both tints `> 0` and leaves `scrollDim` at `0.54` (the gallery level is unchanged).
- The trigger list becomes `['abertura', 'madrugada', 'fevereiro', 'epilogo']`, each with `onRefresh === onUpdate`.
- **Purity / last-writer:** the "instant jump" test runs every trigger to `1`, then to `0` in ascending order **and** in reverse order. Both orders must land on `{ scrollDim: 0, almondTint: 0, nightCafeTint: 0 }`. Add a shuffled order (`[2, 0, 3, 1]`) that settles at the same values.
- Counts: `backdropTriggers(main)).toHaveLength(4)` and `mocks.create` `ROOMS.length + 1 + 4`.

`src/lib/__tests__/starryShader.test.ts` (new):

```ts
import { describe, expect, it } from 'vitest';
import { STARRY_FRAG_SRC, computeVeilWeights } from '../starryShader';

describe('computeVeilWeights', () => {
  it('is pure midnight with no tint and follows a single tint linearly', () => {
    expect(computeVeilWeights(0, 0)).toEqual({ midnight: 1, almond: 0, nightCafe: 0 });
    expect(computeVeilWeights(0, 0.8)).toEqual({ midnight: expect.closeTo(0.2), almond: 0, nightCafe: 0.8 });
  });

  it('crossfades the VII/VIII overlap symmetrically, never negative, always summing to 1', () => {
    for (const [a, n] of [[0.6, 0.6], [0.85, 0.8], [0.3, 0.9], [2, Number.NaN]] as const) {
      const w = computeVeilWeights(a, n);
      for (const value of Object.values(w)) expect(value).toBeGreaterThanOrEqual(0);
      expect(w.midnight + w.almond + w.nightCafe).toBeCloseTo(1, 10);
    }
    const even = computeVeilWeights(0.7, 0.7);
    expect(even.almond).toBeCloseTo(even.nightCafe, 10);
  });

  it('declares the Night Café uniform in the fragment shader with the same normalization', () => {
    expect(STARRY_FRAG_SRC).toContain('uniform float uNightCafeTint;');
    expect(STARRY_FRAG_SRC).toMatch(/max\(1\.0,\s*\w+\s*\+\s*\w+\)/);
  });
});
```

`StarryBackdrop.test.tsx`:
- Add `nightCafeTint={0}` to every existing render.
- New: after the frame runs, `uniform1f` has been called with `{ name: 'uNightCafeTint' }`.
- New (Review Focus #3, paused redraw): mount with `paused={true}` and let the image load. Record `drawArrays` calls, then rerender with only `nightCafeTint={0.8}` changed. Expect a new `drawArrays` call, and the last `uNightCafeTint` value to be `0.8` (applied directly, without easing, while paused).
- New (fallback): with WebGL `null` and `scrollDim={0.54} almondTint={0} nightCafeTint={0.8}`, `night-cafe-veil` exists and its `style.opacity` is close to `0.54 * 0.8`. Its background uses `--color-night-cafe-green` and `--color-night-cafe-red`. With `nightCafeTint={0}`, the layer is absent or has opacity `0`.

`App.test.tsx`: extend the "derives scrollDim…" test with `const onNightCafe = findBackdropTrigger('madrugada')`. Then `act(() => onNightCafe({ progress: 0.5 }))` gives `nightCafeTint: 0.8`, and `progress: 1` gives `0`. The instant-jump block includes `onNightCafe({ progress: 0 })` and expects `nightCafeTint: 0`. Add a test that a sub-step change (`0.5` → `0.5004`) of the madrugada trigger causes no extra `StarryBackdrop` render (quantization covers the new field). In the StrictMode test, add `'madrugada'` to the slug loop.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/lib/__tests__/exhibitionChoreography.test.ts src/lib/__tests__/starryShader.test.ts src/components/__tests__/StarryBackdrop.test.tsx src/__tests__/App.test.tsx`
Expected: FAIL. `nightCafeTint`, `sectionTintEase`, `computeVeilWeights` and the `madrugada` segment are missing.

- [ ] **Step 3: Implement the tint pipeline**

- `exhibitionChoreography.ts`: rename the ease, add the field, peak and segment. `setupBackdropTracking`'s local progress object gains `nightCafe: 0`. Each segment still records only its own key and then recomputes everything through `computeBackdropLevels`. Nothing else ever writes the levels.
- `useExhibitionChoreography.ts`: quantize `nightCafeTint` with `BACKDROP_STEPS`, and compare it in `sameLevels`.
- `starryShader.ts`: add the uniform, the location lookup, the frame value, `uniform1f`, and `computeVeilWeights`. In GLSL, replace the current `veilColor = mix(midnightVeil, almondVeil, …)` with the weighted sum. Keep the comment that the swirls never stop.
- `StarryBackdrop.tsx`:
  - add `nightCafeTint` to `StarryBackdropProps`, `LiveBackdropProps`, `livePropsRef` and `BackdropEngine.currentNightCafeTint`;
  - ease it at `0.1` per frame in `renderBackdropFrame` when `advanceMotion`, and assign it directly otherwise (paused or reduced motion);
  - pass it to `drawStarryFrame`;
  - **add `nightCafeTint` to the `useEffect` dependencies that call `syncLoopWithPausedProp`**;
  - fallback (only when `webglFailed`): `const w = computeVeilWeights(almondTint, nightCafeTint)`. The existing veil keeps its colour rule, with opacity `clamp01(scrollDim) * (1 - w.nightCafe)`. A second layer `data-testid="night-cafe-veil"` gets `background: linear-gradient(to bottom, var(--color-night-cafe-green, #17382a), var(--color-night-cafe-red, #4a1414))` and opacity `clamp01(scrollDim) * w.nightCafe`.
- `App.tsx`: pass `nightCafeTint={backdrop.nightCafeTint}`.
- `tokens.css`: append the two colour tokens next to `--color-almond-tint`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test && npx tsc --noEmit`
Expected: PASS.

- [ ] **Step 5: Visual check**

On `http://localhost:5179`, scroll from Sala VI through VII into VIII. The sky should warm into red/green across Madrugada, crossfade into almond turquoise at the VII/VIII boundary with no snap, and return to midnight in the epilogue. Repeat with `Pausar céu` on: the tint must still follow scroll. Report what was seen, or that no browser tooling was available.

- [ ] **Step 6: Code-quality review**

Dispatch the `code-quality-reviewer` subagent. Focus: Review Focus #3/#4 (purity, a single writer, quantization, the effect dependencies), and GLSL/TS formula parity.

- [ ] **Step 7: Commit**

```bash
git add src/lib/exhibitionChoreography.ts src/hooks/useExhibitionChoreography.ts src/lib/starryShader.ts src/components/StarryBackdrop.tsx src/App.tsx src/styles/tokens.css src/lib/__tests__/exhibitionChoreography.test.ts src/lib/__tests__/starryShader.test.ts src/components/__tests__/StarryBackdrop.test.tsx src/__tests__/App.test.tsx
git commit -m "feat: tint the Starry Night sky with Night Café red and green in Sala VII" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 6: Golden Omafiets Riding the Progress Line + One-Line Mobile Top Bar

**Files:**
- Create: `src/lib/progressRider.ts`, `src/components/svg/OmafietsRider.tsx`
- Modify: `src/components/GalleryChrome.tsx`, `src/styles/tokens.css` (**append** the rider classes; re-read first)
- Test: `src/lib/__tests__/progressRider.test.ts`, `src/components/__tests__/GalleryChrome.test.tsx`

**Interfaces:**
- Consumes: `scrollProgress` (already quantized to 0.005 by `useExhibitionChoreography`), `prefersReducedMotion`.
- Produces:
  - `src/lib/progressRider.ts`: `RIDER_WHEEL_TURNS = 36` (full wheel turns over the whole visit), `clampProgress(value: number): number` (finite, clamped to [0, 1]), `riderWheelDegrees(progress: number, reducedMotion: boolean): number` (`clampProgress(progress) * RIDER_WHEEL_TURNS * 360`, or `0` under reduced motion).
  - `src/components/svg/OmafietsRider.tsx`: `OmafietsRiderProps` (`wheelDegrees: number`), `OmafietsRider`. An inline `<svg viewBox="0 0 56 32" aria-hidden focusable="false">` draws a classic step-through Dutch bicycle in plain gold strokes: two wheels, each a `<g className="progress-rider-wheel">` with spokes, plus the swept-back handlebar, saddle and chain guard. It has **no filter** and no flag, windmill or tulip. Wheels rotate through `style={{ '--rider-wheel-turn': \`${wheelDegrees}deg\` }}` on the svg.
  - `GalleryChrome` keeps the same props. It adds a rider lane `data-testid="progress-rider-lane"` and a mover `data-testid="progress-rider"`.

- [ ] **Step 1: Write failing tests (Review Focus #7, #8)**

`src/lib/__tests__/progressRider.test.ts`: `clampProgress(-1) === 0`, `clampProgress(2) === 1`, `clampProgress(NaN) === 0`. `riderWheelDegrees(0.5, false) === 0.5 * 36 * 360` (proportional to distance), `riderWheelDegrees(0.5, true) === 0`, and `riderWheelDegrees` is monotonic over `[0, 0.25, 0.5, 1]`.

`GalleryChrome.test.tsx`:
- The rider lane is `aria-hidden="true"` with `pointer-events-none`, and contains no focusable element (`lane.querySelectorAll('a, button, input, [tabindex]')` has length 0).
- The mover's `style.getPropertyValue('--rider-progress')` is `'0.42'` for `scrollProgress={0.42}`, `'0'` for `-0.3` and `'1'` for `1.15`. Its inline style sets **no** `left`, `width` or `filter`.
- Neither the mover nor any ancestor up to `header` has `golden-line-glow` (`rider.closest('.golden-line-glow') === null`).
- CSS: `cssBlock(css, '.progress-rider {')` contains `transform` (the `translate3d(calc(var(--rider-progress) * (100% - var(--rider-w))), 0, 0)` expression) and does **not** contain `filter`, `left:` or `width:` transitions. The reduced-motion block names `.progress-rider-wheel` with `transform: none`.
- Under reduced motion (stub `matchMedia`), the svg's `--rider-wheel-turn` is `0deg`. Otherwise it equals `riderWheelDegrees(0.42, false)` degrees.
- One-line bar: the brand, the counter and the pause button each have `whitespace-nowrap`, and the brand also has `min-w-0 truncate`. The pause button keeps `aria-label` `Pausar céu` (or `Animar céu` when paused), so `getByRole('button', { name: 'Pausar céu' })` still works. Its visible text sits in a `span.hidden.sm\:inline` next to an `aria-hidden` pause/play icon `svg` with class `sm:hidden`. The counter text stays one string (`SALA VIII / IX` for `activeRoom={getRoom('fevereiro').id}`).

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/lib/__tests__/progressRider.test.ts src/components/__tests__/GalleryChrome.test.tsx`
Expected: FAIL. `progressRider.ts`, the lane, the mover and the icon-only button do not exist yet.

- [ ] **Step 3: Implement the rider and the bar**

- `tokens.css` (re-read, append):
  - `.progress-rider-lane` sets `--rider-w: 24px`, `position: absolute; left: 0; right: 0; bottom: 1px; height: 16px; overflow: hidden; pointer-events: none;`. At `@media (min-width: 640px)` it sets `--rider-w: 28px; height: 18px;`.
  - `.progress-rider` sets `position: absolute; inset: 0; transform: translate3d(calc(var(--rider-progress, 0) * (100% - var(--rider-w))), 0, 0); transition: transform 150ms ease-out; will-change: transform;`.
  - `.progress-rider-wheel` sets `transform-box: fill-box; transform-origin: center; transform: rotate(var(--rider-wheel-turn, 0deg));`.
  - Add the reduced-motion rules `.progress-rider { transition: none; }` and `.progress-rider-wheel { transform: none; }`.
  - As in Task 4, put the main `.progress-rider {` rule before the reduced-motion overrides, because `cssBlock` reads the first match.
  - Positioning math: the mover spans the whole track, so `100%` is the track width. The bike's left edge sits at `p·(track − w)`, which keeps the fill tip `p·track` inside the bike for every `p` in [0, 1] and keeps the bike on-screen at 0% and 100%.
- `GalleryChrome.tsx`:
  - Reserve a lane so the rider can never overlap the controls. Change the content row from `py-3` to `pt-2.5 pb-[calc(16px+0.5rem)] sm:pt-3 sm:pb-[calc(18px+0.625rem)]`. Below it, before the existing hairline, render `<div className="progress-rider-lane" aria-hidden="true" data-testid="progress-rider-lane"><div className="progress-rider" data-testid="progress-rider" style={{ '--rider-progress': String(clampProgress(scrollProgress)) } as CSSProperties}><div className="absolute bottom-0 left-0 w-[var(--rider-w)]"><OmafietsRider wheelDegrees={riderWheelDegrees(scrollProgress, prefersReducedMotion())} /></div></div></div>`.
  - Keep the `role="progressbar"` fill unchanged.
  - Mobile one-line: give the brand `whitespace-nowrap min-w-0 truncate max-sm:text-[0.625rem] max-sm:tracking-[0.14em]`, and the counter `whitespace-nowrap max-sm:text-[0.625rem]`. Tailwind v4 `max-sm:` limits the override to phones, so the `.eyebrow-label` sizes stay untouched from `sm` up. Give the pause button `aria-label={label}`, an inline pause/play icon (`sm:hidden`, `aria-hidden`), visible text in `<span className="hidden sm:inline">{label}</span>`, and a 32px circular hit area on mobile (`px-2 sm:px-3.5`). Reduce the row gaps on mobile (`gap-2 sm:gap-4`).

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test && npx tsc --noEmit`
Expected: PASS.

- [ ] **Step 5: Visual check at 375px and 1440px (Review Focus #8)**

On `http://localhost:5179`, at a 375px-wide viewport, the top bar must be **one line** for the longest counter (scroll to Fevereiro: `SALA VIII / IX`). The bicycle must stay inside its lane below the counter and button at 0%, mid-scroll and 100%, with no horizontal page scroll (`document.documentElement.scrollWidth === 375`). Check again at 1440px. Confirm the wheels turn only while scrolling and stop when scrolling stops. Report what was seen, or that no browser tooling was available.

- [ ] **Step 6: Code-quality review**

Dispatch the `code-quality-reviewer` subagent. Focus: Review Focus #7/#8, the transform-only movement, no extra re-renders (`GalleryChrome` must not subscribe to anything new), and the accessible name of the pause button.

- [ ] **Step 7: Commit**

```bash
git add src/lib/progressRider.ts src/lib/__tests__/progressRider.test.ts src/components/svg/OmafietsRider.tsx src/components/GalleryChrome.tsx src/components/__tests__/GalleryChrome.test.tsx src/styles/tokens.css
git commit -m "feat: add golden omafiets riding the progress line and fit the top bar on one line" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 7: Final Integration — Nine Rooms End to End, Full Test Suite & Build

**Files:**
- Modify: `src/__tests__/App.test.tsx`
- Test: whole suite + production build

**Interfaces:**
- Consumes: `App`, `ROOMS`, `EPILOGUE_ROOM`, `getRoom`, `ALL_PRELOAD_IMAGES`, every room component.
- Produces: no new exports; this task only locks the integrated behaviour.

- [ ] **Step 1: Write the failing literal integration tests (Review Focus #1, #2)**

In `src/__tests__/App.test.tsx`, add:
- `it('mounts the nine approved rooms in order')`: the `main > section` ids equal **literally** `['abertura', 'fachadas', 'pontes', 'casa', 'doces', 'noites', 'madrugada', 'fevereiro', 'epilogo']`, and `screen.getByText('SALA I / IX')` is present.
- `it('gates dot IX · Epílogo until Fevereiro (VIII), not Madrugada (VII)')`: `getByRole('button', { name: 'IX · Epílogo' })` starts disabled. Entering `madrugada` shows `SALA VII / IX` and the dot **stays disabled**. Entering `fevereiro` shows `SALA VIII / IX` and enables it. `onEnterBack` on `doces` shows `SALA V / IX` and the dot stays enabled. A click scrolls to `#epilogo`.
- `it('keeps every room heading id unique and wired to its own section')`: the same check as Task 1, run against 9 sections, explicitly including `sala-vii-heading` (Madrugada) and `sala-ix-heading` (Epílogo).
- `it('preloads every bundled image, new rooms included')`: `options.imageUrls` contains `ROOM_IMAGES.nightCafe`, `ROOM_IMAGES.stillLifeApples` and every sweet image, and `ALL_PRELOAD_IMAGES.length` is `20` (or `19` under the Noord fallback).
- `it('does not re-render the new rooms on per-frame scroll')`: mock `SalaDoces` and `SalaMadrugada` the same way `SalaIICanalFacades` is mocked, and assert their call counts do not change across progress/backdrop updates.

- [ ] **Step 2: Run the test to see it fail (or pass where the previous tasks already cover it)**

Run: `npx vitest run src/__tests__/App.test.tsx`
Expected: FAIL only on the newly added mocks or assertions until the `vi.mock` entries for `SalaDoces`/`SalaMadrugada` are added. If an assertion fails on behaviour, fix the root cause in the owning module, not in the test.

- [ ] **Step 3: Complete the mocks and fix any integration gaps**

Add the two `vi.mock(...)` passthroughs, and fix anything the new assertions expose.

- [ ] **Step 4: Run the full suite, typecheck and production build**

Run: `npm test && npm run build && ls -lh dist/assets && du -sh dist/images`
Expected: every Vitest suite passes, `tsc --noEmit` exits `0`, and `vite build` emits a clean static `dist/` that includes the 8 (or 7) new WebP files.

- [ ] **Step 5: Final visual walk-through**

On `http://localhost:5179`, walk I → IX at 375px and 1440px. Check:
- every new medallion is sharp and centred inside its circle;
- the Doces selector cycles all five sweets with their golden studies;
- the Madrugada pulse is soft, and stops with `Pausar céu`;
- the sky crossfades red/green → almond → midnight;
- the bicycle rides from start to end without covering the controls;
- dot `IX · Epílogo` unlocks only at Fevereiro;
- there is no horizontal scroll and no console errors.

Report what was seen, or that no browser tooling was available.

- [ ] **Step 6: Code-quality review**

Dispatch the `code-quality-reviewer` subagent on the whole extension diff (`git diff c8e915d..HEAD -- src`). Ask it to recheck all eleven Review Focus items.

- [ ] **Step 7: Commit**

```bash
git add src/__tests__/App.test.tsx
git commit -m "test: verify the nine-room exhibition end to end" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```
