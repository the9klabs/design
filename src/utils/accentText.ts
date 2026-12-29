export interface AccentSegment {
  text: string;
  accent: boolean;
}

// A phrase opens after whitespace and closes before it. Sentence punctuation may follow the closing
// mark, and invisible direction marks, common in pasted Arabic, may sit outside either one. What
// comes before a phrase is captured, not looked behind: Safari before 16.4 cannot parse a lookbehind.
const ACCENT_PHRASE =
  /((?:^|\s)[\u200e\u200f\u061c]*)\*([^\s*](?:[^*]*[^\s*])?)\*(?=[.,!?:;…،؛؟\u200e\u200f\u061c]*(?:\s|$))/g;

/** Splits a title into plain text and the phrases marked `*like this*`, without their asterisks. */
export function splitAccentText(text: string): AccentSegment[] {
  const segments: AccentSegment[] = [];
  let end = 0;

  for (const match of text.matchAll(ACCENT_PHRASE)) {
    const [marked, before, phrase] = match;
    segments.push(
      { text: text.slice(end, match.index) + before, accent: false },
      { text: phrase, accent: true },
    );
    end = match.index + marked.length;
  }
  segments.push({ text: text.slice(end), accent: false });

  return segments.filter((segment) => segment.text !== '');
}
