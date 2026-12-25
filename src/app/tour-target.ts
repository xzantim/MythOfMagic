/**
 * Finds something on the page by its data-tour attribute, for the tutorial and the tips. Phones have
 * another button for some things, and then the page has both and hides one, so this takes the first
 * that the player can see.
 */
export function findTarget(name: string): Element | null {
  const all = [...document.querySelectorAll(`[data-tour="${name}"]`)];
  return all.find((each) => each.getClientRects().length > 0) ?? all[0] ?? null;
}

/** Puts the gold ring around an element. The ring is in styles.css. */
export function addRing(target: Element | null): void {
  target?.setAttribute('data-tour-now', '');
}

export function removeRing(target: Element | null): void {
  target?.removeAttribute('data-tour-now');
}
