import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

let rules: HTMLStyleElement | undefined;

/** Whether the page can scroll, with the package's own utilities applied to it. */
export function pageScrolls() {
  if (!rules) {
    rules = document.createElement('style');
    rules.textContent = readFileSync(resolve('src/styles/utilities.css'), 'utf8');
  }
  if (!rules.isConnected) document.head.append(rules);

  return ![document.documentElement, document.body].some(
    (element) => getComputedStyle(element).overflow === 'hidden',
  );
}
