import { useEffect, useRef, useState } from 'react';
import { createScrollSprite, initialState, prefersReducedMotion } from '../core/index.js';
import type { ScrollSpriteOptions, SpriteState } from '../core/index.js';

const stateKeys = Object.keys(initialState) as (keyof SpriteState)[];

export interface ScrollInput {
  reducedMotion?: boolean;
  /** Optional input for a custom scroller or an in-place playground preview. */
  velocity?: (now: number, windowVelocity: number) => number;
}

export function useScrollSprite(options: ScrollSpriteOptions = {}, input: ScrollInput = {}) {
  const [state, setState] = useState<SpriteState>(initialState);
  const optionsRef = useRef(options);
  const inputRef = useRef(input);
  const controllerRef = useRef<ReturnType<typeof createScrollSprite> | null>(null);
  optionsRef.current = options;
  inputRef.current = input;
  const optionsKey = JSON.stringify(options);
  const reducedMotion = input.reducedMotion;

  useEffect(() => {
    controllerRef.current?.setOptions(optionsRef.current);
  }, [optionsKey]);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const controller = controllerRef.current ?? createScrollSprite(optionsRef.current);
    controllerRef.current = controller;
    let frame = 0;
    let published = initialState;
    let previousY = window.scrollY;
    let previousTime = performance.now();

    const frameLoop = (now: number) => {
      const dt = Math.min(0.1, Math.max(0, (now - previousTime) / 1000));
      const y = window.scrollY;
      const velocity = dt > 0 ? (y - previousY) / dt : 0;
      previousY = y;
      previousTime = now;
      // Keep the blink clock and custom input alive without rerendering idle sprites.
      const next = controller.step(dt, inputRef.current.velocity?.(now, velocity) ?? velocity);
      if (stateKeys.some(key => next[key] !== published[key])) {
        published = next;
        setState(next);
      }
      frame = requestAnimationFrame(frameLoop);
    };
    const syncMotion = () => {
      cancelAnimationFrame(frame);
      controller.reset();
      published = initialState;
      setState(initialState);
      if (prefersReducedMotion(reducedMotion, preference)) return;
      previousY = window.scrollY;
      previousTime = performance.now();
      frame = requestAnimationFrame(frameLoop);
    };

    syncMotion();
    if (reducedMotion === undefined) preference.addEventListener('change', syncMotion);
    return () => {
      cancelAnimationFrame(frame);
      preference.removeEventListener('change', syncMotion);
    };
  }, [reducedMotion]);

  return state;
}
