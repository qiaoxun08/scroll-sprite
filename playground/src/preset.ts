import type { ScrollSpriteOptions } from '../../src/core';
import type { CharacterKind } from '../../src/react';

export function reactExample(character: CharacterKind, options: ScrollSpriteOptions) {
  return `import { ScrollSprite, useScrollSprite } from 'scroll-sprite/react'
import 'scroll-sprite/sprite.css'

const options = ${JSON.stringify(options, null, 2)}

export function Mascot() {
  const state = useScrollSprite(options)
  return <ScrollSprite character="${character}" state={state} />
}`;
}

// A short velocity pulse exercises the same spring as window scrolling.
export function previewVelocity(elapsed: number, speed: 'slow' | 'fast') {
  const duration = speed === 'slow' ? 850 : 265;
  if (elapsed < 0 || elapsed >= duration) return 0;
  return (speed === 'slow' ? 950 : 4800) * Math.sin(Math.PI * elapsed / duration);
}
