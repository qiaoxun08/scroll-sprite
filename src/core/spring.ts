import type { SpringOptions } from './types.js';

export const clamp = (value: number, min: number, max: number): number =>
  value < min ? min : value > max ? max : value;

/**
 * A deterministic second-order spring. The fixed sub-step keeps the feel
 * consistent when a browser drops frames or a test runs at a different FPS.
 */
export function createSpring(options: SpringOptions = {}) {
  const stiffness = options.stiffness ?? 80;
  const damping = options.damping ?? 26;
  const mass = options.mass ?? 1;
  const subStep = 1 / 240;
  let value = options.initial ?? 0;
  let velocity = 0;

  return {
    get value() {
      return value;
    },
    get velocity() {
      return velocity;
    },
    reset(next = 0) {
      value = next;
      velocity = 0;
    },
    step(dt: number, target: number) {
      let remaining = clamp(Number.isFinite(dt) ? dt : 0, 0, 0.1);
      while (remaining > 0) {
        const step = Math.min(subStep, remaining);
        const acceleration = (-stiffness * (value - target) - damping * velocity) / mass;
        velocity += acceleration * step;
        value += velocity * step;
        remaining -= step;
      }
      return value;
    },
  };
}
