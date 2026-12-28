# Scroll Sprite

Scroll Sprite animates an SVG character using scroll velocity. When scrolling stops, a spring brings the character upright. It works with React and plain JavaScript.

[Live demo](https://qiaoxun08.github.io/scroll-sprite/) · [简体中文](README_CN.md) · [Quick start](#quick-start) · [![CI](https://github.com/qiaoxun08/scroll-sprite/actions/workflows/ci.yml/badge.svg)](https://github.com/qiaoxun08/scroll-sprite/actions/workflows/ci.yml) [![MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

![A scroll-reactive character and adjustable spring controls](assets/demo.gif)

## Quick start

Use Node.js 20+ and npm 10+. Open the URL printed by Vite.

```bash
git clone https://github.com/qiaoxun08/scroll-sprite.git
cd scroll-sprite
npm ci
npm run dev
```

Try **Fast flick** with damping at `8`, then `26`. Keep mass and stiffness fixed and watch how the character settles. Switch on **Reduced motion** to compare.

## Try the core without a browser

In the cloned repository, pass elapsed seconds and signed scroll velocity in pixels per second. Notice that tilt persists after velocity reaches zero.

```bash
npm run build:lib
node --input-type=module <<'JS'
import { createScrollSprite } from './dist/index.js'
const sprite = createScrollSprite()
for (const velocity of [1800, 1800, 0, 0, -1800]) {
  const { tilt, squashY } = sprite.step(1 / 60, velocity)
  console.log({ velocity, tilt, squashY })
}
JS
```

- [React](src/react/index.ts) pairs `useScrollSprite` with `<ScrollSprite />`. See [the component in use](playground/src/App.tsx) and [its CSS](playground/src/styles.css).
- [Vanilla](src/vanilla/index.ts) writes CSS variables to your element. Call `destroy()` when you unmount it.
- [Core](src/core/controller.ts) lets you supply your own clock and renderer. Run `npm run check` to test and build.

[Architecture](ARCHITECTURE.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Changelog](CHANGELOG.md) · [MIT](LICENSE)
