import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";
import noComments from "../../eslint-rules/no-comments.js";

let __filename = fileURLToPath(import.meta.url);
let __dirname = dirname(__filename);

let compat = new FlatCompat({
  baseDirectory: __dirname,
});

let eslintConfig = [
  ...compat.extends("next/core-web-vitals"),
  { ignores: ["next-env.d.ts"] },
  {
    plugins: { keeptend: { rules: { "no-comments": noComments } } },
    rules: { "keeptend/no-comments": "error" },
  },
];

export default eslintConfig;
