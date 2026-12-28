export interface SpringOptions {
  stiffness?: number;
  damping?: number;
  mass?: number;
  initial?: number;
}

export interface BlinkOptions {
  idleDelay?: number;
  minGap?: number;
  maxGap?: number;
  closeDuration?: number;
  openDuration?: number;
  random?: () => number;
}

export interface ScrollSpriteOptions {
  spring?: SpringOptions;
  accentSpring?: SpringOptions;
  referenceVelocity?: number;
  maxTilt?: number;
  maxSquash?: number;
  shadowStrength?: number;
  blink?: BlinkOptions;
}

export interface SpriteState {
  velocitySignal: number;
  tilt: number;
  bodyVelocity: number;
  squashX: number;
  squashY: number;
  shadowScale: number;
  shadowOpacity: number;
  accessoryRotation: number;
  blinkClosure: number;
  blinkCount: number;
}
