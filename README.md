# Scroll Sprite
> **让滚动拥有重量感——可玩、可调、可复用。**
>
> 一个把滚动速度变成弹簧、挤压、影子与眨眼反馈的 TypeScript 动效内核，配套可调 Playground 和原创 SVG 小角色。
>
> Turn scroll velocity into spring, squash, shadow, and blink feedback—with a live playground and original SVG characters.

**Motion that listens to your scroll.**

Scroll Sprite is a tiny, framework-friendly motion system for characters, illustrations, and playful interface moments. It turns scroll velocity into a spring-shaped response: the body tilts, compresses, casts a softer shadow, and eventually blinks when the page becomes quiet.

The project is intentionally small and inspectable: the core is pure TypeScript with no DOM dependency, while the React and vanilla adapters only translate state into transforms.

![Scroll Sprite demo](assets/demo.gif)

## Why teams download it

- The first viewport proves the idea instead of describing it.
- The interaction exposes the mechanism instead of hiding it behind marketing copy.
- The repository is usable, testable, responsive, and safe to adapt.

## Why it feels different

- **Input first.** Nothing animates on a fixed time loop. Scroll velocity is the source of truth.
- **Second-order spring.** A fixed sub-step keeps the response stable across frame rates.
- **Squash with restraint.** Motion is capped and area-preserving, so the character feels physical instead of jittery.
- **A tiny blink state machine.** The character waits for stillness, then blinks without interrupting scrolling.
- **Three original SVG presets.** Slime, Blocky, and Ghost are included as neutral starter characters.

## Live playground

The repository includes a single-screen playground with real-time controls for stiffness, damping, mass, velocity reference, tilt, squash, character selection, reduced motion, and test scroll actions.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, then scroll the article. Try the `Fast flick` and `Slow roll` buttons to compare momentum.

## Use the core

```ts
import { createScrollSprite } from 'scroll-sprite';

const sprite = createScrollSprite({
  spring: { stiffness: 80, damping: 26, mass: 1 },
  referenceVelocity: 2600,
  maxTilt: 1.2,
});

function frame(dt: number, scrollVelocity: number) {
  const state = sprite.step(dt, scrollVelocity);
  element.style.transform = `rotate(${state.tilt}deg)`;
}
```

## React adapter

```tsx
import { ScrollSprite, useScrollSprite } from 'scroll-sprite/react';

export function Hero() {
  const state = useScrollSprite({ maxTilt: 1.4 });
  return <ScrollSprite state={state} character="ghost" />;
}
```

## Vanilla adapter

```ts
import { mountScrollSprite } from 'scroll-sprite/vanilla';

const handle = mountScrollSprite(document.querySelector('.sprite')!, {
  referenceVelocity: 2400,
});
```

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the playground |
| `npm test` | Run motion unit tests |
| `npm run typecheck` | Type-check the library and playground |
| `npm run build` | Build the library and playground |
| `npm run record:demo` | Record `assets/demo.gif` with a headless browser |

## Project shape

```text
src/core/       pure spring, velocity, squash, shadow, blink, controller
src/react/      hook, React component, original SVG character presets
src/vanilla/    DOM adapter that emits CSS variables
playground/     Vite + React interactive demo
tests/          deterministic unit tests
assets/         original SVG character presets and demo media
tools/          demo recording automation
```

## Accessibility and performance

- The demo respects `prefers-reduced-motion`.
- The core updates only transform-oriented state and never owns a clock.
- The playground uses semantic controls and live metrics.
- All motion is intentionally bounded to prevent visual jitter.

## License

MIT. The SVG presets in `assets/characters/` are original, neutral illustrations created for this repository.
