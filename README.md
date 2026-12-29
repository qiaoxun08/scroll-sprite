# Scroll Sprite

Scroll Sprite animates an SVG character using scroll velocity. When scrolling stops, a spring brings the character upright. Tune the spring in the [playground](https://demo.xunqiao.xyz/scroll-sprite/?lang=en#playground), then copy a React component with your exact settings or connect a plain DOM element.

[Live demo](https://demo.xunqiao.xyz/scroll-sprite/?lang=en#playground) ([GitHub Pages fallback](https://qiaoxun08.github.io/scroll-sprite/?lang=en#playground)) · [More projects](https://xunqiao.xyz/projects) · [简体中文](README_CN.md) · [Quick start](#quick-start) · [![CI](https://github.com/qiaoxun08/scroll-sprite/actions/workflows/ci.yml/badge.svg)](https://github.com/qiaoxun08/scroll-sprite/actions/workflows/ci.yml) [![MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

[![Scroll, tilt and rebound](https://raw.githubusercontent.com/qiaoxun08/scroll-sprite/main/assets/demo.gif)](https://demo.xunqiao.xyz/scroll-sprite/?lang=en#playground)

## Quick start

Use Node.js 20+ and npm 10+. Open the URL printed by Vite.

```bash
git clone https://github.com/qiaoxun08/scroll-sprite.git
cd scroll-sprite
npm ci
npm run dev
```

Try **Fast flick** with damping at `8`, then `26`. Keep mass and stiffness fixed and watch how the character settles. Switch on **Reduced motion** to compare.

## React

After `npm ci`, run `npm pack` in the clone. Copy the resulting `scroll-sprite-0.1.0.tgz` to your React 18+ project and run this there.

```bash
npm install ./scroll-sprite-0.1.0.tgz
```

Render this component on a scrollable page, or copy the full example from the [playground](https://demo.xunqiao.xyz/scroll-sprite/?lang=en#playground).

```jsx
import { ScrollSprite, useScrollSprite } from 'scroll-sprite/react'
import 'scroll-sprite/sprite.css'

export function Mascot() {
  const state = useScrollSprite({ maxTilt: 7, spring: { damping: 8 } })
  return <ScrollSprite character="ghost" state={state} />
}
```

The hook respects the system motion preference. Set `--sprite-size` on a parent to resize the character. The core and vanilla adapter work without React.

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

- [React](src/react/index.ts) pairs `useScrollSprite` with `<ScrollSprite />`. See [the component in use](playground/src/App.tsx) and [its CSS](src/react/sprite.css).
- [Vanilla](src/vanilla/index.ts) writes CSS variables to your element. Call `destroy()` when you unmount it.
- [Core](src/core/controller.ts) lets you supply your own clock and renderer. Run `npm run check` to test and build.

[Architecture](ARCHITECTURE.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Changelog](CHANGELOG.md) · [MIT](LICENSE)
