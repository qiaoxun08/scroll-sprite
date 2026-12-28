# Scroll Sprite

[![CI](https://github.com/qiaoxun08/scroll-sprite/actions/workflows/ci.yml/badge.svg)](https://github.com/qiaoxun08/scroll-sprite/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE) [![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

> **让滚动拥有重量感。**
>
> 一个把滚动速度变成弹簧、挤压、影子与眨眼反馈的 TypeScript 动效内核，配套可调 Playground 和原创 SVG 小角色。
>
> Motion that listens to your scroll. A tiny TypeScript motion system that turns scroll velocity into spring, squash, shadow, and blink feedback—with a live playground and original SVG characters.

![Scroll Sprite demo](assets/demo.gif)

## Why teams download it

- The first viewport shows the effect instead of explaining it.
- The core is pure TypeScript and has no DOM dependency.
- React and vanilla adapters are included.
- A real playground exposes stiffness, damping, mass, velocity, tilt, squash, and reduced motion.
- Original SVG characters make the demo immediately inspectable.

## Quick start

```bash
npm install
npm run dev
```

## How it works

1. Scroll velocity is normalized into a bounded signal.
2. A second-order spring gives the signal weight and continuity.
3. The body tilts and compresses without jitter.
4. The shadow responds to speed.
5. The blink state machine waits for stillness, then gets out of the way.

## What is inside

| Area | What you get |
|---|---|
| Core | Spring integrator, fixed sub-steps, velocity mapping, blink state machine |
| React | `useScrollSprite` + `<ScrollSprite />` |
| Vanilla | CSS-variable DOM adapter |
| Playground | Live sliders, quick-scroll tests, reduced motion, metrics |
| Assets | Three original SVG character presets |
| Quality | Tests, build, CI, Pages workflow, automated demo recording |

## Minimal usage

```ts
import { createScrollSprite } from "scroll-sprite";

const sprite = createScrollSprite({
  spring: { stiffness: 80, damping: 26, mass: 1 },
  referenceVelocity: 2600,
});

const state = sprite.step(dt, scrollVelocity);
```

## Privacy and boundaries

No analytics, accounts, or remote services. The demo and character assets are original and synthetic.

## Requirements

- Node.js 20+
- npm 10+
- A modern evergreen browser for the playground or demo

## Project status

Active. The public scope is intentionally focused, documented, tested, and safe to adapt.

## Documentation

- `README_CN.md` — Chinese introduction
- `LICENSE` — MIT
- `CONTRIBUTING.md` — contribution boundaries
- `SECURITY.md` — security reporting
- `ARCHITECTURE.md` — project structure and boundaries
- `CONTRIBUTING.md` — contribution boundaries
- `SECURITY.md` — security reporting
- `CODE_OF_CONDUCT.md` — community expectations
- `CHANGELOG.md` — release history

## License

MIT.
