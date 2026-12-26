const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");
const jestPlugin = require("eslint-plugin-jest");
const prettierConfig = require("eslint-config-prettier");
const noComments = require("./eslint-rules/no-comments");

module.exports = defineConfig([
  expoConfig,
  prettierConfig,
  {
    ignores: [
      "dist/*",
      "**/.expo/**",
      "**/src/locales/*/messages.js",
      "**/expo-env.d.ts",
      "**/uniwind-types.d.ts",
      "**/next-env.d.ts",
    ],
  },
  {
    plugins: {
      keeptend: { rules: { "no-comments": noComments } },
    },
    rules: {
      "func-style": ["error", "declaration"],
      "prefer-const": "off",
      "keeptend/no-comments": "error",
    },
  },
  {
    files: ["**/*.test.ts", "**/*.test.tsx", "**/jest.setup.js"],
    plugins: {
      jest: jestPlugin,
    },
    languageOptions: {
      globals: jestPlugin.environments.globals.globals,
    },
    rules: {
      ...jestPlugin.configs.recommended.rules,
    },
  },
]);
