# Scroll Sprite
> **让滚动拥有重量感——可玩、可调、可复用。**
>
> 一个把滚动速度变成弹簧、挤压、影子与眨眼反馈的 TypeScript 动效内核，配套可调 Playground 和原创 SVG 小角色。

**会听懂滚动的动效小角色。**

Scroll Sprite 是一个极小、框架友好的动效系统，适合角色、插画和有趣的界面瞬间。它把滚动速度转换成有重量的弹簧响应：角色会倾斜、轻微压扁、改变影子，并在页面安静下来后自然眨眼。

核心是纯 TypeScript，不依赖 DOM；React 和 vanilla 适配层只负责把状态转换为视觉变换。

![Scroll Sprite demo](assets/demo.gif)

## 为什么值得下载

- 首屏直接证明产品价值，而不是堆砌营销文案。
- 交互会暴露核心机制，方便理解和二次开发。
- 仓库可运行、可测试、可响应式适配，也方便安全改造。

## 为什么手感不同

- **输入优先**：没有固定时间循环，滚动速度就是动效来源。
- **二阶弹簧**：固定子步长，不同帧率下手感保持稳定。
- **克制的挤压**：动作有上限，而且保持面积近似守恒。
- **眨眼状态机**：只有静止后才眨眼，滚动时会自动让开。
- **3 套原创 SVG 预设**：Slime、Blocky、Ghost，均为此仓库原创中立角色。

## 在线试玩

仓库内置单屏 Playground，可以实时调节 stiffness、damping、mass、速度参考值、倾斜、挤压、角色和 Reduced Motion。

```bash
npm install
npm run dev
```

打开 Vite 输出的本地地址，滚动正文即可体验。点击 `Fast flick` 和 `Slow roll` 可以比较不同惯性。

## 使用核心

```ts
import { createScrollSprite } from 'scroll-sprite';

const sprite = createScrollSprite({
  spring: { stiffness: 80, damping: 26, mass: 1 },
  referenceVelocity: 2600,
  maxTilt: 1.2,
});

const state = sprite.step(dt, scrollVelocity);
```

## React 与 Vanilla

```tsx
import { ScrollSprite, useScrollSprite } from 'scroll-sprite/react';

const state = useScrollSprite({ maxTilt: 1.4 });
return <ScrollSprite state={state} character="ghost" />;
```

```ts
import { mountScrollSprite } from 'scroll-sprite/vanilla';

const handle = mountScrollSprite(document.querySelector('.sprite')!);
```

## 常用命令

| 命令 | 作用 |
| --- | --- |
| `npm run dev` | 启动 Playground |
| `npm test` | 运行动效单元测试 |
| `npm run typecheck` | 类型检查 |
| `npm run build` | 构建库和 Playground |
| `npm run record:demo` | 无头浏览器录制 `assets/demo.gif` |

## 结构

```text
src/core/       纯逻辑：弹簧、速度、挤压、影子、眨眼、控制器
src/react/      Hook、React 组件、原创 SVG 角色
src/vanilla/    输出 CSS variables 的 DOM 适配器
playground/     Vite + React 交互演示
tests/          确定性单元测试
assets/         原创 SVG 角色和演示媒体
tools/          演示录制脚本
```

## 可访问性与性能

- 支持 `prefers-reduced-motion`。
- 核心只更新 transform 相关状态，不自建时钟。
- 所有动作都有幅度上限，避免抖动。

## License

MIT。`assets/characters/` 中的 SVG 均为本仓库原创中立插画。
