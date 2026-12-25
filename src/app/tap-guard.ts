/** Two taps on the same thing within this time are one double tap. */
const DOUBLE_TAP_MS = 400;

/**
 * Tells the second half of a double tap from a real second tap. A button that turns something on and
 * off needs this, because a double tap would undo itself, and it would look as if the button did
 * nothing. Buttons that buy things don't, because there every tap counts.
 */
export class TapGuard {
  private last: { key: string; at: number } | null = null;

  /** Whether to ignore this tap. `key` says what it is on. */
  isDouble({ timeStamp }: Event, key = ''): boolean {
    const last = this.last;
    if (last?.key === key && timeStamp - last.at < DOUBLE_TAP_MS) return true;
    this.last = { key, at: timeStamp };
    return false;
  }
}
