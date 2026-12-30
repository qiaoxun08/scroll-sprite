export { createBlinker } from './blink.js';
export { createScrollSprite, initialState } from './controller.js';
export { normalizeVelocity, shadowFromSpeed, squashFromSpeed, tiltFromSpeed } from './motion.js';
export { prefersReducedMotion } from './reduced-motion.js';
export { clamp, createSpring } from './spring.js';
export type { BlinkEvent } from './blink.js';
export type { MotionPreference } from './reduced-motion.js';
export type {
  BlinkOptions,
  ScrollSpriteOptions,
  SpriteState,
  SpringOptions,
} from './types.js';
