/**
 * The code words for the void. The game is open source, so neither the words nor what they give can be
 * read here. A word goes through a slow hash first. One part of the result says which entry it is, and
 * the other part unlocks the gift. To add a word, seal it with `sealWord`, and put only the result here.
 */
export interface SealedWord {
  id: string;
  gift: number;
}

/** What a word gives: loose pages, or one boat of each colour. */
export interface WordGift {
  id: string;
  pages: number;
  choose: boolean;
}

export const SEALED_WORDS: SealedWord[] = [
  { id: '1734784e9fa251cd7d2f39b565593f2b', gift: 9 },
  { id: '2652ccce28d0912762581308b51ac0ed', gift: 19 },
  { id: 'a97dcd3b893c1d0146e4ecc98ae8a717', gift: 3 },
  { id: 'db99a6c75958172410d14e97150dd1ba', gift: 180 },
  { id: 'f0d6d07eb35fea712d9871a5e63d35da', gift: 184 },
];

/** So slow that trying out a long list of words takes a very long time. For one word it's a moment. */
const ROUNDS = 1_000_000;
/** The number that stands for one boat of each colour. Anything else is a number of pages. */
const CHOOSE = 255;

async function readWord(word: string): Promise<{ id: string; key: number }> {
  const bytes = new TextEncoder();
  const plain = word.trim().replace(/\s+/g, ' ').toUpperCase();
  const secret = await crypto.subtle.importKey('raw', bytes.encode(plain), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const salt = bytes.encode('myth-of-magic/void');
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ROUNDS },
    secret,
    136,
  );
  const [key, ...id] = new Uint8Array(bits);
  return { id: id.map((byte) => byte.toString(16).padStart(2, '0')).join(''), key };
}

/** Makes the entry for a new word. Pages can go up to 254. */
export async function sealWord(word: string, pages: number | 'choose'): Promise<SealedWord> {
  const { id, key } = await readWord(word);
  return { id, gift: (pages === 'choose' ? CHOOSE : pages) ^ key };
}

/** Finds what a word gives, or null if it's not one of them. */
export async function openWord(word: string, sealed = SEALED_WORDS): Promise<WordGift | null> {
  const { id, key } = await readWord(word);
  const found = sealed.find((each) => each.id === id);
  if (!found) return null;
  const gift = found.gift ^ key;
  return { id, pages: gift === CHOOSE ? 0 : gift, choose: gift === CHOOSE };
}
