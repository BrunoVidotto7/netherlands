import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ALL_PRELOAD_IMAGES, EPILOGUE_ROOM, ROOM_IMAGES, ROOMS, getRoom, toRoman, type RoomImageKey } from '../rooms';
import { PERSONAL_CONFIG } from '../personal';
import { VAN_GOGH_LETTERS } from '../vanGoghLetters';

describe('content configuration and bundled local assets', () => {
  it('converts positions to Roman numerals', () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12].map(toRoman)).toEqual(
      ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XII'],
    );
  });

  it('keeps the approved room order and derives unique numbering from position', () => {
    expect(ROOMS.map((room) => room.slug)).toEqual([
      'abertura', 'fachadas', 'pontes', 'casa', 'comidas', 'noites', 'madrugada', 'fevereiro', 'epilogo',
    ]);
    ROOMS.forEach((room, index) => {
      expect(room.id).toBe(index + 1);
      expect(room.roman).toBe(toRoman(index + 1));
      expect(room.navLabel.startsWith(`${room.roman} · `)).toBe(true);
    });
    expect(new Set(ROOMS.map((room) => room.slug)).size).toBe(ROOMS.length);
  });

  it('pins the approved nine-room numbering', () => {
    expect(ROOMS.map((room) => room.navLabel)).toEqual([
      'I · Abertura', 'II · Fachadas', 'III · Pontes', 'IV · A Casa', 'V · Comidas',
      'VI · Noites', 'VII · Madrugada', 'VIII · Fevereiro', 'IX · Epílogo',
    ]);
  });

  it('looks rooms up by slug and keeps the last room spoiler-safe', () => {
    expect(EPILOGUE_ROOM).toBe(ROOMS.at(-1));
    expect(EPILOGUE_ROOM.slug).toBe('epilogo');
    expect(EPILOGUE_ROOM.navLabel).toBe(`${EPILOGUE_ROOM.roman} · Epílogo`);
    expect(EPILOGUE_ROOM.navLabel.toLowerCase()).not.toContain('zamel');
    expect(getRoom('fevereiro').slug).toBe('fevereiro');
    expect(() => getRoom('nope' as never)).toThrow(/nope/);
  });

  it('keeps the reveal copy consistent with the number of preceding rooms', () => {
    const words: Record<number, string> = { 6: 'seis', 7: 'sete', 8: 'oito', 9: 'nove', 10: 'dez' };
    expect(PERSONAL_CONFIG.revealParagraphs.join(' ')).toContain(`durante ${words[ROOMS.length - 1]} salas`);
  });

  it('contains Bruno and Zamel move-in values verbatim', () => {
    expect(PERSONAL_CONFIG.residents).toBe('Bruno & Zamel');
    expect(PERSONAL_CONFIG.senderName).toBe('Bruno Vidotto');
    expect(PERSONAL_CONFIG.startDate).toBe('Final de Fevereiro');
    expect(PERSONAL_CONFIG.destination).toBe('Países Baixos');
    expect(PERSONAL_CONFIG.inviteQuestion).toBe('Você aceita morar comigo na Holanda?');
    expect(PERSONAL_CONFIG.projectTitle).toBe('HOLANDA · NOSSA CASA');
    expect(PERSONAL_CONFIG.closingQuote).toMatch(/— e no final de fevereiro ele começa em outro continente\.$/);
    expect(PERSONAL_CONFIG.dodgeFootnotes.length).toBeGreaterThanOrEqual(7);
    expect(PERSONAL_CONFIG.approvalStampLabel).toBe('MUDANÇA APROVADA');
  });

  it('speaks of Holanda and the end of February throughout the finale', () => {
    const finale = [
      ...Object.values(PERSONAL_CONFIG).flat(),
      EPILOGUE_ROOM.subtitle,
      EPILOGUE_ROOM.coordinates,
      EPILOGUE_ROOM.prose,
    ].join(' ');
    expect(finale).not.toMatch(/amsterdam|in[ií]cio de fevereiro/i);
    expect(EPILOGUE_ROOM.subtitle).toBe('Holanda · Final de Fevereiro');
  });

  it('sets the Sob o Céu em Espiral page title and SVG favicon', () => {
    const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8');
    expect(html).toContain('<title>Sob o Céu em Espiral</title>');
    expect(html).toContain('<link rel="icon" type="image/svg+xml" href="/favicon.svg" />');
    const favicon = readFileSync(resolve(process.cwd(), 'public/favicon.svg'), 'utf8');
    expect(favicon.trimStart().startsWith('<svg')).toBe(true);
  });

  it('defines 4 authentic Van Gogh letter excerpts with Portuguese translations', () => {
    expect(VAN_GOGH_LETTERS).toHaveLength(4);
    for (const letter of VAN_GOGH_LETTERS) {
      expect(letter.originalText.trim().length).toBeGreaterThan(20);
      expect(letter.ptTranslation.trim().length).toBeGreaterThan(20);
      expect(letter.citation.trim().length).toBeGreaterThan(5);
    }
  });

  it('resolves all preloaded local WebP images in public/images/', () => {
    expect(ALL_PRELOAD_IMAGES).toHaveLength(25);
    for (const url of ALL_PRELOAD_IMAGES) {
      expect(url.startsWith('/images/')).toBe(true);
      expect(url.endsWith('.webp')).toBe(true);
      const diskPath = resolve(process.cwd(), 'public', url.slice(1));
      expect(existsSync(diskPath), `missing ${diskPath}`).toBe(true);
      expect(statSync(diskPath).size).toBeGreaterThan(15_000);
    }
  });

  it('bundles square extension images between 1000 and 1600 pixels', () => {
    const keys = [
      'stillLifeApples', 'nightCafe', 'foodStroopwafel', 'foodPoffertjes', 'foodAppeltaart',
      'foodTompouce', 'foodFriet', 'amsterdamRedLightNight',
    ] as const satisfies readonly RoomImageKey[];
    for (const key of keys) {
      const size = readWebpSize(readFileSync(resolve(process.cwd(), 'public', ROOM_IMAGES[key].slice(1))));
      expect(size.width, key).toBe(size.height);
      expect(size.width, key).toBeGreaterThanOrEqual(1000);
      expect(size.width, key).toBeLessThanOrEqual(1600);
    }
  });
});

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
