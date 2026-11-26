import { describe, expect, it } from 'vitest';
import { EPILOGUE_ROOM, ROOMS, getRoom } from '../../content/rooms';
import { EPILOGUE_UNLOCK_SLUG, canJumpToRoom, shouldUnlockEpilogue } from '../navigationState';

describe('navigationState', () => {
  it('unlocks at Fevereiro immediately before the last room', () => {
    expect(EPILOGUE_UNLOCK_SLUG).toBe('fevereiro');
    expect(EPILOGUE_ROOM.id - getRoom(EPILOGUE_UNLOCK_SLUG).id).toBe(1);
  });

  it('keeps every preceding room locked, then stays unlocked after Fevereiro', () => {
    const unlockId = getRoom(EPILOGUE_UNLOCK_SLUG).id;
    for (const room of ROOMS.filter((room) => room.id < unlockId)) {
      expect(shouldUnlockEpilogue(room.id, false)).toBe(false);
      expect(shouldUnlockEpilogue(room.id, true)).toBe(true);
    }
    expect(shouldUnlockEpilogue(unlockId, false)).toBe(true);
    expect(shouldUnlockEpilogue(EPILOGUE_ROOM.id, false)).toBe(true);
  });

  it('never unlocks at Madrugada, the room right before Fevereiro', () => {
    expect(getRoom('madrugada').id).toBe(getRoom(EPILOGUE_UNLOCK_SLUG).id - 1);
    expect(shouldUnlockEpilogue(getRoom('madrugada').id, false)).toBe(false);
  });

  it('gates only the epilogue', () => {
    for (const room of ROOMS.slice(0, -1)) {
      expect(canJumpToRoom(room.id, false)).toBe(true);
    }
    expect(canJumpToRoom(EPILOGUE_ROOM.id, false)).toBe(false);
    expect(canJumpToRoom(EPILOGUE_ROOM.id, true)).toBe(true);
  });
});
