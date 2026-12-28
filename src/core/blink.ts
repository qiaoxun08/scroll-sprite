import { clamp } from './spring.js';
import type { BlinkOptions } from './types.js';

export interface BlinkEvent {
  closed: boolean;
  opened: boolean;
}

/**
 * The blink timer is intentionally input-driven: scrolling cancels a blink and
 * the sprite only starts a new blink after a quiet pause.
 */
export function createBlinker(options: BlinkOptions = {}) {
  const idleDelay = options.idleDelay ?? 2;
  const minGap = options.minGap ?? 3;
  const maxGap = options.maxGap ?? 7;
  const closeDuration = options.closeDuration ?? 0.11;
  const openDuration = options.openDuration ?? 0.09;
  const random = options.random ?? Math.random;
  let idleTime = 0;
  let countdown = minGap + random() * Math.max(0, maxGap - minGap);
  let phase: 'idle' | 'closing' | 'opening' = 'idle';
  let phaseTime = 0;
  let closure = 0;
  let blinkCount = 0;

  return {
    get closure() {
      return closure;
    },
    get count() {
      return blinkCount;
    },
    reset() {
      idleTime = 0;
      countdown = minGap + random() * Math.max(0, maxGap - minGap);
      phase = 'idle';
      phaseTime = 0;
      closure = 0;
      blinkCount = 0;
    },
    update(dt: number, scrolling: boolean): BlinkEvent {
      const delta = clamp(Number.isFinite(dt) ? dt : 0, 0, 0.1);
      const events = { closed: false, opened: false };

      if (scrolling) {
        idleTime = 0;
        if (phase !== 'idle') {
          if (phase === 'closing') blinkCount += 1;
          phase = 'idle';
          phaseTime = 0;
          closure = 0;
          events.opened = true;
        }
        return events;
      }

      idleTime += delta;
      if (phase === 'idle') {
        if (idleTime < idleDelay) return events;
        countdown -= delta;
        if (countdown <= 0) {
          phase = 'closing';
          phaseTime = 0;
          blinkCount += 1;
          events.closed = true;
        }
      } else if (phase === 'closing') {
        phaseTime += delta;
        closure = clamp(phaseTime / closeDuration, 0, 1);
        if (phaseTime >= closeDuration) {
          phase = 'opening';
          phaseTime = 0;
        }
      } else {
        phaseTime += delta;
        closure = clamp(1 - phaseTime / openDuration, 0, 1);
        if (phaseTime >= openDuration) {
          phase = 'idle';
          phaseTime = 0;
          closure = 0;
          events.opened = true;
          countdown = minGap + random() * Math.max(0, maxGap - minGap);
          idleTime = 0;
        }
      }
      return events;
    },
  };
}
