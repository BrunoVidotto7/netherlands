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
