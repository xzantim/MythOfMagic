/**
 * The code words for the void. The game is open source, so neither the words nor what they give can be
 * read here. A word goes through a slow hash first. One part of the result says which entry it is, and
 * the other part unlocks the gift. To add a word, seal it with `sealWord`, and put only the result here.
 */
export interface SealedWord {
  id: string;
  gift: number;
  /** The high byte of the gift, for numbers over 255. The oldest words don't have one. */
  more?: number;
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
  { id: '0b0e2d573d89485dec31c9f3e2dc8a50', gift: 202, more: 245 },
  { id: '25799e63421e94407efc33f8f8897962', gift: 65, more: 65 },
  { id: '27ab3dda723e12e4463be32fb9c0c6c2', gift: 44, more: 92 },
  { id: '3deb657918141d55a0c3e821bf701d9d', gift: 185, more: 9 },
  { id: '4399691082942ce10f2880bd393495dc', gift: 120, more: 66 },
  { id: '478e699d1fd0aa18f9220ed1589e6a40', gift: 235, more: 209 },
  { id: '5f74bf782dfc604487b5e583913deb95', gift: 134, more: 206 },
  { id: '91b54f2ea4933d2e5f750d3e46fdcda6', gift: 161, more: 30 },
  { id: 'a1d80243cca3a06f0b956dbf099ff433', gift: 199, more: 93 },
  { id: 'a74dca0e9b029fe5b7f4d4d9e946cfdc', gift: 175, more: 98 },
  { id: 'bd54340e020b159a54b51cd1926625de', gift: 134, more: 62 },
];

/** So slow that trying out a long list of words takes a very long time. For one word it's a moment. */
const ROUNDS = 1_000_000;
/** The number that stands for one boat of each colour. Anything else is a number of pages. */
const CHOOSE = 255;

async function readWord(word: string): Promise<{ id: string; key: number; high: number }> {
  const bytes = new TextEncoder();
  const plain = word.trim().replace(/\s+/g, ' ').toUpperCase();
  const secret = await crypto.subtle.importKey('raw', bytes.encode(plain), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const salt = bytes.encode('myth-of-magic/void');
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ROUNDS },
    secret,
    144,
  );
  const all = [...new Uint8Array(bits)];
  const id = all.slice(1, 17).map((byte) => byte.toString(16).padStart(2, '0'));
  return { id: id.join(''), key: all[0], high: all[17] };
}

/** Makes the entry for a new word. Pages can go up to 65,535, but not be 255. */
export async function sealWord(word: string, pages: number | 'choose'): Promise<SealedWord> {
  const { id, key, high } = await readWord(word);
  const gift = pages === 'choose' ? CHOOSE : pages;
  return { id, gift: (gift & 255) ^ key, more: (gift >> 8) ^ high };
}

/** Finds what a word gives, or null if it's not one of them. */
export async function openWord(word: string, sealed = SEALED_WORDS): Promise<WordGift | null> {
  const { id, key, high } = await readWord(word);
  const found = sealed.find((each) => each.id === id);
  if (!found) return null;
  const more = found.more === undefined ? 0 : found.more ^ high;
  const gift = more * 256 + (found.gift ^ key);
  return { id, pages: gift === CHOOSE ? 0 : gift, choose: gift === CHOOSE };
}
