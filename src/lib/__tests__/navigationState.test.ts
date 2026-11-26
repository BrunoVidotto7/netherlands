import { describe, expect, it } from 'vitest';
import { canJumpToRoom, shouldUnlockEpilogue } from '../navigationState';
import type { RoomId } from '../../content/rooms';

describe('navigationState', () => {
  describe('shouldUnlockEpilogue', () => {
    it('keeps epilogue locked across rooms 1 through 5 when not yet unlocked', () => {
      const earlyRooms: RoomId[] = [1, 2, 3, 4, 5];
      for (const room of earlyRooms) {
        expect(shouldUnlockEpilogue(room, false)).toBe(false);
      }
    });

    it('unlocks epilogue once scroll reaches room 6 or room 7', () => {
      expect(shouldUnlockEpilogue(6, false)).toBe(true);
      expect(shouldUnlockEpilogue(7, false)).toBe(true);
    });

    it('remains sticky once already unlocked even when scrolling back to earlier rooms', () => {
      const earlyRooms: RoomId[] = [1, 2, 3, 4, 5];
      for (const room of earlyRooms) {
        expect(shouldUnlockEpilogue(room, true)).toBe(true);
      }
    });
  });

  describe('canJumpToRoom', () => {
    it('allows jumping freely to rooms 1 through 6 when epilogue is locked', () => {
      const openRooms: RoomId[] = [1, 2, 3, 4, 5, 6];
      for (const room of openRooms) {
        expect(canJumpToRoom(room, false)).toBe(true);
      }
    });

    it('blocks jumping to room 7 while epilogue is locked', () => {
      expect(canJumpToRoom(7, false)).toBe(false);
    });

    it('allows jumping to room 7 once epilogue is unlocked', () => {
      expect(canJumpToRoom(7, true)).toBe(true);
    });
  });
});
