import { describe, expect, it } from 'vitest';

import { splitAccentText } from '../src/utils/accentText';

const plain = (text: string) => ({ text, accent: false });
const accent = (text: string) => ({ text, accent: true });

describe('splitAccentText', () => {
  it('returns a title without marks as one plain segment', () => {
    expect(splitAccentText('Speaking')).toEqual([plain('Speaking')]);
    expect(splitAccentText('')).toEqual([]);
  });

  it('splits out a marked phrase and drops its asterisks', () => {
    expect(splitAccentText('Not talk. *Numbers.*')).toEqual([
      plain('Not talk. '),
      accent('Numbers.'),
    ]);
    expect(splitAccentText('*Ship* it')).toEqual([accent('Ship'), plain(' it')]);
    expect(splitAccentText('*a*')).toEqual([accent('a')]);
    expect(splitAccentText('Built with *real engineering* judgment')).toEqual([
      plain('Built with '),
      accent('real engineering'),
      plain(' judgment'),
    ]);
  });

  it('splits out every marked phrase', () => {
    expect(splitAccentText('*a* and *b*')).toEqual([accent('a'), plain(' and '), accent('b')]);
    expect(splitAccentText('*a* *b*')).toEqual([accent('a'), plain(' '), accent('b')]);
  });

  it('handles Arabic', () => {
    expect(splitAccentText('عملي، *مش كلام*')).toEqual([plain('عملي، '), accent('مش كلام')]);
  });

  it.each([
    '2*3*4',
    '5 * 3 * 2',
    '*args and **kwargs',
    '*.md and *.txt',
    '**word**',
    '***',
    'a * b',
    '* spaced *',
    'x*y* z',
    '*args, **kwargs',
    '*.log, *.txt',
    'COUNT(*) vs SUM(*)',
  ])('leaves %s as typed', (title) => {
    expect(splitAccentText(title)).toEqual([plain(title)]);
  });

  it.each(['.', ',', '!', '?', ':', ';', '…', '،', '؛', '؟', '?!'])(
    'leaves %s after the closing mark out of the phrase',
    (punctuation) => {
      expect(splitAccentText(`هل *نحتاجه*${punctuation}`)).toEqual([
        plain('هل '),
        accent('نحتاجه'),
        plain(punctuation),
      ]);
      expect(splitAccentText(`*Vue*${punctuation} Yes`)).toEqual([
        accent('Vue'),
        plain(`${punctuation} Yes`),
      ]);
    },
  );

  it.each(['\u200e', '\u200f', '\u061c'])('sees past an invisible direction mark (%j)', (mark) => {
    expect(splitAccentText(`هل ${mark}*نحتاجه*${mark}؟`)).toEqual([
      plain(`هل ${mark}`),
      accent('نحتاجه'),
      plain(`${mark}؟`),
    ]);
  });

  // Accepted: nothing tells these from a marked phrase. The components' gotchas say so.
  it('parses a code-like title that fits the rule', () => {
    expect(splitAccentText('*nix and BSD*')).toEqual([accent('nix and BSD')]);
  });

  it('keeps a literal asterisk beside a marked phrase', () => {
    expect(splitAccentText('2*3 is *six*')).toEqual([plain('2*3 is '), accent('six')]);
  });
});
