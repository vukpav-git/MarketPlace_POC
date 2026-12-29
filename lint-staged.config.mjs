const config = {
  "*.{ts,tsx,js,mjs,cjs}": "eslint --max-warnings=0",
  "*.{ts,tsx,js,mjs,cjs,json,css,md,yaml,yml}": "prettier --check",
  "!(*.webp|package-lock.json)": "secretlint",
};
export default config;
