# Architecture

## Core

`src/core/` is framework-independent. It owns the spring integrator, bounded velocity mapping, squash/shadow response, blink state machine, and frame-by-frame controller.

## Adapters

`src/react/` translates controller state into React components. `src/vanilla/` writes the same state as CSS variables for DOM-based integrations.

## Playground

`playground/` is a Vite + React surface for tuning parameters, testing input behavior, switching characters, and recording the README demo.

## Quality boundary

The package has no runtime network dependency. Tests focus on deterministic math, bounded output, blink behavior, and standalone SVG assets.
