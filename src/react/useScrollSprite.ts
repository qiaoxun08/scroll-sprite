import { useEffect, useRef, useState } from 'react';
import { createScrollSprite, initialState } from '../core/index.js';
import type { ScrollSpriteOptions, SpriteState } from '../core/index.js';

/**
 * Tracks window scroll velocity and feeds the pure controller once per frame.
 * The component tree only receives state; the math remains framework-agnostic.
 */
export function useScrollSprite(options: ScrollSpriteOptions = {}) {
  const [state, setState] = useState<SpriteState>(initialState);
  const optionsRef = useRef(options);
  optionsRef.current = options;
  const optionsKey = JSON.stringify(options);

  useEffect(() => {
    const controller = createScrollSprite(optionsRef.current);
    let frame = 0;
    let previousY = window.scrollY;
    let previousTime = performance.now();

    const frameLoop = (now: number) => {
      const dt = Math.min(0.1, Math.max(0, (now - previousTime) / 1000));
      const currentY = window.scrollY;
      const velocity = dt > 0 ? (currentY - previousY) / dt : 0;
      previousY = currentY;
      previousTime = now;
      setState(controller.step(dt, velocity));
      frame = requestAnimationFrame(frameLoop);
    };

    frame = requestAnimationFrame(frameLoop);
    return () => cancelAnimationFrame(frame);
  }, [optionsKey]);

  return state;
}
