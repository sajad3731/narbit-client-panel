// Root files only; each workspace package has its own lint-staged config
// (nearest config wins), so ESLint runs from the package directory.
export default {
  "*.{js,mjs,cjs,ts,tsx,json,md,yml,yaml,css}": "prettier --write",
};
