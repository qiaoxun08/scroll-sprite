import { clamp } from './spring.js';

export const normalizeVelocity = (pixelsPerSecond: number, reference = 2600): number =>
  clamp((Number.isFinite(pixelsPerSecond) ? pixelsPerSecond : 0) / reference, -1, 1);

export const tiltFromSpeed = (signal: number, max = 1.2): number =>
  clamp(signal * max, -max, max);

export function squashFromSpeed(signal: number, max = 0.012) {
  const amount = clamp(Math.abs(signal) * max, 0, max);
  return {
    x: 1 + amount,
    y: 1 / (1 + amount),
  };
}

export function shadowFromSpeed(signal: number, strength = 0.18) {
  const amount = clamp(Math.abs(signal), 0, 1);
  return {
    scaleX: 1 - 0.05 * amount,
    opacity: 1 - strength * amount,
  };
}
