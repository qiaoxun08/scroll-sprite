import type { CSSProperties } from 'react';
import { Character, type CharacterKind } from './characters.js';
import type { SpriteState } from '../core/index.js';

export interface ScrollSpriteProps {
  state: SpriteState;
  character?: CharacterKind;
  className?: string;
}

export function ScrollSprite({ state, character = 'slime', className }: ScrollSpriteProps) {
  const style = {
    '--sprite-tilt': `${state.tilt.toFixed(3)}deg`,
    '--sprite-tilt-velocity': `${state.bodyVelocity.toFixed(3)}deg/s`,
    '--sprite-scale-x': state.squashX.toFixed(4),
    '--sprite-scale-y': state.squashY.toFixed(4),
    '--sprite-shadow-scale': state.shadowScale.toFixed(4),
    '--sprite-shadow-opacity': state.shadowOpacity.toFixed(4),
    '--sprite-accessory-rotation': `${state.accessoryRotation.toFixed(3)}deg`,
  } as CSSProperties;

  return (
    <div className={`scroll-sprite ${className ?? ''}`} style={style} aria-label="Scroll-reactive character">
      <div className="scroll-sprite__shadow" />
      <div className="scroll-sprite__body">
        <Character kind={character} closure={state.blinkClosure} />
      </div>
    </div>
  );
}
