import type { SpringOptions } from './types.js';

export const clamp = (value: number, min: number, max: number): number =>
  value < min ? min : value > max ? max : value;

/**
 * A deterministic second-order spring. The fixed sub-step keeps the feel
 * consistent when a browser drops frames or a test runs at a different FPS.
 */
export function createSpring(options: SpringOptions = {}) {
  let stiffness = options.stiffness ?? 80;
  let damping = options.damping ?? 26;
  let mass = options.mass ?? 1;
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
    setOptions(next: SpringOptions = {}) {
      if (next.stiffness !== undefined) stiffness = next.stiffness;
      if (next.damping !== undefined) damping = next.damping;
      if (next.mass !== undefined) mass = next.mass;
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
