/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const META_NOISE_PATTERNS = [
  /^\s*\*?\s*\(?\s*Note on source text:[\s\S]*?\)\s*\*?\s*$/gim,
  /^.*truncated in (?:the )?(?:present |current )?retrieved excerpts.*$/gim,
  /^.*exact line-by-line poetic verses.*truncated.*$/gim,
  /^\s*Note:[\s\S]*?(?:retrieved passages|excerpts|source text)[\s\S]*?$/gim,
];

export function cleanAssistantReply(text: string): string {
  if (!text) return "";
  let out = text;
  for (const pattern of META_NOISE_PATTERNS) {
    out = out.replace(pattern, "");
  }
  // Strip stray outer * wrappers around standalone paragraphs when no inner emphasis is intended
  out = out.replace(/^(\s*)\*([^\*]+)\*(\s*)$/gm, "$1$2$3");
  return out.replace(/\n{3,}/g, "\n\n").trim();
}
