# Scroll Sprite

**轻滚、猛划、急停，看看小角色怎么找回平衡。** 纯 TypeScript 内核把滚动速度变成倾斜、挤压、阴影和停下后的眨眼。可以试三款内置角色，也可以接入自己的 SVG。

[English](README.md) · [快速开始](#快速开始) · [![CI](https://github.com/qiaoxun08/scroll-sprite/actions/workflows/ci.yml/badge.svg)](https://github.com/qiaoxun08/scroll-sprite/actions/workflows/ci.yml) [![MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

![跟随滚动的小角色与弹簧参数调节面板](assets/demo.gif)

## 快速开始

准备 Node.js 20+ 和 npm 10+，执行后打开 Vite 打印的地址。

```bash
git clone https://github.com/qiaoxun08/scroll-sprite.git
cd scroll-sprite
npm ci
npm run dev
```

保持质量和刚度不变，把阻尼分别调到 `8` 和 `26`，各点一次「快滚」，观察角色停稳的过程。再打开「减弱动态效果」比较差异。

## 不打开浏览器也能试内核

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

- [React](src/react/index.ts) 提供 `useScrollSprite` 和 `<ScrollSprite />`，接入时可参考[组件用法](playground/src/App.tsx)和[配套样式](playground/src/styles.css)。
- [原生适配器](src/vanilla/index.ts)向元素写入 CSS 变量，卸载时调用 `destroy()`。
- [纯计算内核](src/core/controller.ts)允许自己控制时间和渲染方式。运行 `npm run check` 可完成测试与构建。

[架构](ARCHITECTURE.md) · [贡献指南](CONTRIBUTING.md) · [安全反馈](SECURITY.md) · [更新记录](CHANGELOG.md) · [MIT](LICENSE)
