"use strict";

const highlightRocketDSL = (() => {
  const declarations = new Set([
    "agent", "workflow", "defagent", "defworkflow", "defsubagent", "defschedule", "defchannel",
    "defmodule", "def", "defp", "use", "alias", "import", "defstruct",
    "expects", "returns", "record",
    "sequence", "parallel", "branch", "assign", "route", "route_by", "on", "otherwise",
    "map_each", "repeat", "attempt", "on_error",
    "do", "else", "end", "if", "unless", "case", "cond", "with", "fn", "when",
  ]);
  const actions = new Set([
    "instructions", "model", "tools", "settings", "text", "yes_or_no", "one_of", "whole_number",
    "ask", "run", "step", "approve", "request_input", "wait_for", "expose",
    "run_agent", "run_workflow", "transform", "delegate", "reject", "approval",
    "object", "choice", "integer", "boolean", "string", "optional_mcp", "skill_bundle",
  ]);
  const literals = new Set(["true", "false", "nil"]);
  const pattern = /(?<comment>#[^\r\n]*)|(?<string>"""(?:\\[\s\S]|"(?!"")|[^"\\])*"""|'''(?:\\[\s\S]|'(?!'')|[^'\\])*'''|"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*')|(?<word>[\p{L}_][\p{L}\p{N}_]*[!?]?)|(?<number>0[xX][\da-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d[\d_]*)?)|(?<punctuation>[{}\[\](),.:;=><%|+\-*/&!^~])/gu;

  return (element, source) => {
    const fragment = element.ownerDocument.createDocumentFragment();
    let offset = 0;

    for (const match of source.matchAll(pattern)) {
      const token = match[0];
      const {comment, string, word, number} = match.groups;
      let kind;

      if (comment) kind = "comment";
      else if (string) kind = "string";
      else if (number) kind = "number";
      else if (!word) kind = "punctuation";
      else if (declarations.has(word)) kind = "declaration";
      else if (actions.has(word)) kind = "action";
      else if (literals.has(word)) kind = "boolean";

      if (kind) {
        fragment.append(source.slice(offset, match.index));
        const span = element.ownerDocument.createElement("span");
        span.className = "tok-" + kind;
        span.textContent = token;
        fragment.append(span);
        offset = match.index + token.length;
      }
    }

    fragment.append(source.slice(offset));
    element.classList.add("rocket-dsl");
    element.replaceChildren(fragment);
  };
})();
