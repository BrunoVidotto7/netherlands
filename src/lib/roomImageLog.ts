import type { SyntheticEvent } from 'react';
import type { RoomSlug } from '../content/rooms';

/** onErrorCapture handler that reports a broken room image once, with its cause. */
export function reportRoomImageFailure(room: RoomSlug) {
  return (event: SyntheticEvent): void => {
    if (event.target instanceof HTMLImageElement) {
      console.warn({ event: 'room_image', outcome: 'failure', room, cause: 'image_load',
        asset: event.target.getAttribute('src') });
    }
  };
}
