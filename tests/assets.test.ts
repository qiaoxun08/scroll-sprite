import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = resolve(import.meta.dirname, '..');

describe('original character assets', () => {
  it.each(['slime.svg', 'blocky.svg', 'ghost.svg'])('%s is standalone SVG art', (name) => {
    const svg = readFileSync(resolve(root, 'assets/characters', name), 'utf8');
    expect(svg).toContain('<svg');
    expect(svg).toContain('viewBox="0 0 220 240"');
    expect(svg).not.toContain('<image');
    expect(svg).not.toContain('<script');
    expect(svg).not.toMatch(/(?:href|xlink:href)=["']https?:\/\//);
  });
});
