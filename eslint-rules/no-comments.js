let DIRECTIVE =
  /^(eslint-disable|eslint-enable|eslint\s|globals?\s|exported\s|@ts-(expect-error|ignore|nocheck|check)\b|prettier-ignore|\/\s*<(reference|amd))/;

function isDirective(comment) {
  return comment.type === "Shebang" || DIRECTIVE.test(comment.value.trim());
}

function emptyJsxContainer(sourceCode, comment) {
  let node = sourceCode.getNodeByRangeIndex(comment.range[0]);
  if (node && node.type === "JSXEmptyExpression") node = node.parent;
  if (
    node &&
    node.type === "JSXExpressionContainer" &&
    node.expression.type === "JSXEmptyExpression"
  ) {
    return node;
  }
  return null;
}

function removalRange(text, start, end) {
  let lineStart = text.lastIndexOf("\n", start - 1) + 1;
  let newline = text.indexOf("\n", end);
  let lineEnd = newline === -1 ? text.length : newline;
  let aloneOnLine =
    text.slice(lineStart, start).trim() === "" && text.slice(end, lineEnd).trim() === "";
  if (aloneOnLine) {
    return { range: [lineStart, newline === -1 ? lineEnd : newline + 1], text: "" };
  }
  let from = start;
  while (from > lineStart && (text[from - 1] === " " || text[from - 1] === "\t")) from--;
  let joinsWords = /\w/.test(text[from - 1] ?? "") && /\w/.test(text[end] ?? "");
  return { range: [from, end], text: joinsWords ? " " : "" };
}

module.exports = {
  meta: {
    type: "suggestion",
    fixable: "code",
    schema: [],
    messages: {
      noComments:
        "Comments are banned. Say it in a name, a type, a test, or the commit message. See docs/adr/0004-no-comments.md.",
    },
  },
  create(context) {
    let sourceCode = context.sourceCode;
    let text = sourceCode.getText();
    return {
      Program() {
        for (let comment of sourceCode.getAllComments()) {
          if (isDirective(comment)) continue;
          let target = emptyJsxContainer(sourceCode, comment) ?? comment;
          context.report({
            loc: comment.loc,
            messageId: "noComments",
            fix(fixer) {
              let removal = removalRange(text, target.range[0], target.range[1]);
              return fixer.replaceTextRange(removal.range, removal.text);
            },
          });
        }
      },
    };
  },
};
