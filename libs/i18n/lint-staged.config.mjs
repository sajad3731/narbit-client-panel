const config = {
  "*.{js,mjs,cjs,ts,tsx}": [
    "eslint --fix --no-warn-ignored --max-warnings=0",
    "prettier --write",
  ],
  "*.{json,md,css,yml,yaml}": "prettier --write",
};

export default config;
