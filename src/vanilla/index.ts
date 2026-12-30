import {
  createScrollSprite,
  prefersReducedMotion,
  type MotionPreference,
  type ScrollSpriteOptions,
  type SpriteState,
} from '../core/index.js';

export interface VanillaSpriteHandle {
  destroy(): void;
  getState(): SpriteState;
  setOptions(next: ScrollSpriteOptions): void;
}

/**
 * Minimal DOM adapter. It writes CSS variables and never owns any visual asset,
 * so an application can bring its own SVG/Canvas character.
 */
export function mountScrollSprite(
  element: HTMLElement,
  options: ScrollSpriteOptions = {},
): VanillaSpriteHandle {
  const controller = createScrollSprite(options);
  let frame = 0;
  let previousY = window.scrollY;
  let previousTime = performance.now();
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');

  const render = (state: SpriteState) => {
    element.style.setProperty('--sprite-tilt', `${state.tilt.toFixed(3)}deg`);
    element.style.setProperty('--sprite-tilt-velocity', `${state.bodyVelocity.toFixed(3)}deg/s`);
    element.style.setProperty('--sprite-scale-x', state.squashX.toFixed(4));
    element.style.setProperty('--sprite-scale-y', state.squashY.toFixed(4));
    element.style.setProperty('--sprite-shadow-scale', state.shadowScale.toFixed(4));
    element.style.setProperty('--sprite-shadow-opacity', state.shadowOpacity.toFixed(4));
    element.style.setProperty('--sprite-accessory-rotation', `${state.accessoryRotation.toFixed(3)}deg`);
    element.style.setProperty('--sprite-blink', state.blinkClosure.toFixed(4));
  };

  const loop = (now: number) => {
    const dt = Math.min(0.1, Math.max(0, (now - previousTime) / 1000));
    const y = window.scrollY;
    render(controller.step(dt, dt > 0 ? (y - previousY) / dt : 0));
    previousY = y;
    previousTime = now;
    frame = requestAnimationFrame(loop);
  };

  const syncMotion = () => {
    cancelAnimationFrame(frame);
    controller.reset();
    render(controller.state);
    if (prefersReducedMotion(undefined, preference as MotionPreference)) return;
    previousY = window.scrollY;
    previousTime = performance.now();
    frame = requestAnimationFrame(loop);
  };

  syncMotion();
  preference.addEventListener('change', syncMotion);
  return {
    destroy() {
      cancelAnimationFrame(frame);
      preference.removeEventListener('change', syncMotion);
    },
    getState() {
      return controller.state;
    },
    setOptions(next: ScrollSpriteOptions) {
      render(controller.setOptions(next));
    },
  };
}
