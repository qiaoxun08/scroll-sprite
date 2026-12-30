export interface MotionPreference {
  matches: boolean;
}

export function prefersReducedMotion(
  override?: boolean,
  preference: MotionPreference = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)') ?? { matches: false },
): boolean {
  return override ?? preference.matches;
}
