import type { SpringOptions } from './types.js';

export const clamp = (value: number, min: number, max: number): number =>
  value < min ? min : value > max ? max : value;

function finiteNumber(value: number, name: string): number {
  if (!Number.isFinite(value)) throw new TypeError(`${name} must be a finite number.`);
  return value;
}

function nonNegative(value: number, name: string): number {
  const number = finiteNumber(value, name);
  if (number < 0) throw new RangeError(`${name} must be greater than or equal to 0.`);
  return number;
}

function validateSpringOptions(options: SpringOptions): Required<SpringOptions> {
  return {
    stiffness: nonNegative(options.stiffness ?? 80, 'stiffness'),
    damping: nonNegative(options.damping ?? 26, 'damping'),
    mass: (() => {
      const mass = finiteNumber(options.mass ?? 1, 'mass');
      if (mass <= 0) throw new RangeError('mass must be greater than 0.');
      return mass;
    })(),
    initial: finiteNumber(options.initial ?? 0, 'initial'),
  };
}

/**
 * A deterministic second-order spring. The fixed sub-step keeps the feel
 * consistent when a browser drops frames or a test runs at a different FPS.
 */
export function createSpring(options: SpringOptions = {}) {
  let { stiffness, damping, mass, initial } = validateSpringOptions(options);
  const subStep = 1 / 240;
  let value = initial;
  let velocity = 0;

  return {
    get value() {
      return value;
    },
    get velocity() {
      return velocity;
    },
    setOptions(next: SpringOptions = {}) {
      const validated = validateSpringOptions({
        stiffness: next.stiffness ?? stiffness,
        damping: next.damping ?? damping,
        mass: next.mass ?? mass,
        initial: next.initial ?? value,
      });
      stiffness = validated.stiffness;
      damping = validated.damping;
      mass = validated.mass;
    },
    reset(next = 0) {
      value = finiteNumber(next, 'reset value');
      velocity = 0;
    },
    step(dt: number, target: number) {
      let remaining = clamp(finiteNumber(dt, 'dt'), 0, 0.1);
      const destination = finiteNumber(target, 'target');
      while (remaining > 0) {
        const step = Math.min(subStep, remaining);
        const acceleration = (-stiffness * (value - destination) - damping * velocity) / mass;
        velocity += acceleration * step;
        value += velocity * step;
        remaining -= step;
      }
      return value;
    },
  };
}
