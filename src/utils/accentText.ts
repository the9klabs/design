export interface AccentSegment {
  text: string;
  accent: boolean;
}

// The space before a phrase is captured, not looked behind: Safari before 16.4 cannot parse a
// lookbehind.
const ACCENT_PHRASE = /(^|\s)\*([^\s*](?:[^*]*[^\s*])?)\*(?=\s|$)/g;

/** Splits a title into plain text and the phrases marked `*like this*`, without their asterisks. */
export function splitAccentText(text: string): AccentSegment[] {
  const segments: AccentSegment[] = [];
  let end = 0;

  for (const match of text.matchAll(ACCENT_PHRASE)) {
    const [marked, space, phrase] = match;
    segments.push(
      { text: text.slice(end, match.index) + space, accent: false },
      { text: phrase, accent: true },
    );
    end = match.index + marked.length;
  }
  segments.push({ text: text.slice(end), accent: false });

  return segments.filter((segment) => segment.text !== '');
}
