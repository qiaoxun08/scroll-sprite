import { clamp } from './spring.js';

function finite(value: number, name: string): number {
  if (!Number.isFinite(value)) throw new TypeError(`${name} must be a finite number.`);
  return value;
}

function positive(value: number, name: string): number {
  const number = finite(value, name);
  if (number <= 0) throw new RangeError(`${name} must be greater than 0.`);
  return number;
}

export const normalizeVelocity = (pixelsPerSecond: number, reference = 2600): number => {
  const divisor = positive(reference, 'reference velocity');
  return clamp((Number.isFinite(pixelsPerSecond) ? pixelsPerSecond : 0) / divisor, -1, 1);
};

export const tiltFromSpeed = (signal: number, max = 1.2): number => {
  const bound = positive(max, 'max tilt');
  return clamp(finite(signal, 'signal') * bound, -bound, bound);
};

export function squashFromSpeed(signal: number, max = 0.012) {
  const strength = positive(max, 'max squash');
  const amount = clamp(Math.abs(finite(signal, 'signal')) * strength, 0, strength);
  return {
    x: 1 + amount,
    y: 1 / (1 + amount),
  };
}

export function shadowFromSpeed(signal: number, strength = 0.18) {
  const opacityStrength = clamp(finite(strength, 'shadow strength'), 0, 1);
  const amount = clamp(Math.abs(finite(signal, 'signal')), 0, 1);
  return {
    scaleX: 1 - 0.05 * amount,
    opacity: 1 - opacityStrength * amount,
  };
}
