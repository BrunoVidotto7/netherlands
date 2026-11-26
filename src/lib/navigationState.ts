import type { RoomId } from '../content/rooms';

const EPILOGUE_UNLOCK_ROOM: RoomId = 6;
const EPILOGUE_ROOM: RoomId = 7;

/**
 * Unlocks Sala VII once the scroll reaches Sala VI or VII and stays unlocked thereafter.
 */
export function shouldUnlockEpilogue(activeRoom: RoomId, alreadyUnlocked: boolean): boolean {
  return alreadyUnlocked || activeRoom >= EPILOGUE_UNLOCK_ROOM;
}

/**
 * Permits free navigation across Salas I–VI and gates Sala VII until unlocked.
 */
export function canJumpToRoom(target: RoomId, epilogueUnlocked: boolean): boolean {
  if (target < EPILOGUE_ROOM) {
    return true;
  }

  return epilogueUnlocked;
}
