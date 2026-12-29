import { describe, expect, it } from 'vitest';
import { previewVelocity, reactExample } from '../playground/src/preset';
import { createScrollSprite } from '../src/core';
import { transpileModule, JsxEmit } from 'typescript';

describe('playground handoff', () => {
  it('exports parseable JSX with the selected character and spring', () => {
    const source = reactExample('ghost', { spring: { damping: 8, mass: 1.2 }, maxTilt: 7 });
    expect(source).toContain('character="ghost"');
    expect(source).toContain('"damping": 8');
    const jsx = transpileModule(source, { fileName: 'Mascot.tsx', reportDiagnostics: true, compilerOptions: { jsx: JsxEmit.ReactJSX } });
    expect(jsx.diagnostics).toEqual([]);
  });
  it('stops injecting input but lets the spring settle', () => {
    const sprite = createScrollSprite();
    for (let i = 0; i < 16; i++) sprite.step(1 / 60, previewVelocity(1000 * i / 60, 'fast'));
    expect(Math.abs(sprite.state.tilt)).toBeGreaterThan(0);
    expect(previewVelocity(300, 'fast')).toBe(0);
    expect(previewVelocity(300, 'slow')).toBeGreaterThan(0);
    expect(previewVelocity(900, 'slow')).toBe(0);
  });
});
