# USTP CI/CD Tetris

[![build](https://github.com/FatjonHani/ustp-cicd-ws2026/actions/workflows/build.yml/badge.svg?event=push)](https://github.com/FatjonHani/ustp-cicd-ws2026/actions/workflows/build.yml?query=event%3Apush)
[![publish](https://github.com/FatjonHani/ustp-cicd-ws2026/actions/workflows/publish.yml/badge.svg)](https://github.com/FatjonHani/ustp-cicd-ws2026/actions/workflows/publish.yml)
[![release](https://github.com/FatjonHani/ustp-cicd-ws2026/actions/workflows/release.yml/badge.svg)](https://github.com/FatjonHani/ustp-cicd-ws2026/actions/workflows/release.yml)
[![spellcheck](https://github.com/FatjonHani/ustp-cicd-ws2026/actions/workflows/spellcheck.yml/badge.svg)](https://github.com/FatjonHani/ustp-cicd-ws2026/actions/workflows/spellcheck.yml)

A browser-playable Tetris game built with TypeScript and Vite, used as the sample project for the USTP continuous integration and continuous delivery assignment.

**Play it online:** <https://fatjonhani.github.io/ustp-cicd-ws2026/>

## Requirements

- [Node.js](https://nodejs.org/) 22 or newer (includes npm)
- Git

## Build and test locally

Clone the repository and install the dependencies:

```sh
git clone https://github.com/FatjonHani/ustp-cicd-ws2026.git
cd ustp-cicd-ws2026
npm ci
```

| Task | Command | Result |
| --- | --- | --- |
| Start the development server | `npm run dev` | Prints a local URL where you can play |
| Create a production build | `npm run build` | Ready-to-use web application in `dist/` |
| Preview the production build | `npm run preview` | Serves the content of `dist/` |
| Run the unit tests | `npm test` | Test report in `test-results/junit.xml` |
| Run the tests with code coverage | `npm run coverage` | Coverage report in `coverage/` |

The game logic lives in `src/game-logic.ts` and is covered by the unit tests in `tests/`. The file `src/main.ts` only connects that logic to the canvas and the keyboard.

## Workflows

| Workflow | Trigger | What it does |
| --- | --- | --- |
| `build` | Pull requests and pushes to `main` | Builds the app, uploads the build artifacts and runs the tests on Ubuntu and Windows |
| `publish` | Manual | Reuses the build workflow and deploys its artifacts to GitHub Pages |
| `release` | Tags like `v1.0.0` | Reuses the build workflow and publishes a GitHub release with the artifacts |
| `spellcheck` | Pull requests | Checks all Markdown files for spelling mistakes (technical terms are listed in `cspell.json`) |

Dependencies are kept up to date by Dependabot with one combined pull request per week.

## How to play

| Action | Keys |
| --- | --- |
| Move | ← / → (or A / D) |
| Soft drop | ↓ (or S) |
| Rotate | ↑ / X (or W) |
| Hard drop | Space |
| Hold piece | C (or Shift) |
| Pause / resume | P (or Escape) |
| Restart after game over | Enter |
