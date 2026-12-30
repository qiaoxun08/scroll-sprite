import { describe, expect, it } from 'vitest';
import {
  clamp,
  createBlinker,
  createScrollSprite,
  createSpring,
  normalizeVelocity,
  prefersReducedMotion,
  shadowFromSpeed,
  squashFromSpeed,
  tiltFromSpeed,
} from '../src/core';

describe('motion primitives', () => {
  it('clamps values without throwing on non-finite input', () => {
    expect(clamp(2, 0, 1)).toBe(1);
    expect(normalizeVelocity(Number.NaN)).toBe(0);
    expect(normalizeVelocity(5200, 2600)).toBe(1);
    expect(normalizeVelocity(-5200, 2600)).toBe(-1);
  });

  it('settles a spring toward its target', () => {
    const spring = createSpring({ stiffness: 80, damping: 26, mass: 1 });
    for (let i = 0; i < 120; i += 1) spring.step(1 / 60, 1);
    expect(spring.value).toBeCloseTo(1, 2);
    expect(Math.abs(spring.velocity)).toBeLessThan(0.02);
  });

  it('uses fixed sub-steps so frame rate does not change the result much', () => {
    const fast = createSpring({ stiffness: 80, damping: 26, mass: 1 });
    const slow = createSpring({ stiffness: 80, damping: 26, mass: 1 });
    for (let i = 0; i < 60; i += 1) fast.step(1 / 60, 1);
    for (let i = 0; i < 15; i += 1) slow.step(1 / 15, 1);
    expect(Math.abs(fast.value - slow.value)).toBeLessThan(0.01);
  });

  it('keeps squash bounded and area-preserving', () => {
    const squash = squashFromSpeed(1, 0.012);
    expect(squash.x).toBeGreaterThan(1);
    expect(squash.y).toBeLessThan(1);
    expect(squash.x * squash.y).toBeCloseTo(1, 5);
    expect(squashFromSpeed(99, 0.012).x).toBeCloseTo(1.012, 5);
    expect(tiltFromSpeed(99, 1.2)).toBe(1.2);
    expect(shadowFromSpeed(1, 0.18).opacity).toBeCloseTo(0.82, 5);
  });
  it('updates spring options mid-motion without resetting value or velocity', () => {
    const spring = createSpring({ stiffness: 80, damping: 26, mass: 1 });
    for (let i = 0; i < 20; i += 1) spring.step(1 / 60, 1);
    const valueBefore = spring.value;
    const velocityBefore = spring.velocity;
    expect(valueBefore).toBeGreaterThan(0.1);
    expect(Math.abs(velocityBefore)).toBeGreaterThan(0.01);

    spring.setOptions({ damping: 8 });
    expect(spring.value).toBe(valueBefore);
    expect(spring.velocity).toBe(velocityBefore);

    for (let i = 0; i < 180; i += 1) spring.step(1 / 60, 1);
    expect(spring.value).toBeCloseTo(1, 2);
    expect(Math.abs(spring.velocity)).toBeLessThan(0.05);
  });
});

describe('parameter validation and encapsulation', () => {
  it('rejects invalid spring and motion parameters', () => {
    expect(() => createSpring({ mass: 0 })).toThrow(/mass/);
    expect(() => createSpring({ stiffness: Number.NaN })).toThrow(/finite/);
    expect(() => normalizeVelocity(1, 0)).toThrow(/reference velocity/);
    expect(() => shadowFromSpeed(1, Number.POSITIVE_INFINITY)).toThrow(/finite/);
    expect(shadowFromSpeed(1, 2).opacity).toBe(0);
    expect(() => createBlinker({ closeDuration: 0 })).toThrow(/closeDuration/);
    expect(() => createBlinker({ minGap: 2, maxGap: 1 })).toThrow(/maxGap/);
  });

  it('returns frozen state snapshots without exposing controller internals', () => {
    const sprite = createScrollSprite();
    const state = sprite.state;
    expect(Object.isFrozen(state)).toBe(true);
    expect(() => {
      (state as { tilt: number }).tilt = 99;
    }).toThrow();
    expect(sprite.state.tilt).toBe(0);
  });

  it('shares the reduced-motion decision across adapters', () => {
    expect(prefersReducedMotion(true, { matches: false })).toBe(true);
    expect(prefersReducedMotion(false, { matches: true })).toBe(false);
    expect(prefersReducedMotion(undefined, { matches: true })).toBe(true);
    expect(prefersReducedMotion(undefined, { matches: false })).toBe(false);
  });
});

describe('blink state machine', () => {
  it('does not blink while scrolling and can blink after a quiet pause', () => {
    const blinker = createBlinker({
      idleDelay: 0.1,
      minGap: 0.2,
      maxGap: 0.2,
      closeDuration: 0.05,
      openDuration: 0.05,
      random: () => 0,
    });

    for (let i = 0; i < 20; i += 1) blinker.update(1 / 60, true);
    expect(blinker.count).toBe(0);

    for (let i = 0; i < 30; i += 1) blinker.update(1 / 60, false);
    expect(blinker.count).toBe(1);
    expect(blinker.closure).toBeGreaterThanOrEqual(0);
    expect(blinker.closure).toBeLessThanOrEqual(1);
  });
});

describe('scroll sprite controller', () => {
  it('returns bounded state and settles after input stops', () => {
    const sprite = createScrollSprite({ referenceVelocity: 2600, maxTilt: 1.2, maxSquash: 0.012 });
    for (let i = 0; i < 30; i += 1) {
      const state = sprite.step(1 / 60, 2600);
      expect(Math.abs(state.tilt)).toBeLessThanOrEqual(1.2);
      expect(Math.abs(state.squashX - 1)).toBeLessThanOrEqual(0.012);
    }
    for (let i = 0; i < 120; i += 1) sprite.step(1 / 60, 0);
    const rest = sprite.step(1 / 60, 0);
    expect(Math.abs(rest.tilt)).toBeLessThan(0.02);
    expect(rest.squashX).toBeCloseTo(1, 3);
  });

  it('resets to a neutral state', () => {
    const sprite = createScrollSprite();
    sprite.step(1 / 60, 2600);
    sprite.reset();
    expect(sprite.state.tilt).toBe(0);
    expect(sprite.state.blinkCount).toBe(0);
    expect(sprite.state.squashX).toBe(1);
  });

  it('updates controller options mid-motion without resetting tilt or velocity', () => {
    const sprite = createScrollSprite({
      referenceVelocity: 2600,
      maxTilt: 7,
      maxSquash: 0.036,
      spring: { stiffness: 80, damping: 26, mass: 1 },
    });
    for (let i = 0; i < 20; i += 1) sprite.step(1 / 60, 2600);
    const before = { ...sprite.state };
    expect(Math.abs(before.tilt)).toBeGreaterThan(1);
    expect(Math.abs(before.bodyVelocity)).toBeGreaterThan(0.1);

    const updated = sprite.setOptions({
      spring: { stiffness: 80, damping: 8, mass: 1 },
      accentSpring: { stiffness: 40, damping: 8, mass: 1 },
    });
    expect(updated.tilt).toBe(before.tilt);
    expect(updated.bodyVelocity).toBe(before.bodyVelocity);
    expect(updated.blinkCount).toBe(before.blinkCount);

    for (let i = 0; i < 180; i += 1) sprite.step(1 / 60, 2600);
    expect(sprite.state.tilt).toBeCloseTo(7, 1);
    expect(Math.abs(sprite.state.bodyVelocity)).toBeLessThan(0.1);
  });
});
