import { EPILOGUE_ROOM, getRoom, type RoomId, type RoomSlug } from '../content/rooms';

export const EPILOGUE_UNLOCK_SLUG: RoomSlug = 'fevereiro';

/**
 * Reaching Fevereiro unlocks the final room permanently for this visit.
 */
export function shouldUnlockEpilogue(activeRoom: RoomId, alreadyUnlocked: boolean): boolean {
  return alreadyUnlocked || activeRoom >= getRoom(EPILOGUE_UNLOCK_SLUG).id;
}

/**
 * Only the final room is gated.
 */
export function canJumpToRoom(target: RoomId, epilogueUnlocked: boolean): boolean {
  if (target < EPILOGUE_ROOM.id) {
    return true;
  }

  return epilogueUnlocked;
}
