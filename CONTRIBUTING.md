# Contributing

Thank you for helping improve Trading SY Open Toolkit.

## Before opening a pull request

1. Search existing issues and pull requests to avoid duplicates.
2. For a bug, include a minimal reproducible example and expected versus actual output.
3. For calculation changes, explain the formula, units, sign convention and assumptions.
4. Add tests for normal cases, boundaries and invalid inputs.
5. Update public documentation when behavior changes.

## Local checks

Use Node.js 20 or newer:

~~~bash
npm install
npm test
npm run build
~~~

All checks must pass before a pull request is ready for review.

## Calculation design rules

- Never silently assume broker-specific contract size, pip/tick size, leverage, margin mode or lot step.
- Keep currencies and units explicit in names and documentation.
- Validate non-finite and out-of-range inputs.
- Avoid hidden network calls and external services in calculation functions.
- Prefer deterministic, side-effect-free functions.
- Do not add trading signals, profit promises or investment recommendations.

## Pull requests

Keep changes focused, describe the user problem, summarize the implementation and list tests performed. Maintainers may request changes or additional test coverage before merging.
