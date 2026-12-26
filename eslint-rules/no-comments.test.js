let { RuleTester } = require("eslint");
let tsParser = require("@typescript-eslint/parser");
let rule = require("./no-comments");

let ruleTester = new RuleTester({
  languageOptions: {
    parser: tsParser,
    parserOptions: { ecmaFeatures: { jsx: true } },
  },
});

let error = { messageId: "noComments" };

ruleTester.run("no-comments", rule, {
  valid: [
    "let a = 1;",
    "// eslint-disable-next-line no-console\nconsole.log(1);",
    "/* eslint-disable */\nlet a = 1;",
    "// @ts-expect-error untyped module\nimport x from 'x';",
    '/// <reference types="node" />\nlet a = 1;',
    "// prettier-ignore\nlet a   = 1;",
    "#!/usr/bin/env node\nlet a = 1;",
    "let url = 'https://example.com';",
  ],
  invalid: [
    {
      code: "// leading\nlet a = 1;\n",
      output: "let a = 1;\n",
      errors: [error],
    },
    {
      code: "let a = 1; // trailing\nlet b = 2;\n",
      output: "let a = 1;\nlet b = 2;\n",
      errors: [error],
    },
    {
      code: "function f() {\n  /**\n   * Doc.\n   */\n  return 1;\n}\n",
      output: "function f() {\n  return 1;\n}\n",
      errors: [error],
    },
    {
      code: "f(/* inline */ 1);",
      output: "f( 1);",
      errors: [error],
    },
    {
      code: "function f() {\n  return/**/x;\n}",
      output: "function f() {\n  return x;\n}",
      errors: [error],
    },
    {
      code: "let el = (\n  <div>\n    {/* Section */}\n    <span />\n  </div>\n);\n",
      output: "let el = (\n  <div>\n    <span />\n  </div>\n);\n",
      errors: [error],
    },
    {
      code: "let tier: string; // 'free' | 'pro'\n",
      output: "let tier: string;\n",
      errors: [error],
    },
  ],
});
