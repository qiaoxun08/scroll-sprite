import { createBlinker } from './blink.js';
import { normalizeVelocity, shadowFromSpeed, squashFromSpeed, tiltFromSpeed } from './motion.js';
import { createSpring } from './spring.js';
import type { ScrollSpriteOptions, SpriteState } from './types.js';

export const initialState: SpriteState = {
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
};

/**
 * Coordinates the pure motion primitives into one frame-by-frame state.
 * It deliberately does not own a clock or DOM; callers pass dt and velocity.
 */
export function createScrollSprite(options: ScrollSpriteOptions = {}) {
  let referenceVelocity = options.referenceVelocity ?? 2600;
  let maxTilt = options.maxTilt ?? 1.2;
  let maxSquash = options.maxSquash ?? 0.012;
  let shadowStrength = options.shadowStrength ?? 0.18;
  const bodySpring = createSpring(options.spring);
  const accentSpring = createSpring(options.accentSpring ?? { stiffness: 40, damping: 14, mass: 1 });
  const blinker = createBlinker(options.blink);
  let state = { ...initialState };

  const snapshot = (signal: number): SpriteState => ({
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
      return state;
    },
    setOptions(next: ScrollSpriteOptions = {}) {
      if (next.referenceVelocity !== undefined) referenceVelocity = next.referenceVelocity;
      if (next.maxTilt !== undefined) maxTilt = next.maxTilt;
      if (next.maxSquash !== undefined) maxSquash = next.maxSquash;
      if (next.shadowStrength !== undefined) shadowStrength = next.shadowStrength;
      bodySpring.setOptions(next.spring);
      accentSpring.setOptions(next.accentSpring ?? { stiffness: 40, damping: 14, mass: 1 });
      state = snapshot(state.velocitySignal);
      return state;
    },
    reset() {
      bodySpring.reset();
      accentSpring.reset();
      blinker.reset();
      state = { ...initialState };
    },
    step(dt: number, scrollVelocity: number): SpriteState {
      const signal = normalizeVelocity(scrollVelocity, referenceVelocity);
      const tiltTarget = tiltFromSpeed(signal, maxTilt);
      bodySpring.step(dt, tiltTarget);
      accentSpring.step(dt, tiltTarget * 1.6);
      blinker.update(dt, Math.abs(scrollVelocity) > 0.5);
      state = snapshot(signal);
      return state;
    },
  };
}
