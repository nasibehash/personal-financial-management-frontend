import { Injectable } from '@angular/core';

/** Used until the first server response tells us the real offset: stay safely in the past. */
const UNKNOWN_OFFSET_MARGIN_MS = -60_000;

/**
 * Tracks the difference between the browser clock and the server clock. A device whose clock runs
 * even a few seconds ahead would otherwise send "today" as a moment the API sees as the future.
 */
@Injectable({ providedIn: 'root' })
export class ClockService {
  private offsetMs: number | null = null;

  sync(serverDateHeader: string | null): void {
    if (!serverDateHeader) {
      return;
    }
    const serverTime = Date.parse(serverDateHeader);
    if (Number.isNaN(serverTime)) {
      return;
    }
    this.offsetMs = serverTime - Date.now();
  }

  now(): Date {
    return new Date(Date.now() + (this.offsetMs ?? UNKNOWN_OFFSET_MARGIN_MS));
  }
}
