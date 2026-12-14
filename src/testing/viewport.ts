/**
 * jsdom has a fixed 1024px viewport and does not evaluate media queries for styles.
 * To test the small-screen layout anyway, this copies the rules of every `@media` block whose
 * condition contains `condition` into an unconditional stylesheet, as if the query matched.
 *
 * @returns a function that removes the injected stylesheet again.
 */
export function activateMediaQueries(condition: string): () => void {
  const css: string[] = [];
  for (const sheet of Array.from(document.styleSheets)) {
    for (const rule of Array.from(sheet.cssRules)) {
      if (rule instanceof CSSMediaRule && rule.conditionText.includes(condition)) {
        css.push(...Array.from(rule.cssRules, (inner) => inner.cssText));
      }
    }
  }
  if (css.length === 0) {
    throw new Error(`No @media rule matching "${condition}" found`);
  }
  const style = document.createElement('style');
  style.textContent = css.join('\n');
  document.head.appendChild(style);
  return () => style.remove();
}
