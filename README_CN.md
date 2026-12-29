# Scroll Sprite

页面滚得越快，SVG 小角色就歪得越厉害。停下来以后，弹簧把它拉回原位。在[调参面板](https://demo.xunqiao.xyz/scroll-sprite/?lang=zh#playground)试手感，直接复制带当前角色和参数的 React 组件，或用原生 JS 接入。

[在线演示](https://demo.xunqiao.xyz/scroll-sprite/?lang=zh#playground)（[海外 / GitHub Pages 备用](https://qiaoxun08.github.io/scroll-sprite/?lang=zh#playground)）· [更多项目](https://xunqiao.xyz/projects) · [English](README.md) · [快速开始](#快速开始) · [![CI](https://github.com/qiaoxun08/scroll-sprite/actions/workflows/ci.yml/badge.svg)](https://github.com/qiaoxun08/scroll-sprite/actions/workflows/ci.yml) [![MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

[![滚动、倾斜与回弹](https://raw.githubusercontent.com/qiaoxun08/scroll-sprite/main/assets/demo.gif)](https://demo.xunqiao.xyz/scroll-sprite/?lang=zh#playground)

## 快速开始

准备 Node.js 20+ 和 npm 10+，执行后打开 Vite 打印的地址。

```bash
git clone https://github.com/qiaoxun08/scroll-sprite.git
cd scroll-sprite
npm ci
npm run dev
```

保持质量和刚度不变，把阻尼分别调到 `8` 和 `26`，各点一次「快滚」，观察角色停稳的过程。再打开「减弱动态效果」比较差异。

## React

在刚克隆并运行过 `npm ci` 的仓库中执行 `npm pack`。把生成的 `scroll-sprite-0.1.0.tgz` 复制到自己的 React 18+ 项目根目录，在那里执行以下命令。

```bash
npm install ./scroll-sprite-0.1.0.tgz
```

把组件放进可滚动的页面。也可以直接复制[调参面板](https://demo.xunqiao.xyz/scroll-sprite/?lang=zh#playground)生成的整段代码。

```jsx
import { ScrollSprite, useScrollSprite } from 'scroll-sprite/react'
import 'scroll-sprite/sprite.css'

export function Mascot() {
  const state = useScrollSprite({ maxTilt: 7, spring: { damping: 8 } })
  return <ScrollSprite character="ghost" state={state} />
}
```

React Hook 默认跟随系统的减弱动效偏好。通过父元素的 `--sprite-size` 调整尺寸。只用内核或原生适配器时可以不装 React。

## 在 Node.js 里计算倾角

在刚克隆的目录执行下面的命令。第一个参数是经过的秒数，第二个是带方向的滚动速度，单位为像素每秒。留意速度归零时，倾角如何继续变化。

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

- [React](src/react/index.ts) 提供 `useScrollSprite` 和 `<ScrollSprite />`，接入时可参考[组件用法](playground/src/App.tsx)和[配套样式](src/react/sprite.css)。
- [原生适配器](src/vanilla/index.ts)向元素写入 CSS 变量，卸载时调用 `destroy()`。
- [纯计算内核](src/core/controller.ts)允许自己控制时间和渲染方式。运行 `npm run check` 可完成测试与构建。

[架构](ARCHITECTURE.md) · [贡献指南](CONTRIBUTING.md) · [安全反馈](SECURITY.md) · [更新记录](CHANGELOG.md) · [MIT](LICENSE)
