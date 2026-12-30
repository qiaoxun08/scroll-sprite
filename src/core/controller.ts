import { createBlinker } from './blink.js';
import { normalizeVelocity, shadowFromSpeed, squashFromSpeed, tiltFromSpeed } from './motion.js';
import { createSpring, clamp } from './spring.js';
import type { ScrollSpriteOptions, SpriteState } from './types.js';

function validateFinite(value: number, name: string): number {
  if (!Number.isFinite(value)) throw new TypeError(`${name} must be a finite number.`);
  return value;
}

function validatePositive(value: number, name: string): number {
  const number = validateFinite(value, name);
  if (number <= 0) throw new RangeError(`${name} must be greater than 0.`);
  return number;
}

export const initialState: SpriteState = Object.freeze({
  velocitySignal: 0,
  tilt: 0,
  bodyVelocity: 0,
  squashX: 1,
  squashY: 1,
  shadowScale: 1,
  shadowOpacity: 1,
  accessoryRotation: 0,
  blinkClosure: 0,
  blinkCount: 0,
});

/**
 * Coordinates the pure motion primitives into one frame-by-frame state.
 * It deliberately does not own a clock or DOM; callers pass dt and velocity.
 */
export function createScrollSprite(options: ScrollSpriteOptions = {}) {
  let referenceVelocity = validatePositive(options.referenceVelocity ?? 2600, 'referenceVelocity');
  let maxTilt = validatePositive(options.maxTilt ?? 1.2, 'maxTilt');
  let maxSquash = validatePositive(options.maxSquash ?? 0.012, 'maxSquash');
  let shadowStrength = clamp(validateFinite(options.shadowStrength ?? 0.18, 'shadowStrength'), 0, 1);
  const bodySpring = createSpring(options.spring);
  const accentSpring = createSpring(options.accentSpring ?? { stiffness: 40, damping: 14, mass: 1 });
  const blinker = createBlinker(options.blink);
  let state = Object.freeze({ ...initialState });

  const frozenState = () => Object.freeze({ ...state });

  const snapshot = (signal: number): SpriteState => Object.freeze({
    velocitySignal: signal,
    tilt: bodySpring.value,
    bodyVelocity: bodySpring.velocity,
    squashX: squashFromSpeed(bodySpring.value / Math.max(maxTilt, 0.001), maxSquash).x,
    squashY: squashFromSpeed(bodySpring.value / Math.max(maxTilt, 0.001), maxSquash).y,
    shadowScale: shadowFromSpeed(signal, shadowStrength).scaleX,
    shadowOpacity: shadowFromSpeed(signal, shadowStrength).opacity,
    accessoryRotation: accentSpring.value,
    blinkClosure: blinker.closure,
    blinkCount: blinker.count,
  });

  return {
    get state() {
      return frozenState();
    },
    setOptions(next: ScrollSpriteOptions = {}) {
      if (next.referenceVelocity !== undefined) referenceVelocity = validatePositive(next.referenceVelocity, 'referenceVelocity');
      if (next.maxTilt !== undefined) maxTilt = validatePositive(next.maxTilt, 'maxTilt');
      if (next.maxSquash !== undefined) maxSquash = validatePositive(next.maxSquash, 'maxSquash');
      if (next.shadowStrength !== undefined) shadowStrength = clamp(validateFinite(next.shadowStrength, 'shadowStrength'), 0, 1);
      bodySpring.setOptions(next.spring);
      accentSpring.setOptions(next.accentSpring ?? { stiffness: 40, damping: 14, mass: 1 });
      state = snapshot(state.velocitySignal);
      return frozenState();
    },
    reset() {
      bodySpring.reset();
      accentSpring.reset();
      blinker.reset();
      state = Object.freeze({ ...initialState });
    },
    step(dt: number, scrollVelocity: number): SpriteState {
      const signal = normalizeVelocity(scrollVelocity, referenceVelocity);
      const tiltTarget = tiltFromSpeed(signal, maxTilt);
      bodySpring.step(dt, tiltTarget);
      accentSpring.step(dt, tiltTarget * 1.6);
      blinker.update(dt, Math.abs(scrollVelocity) > 0.5);
      state = snapshot(signal);
      return frozenState();
    },
  };
}
