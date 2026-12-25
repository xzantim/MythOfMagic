/** What a packed save starts with, so that the game can tell it from an ordinary one. */
const MARK = 'packed:';

/**
 * Makes a long text short enough for an email, in letters that no mail program changes. A browser
 * that can't do this gives the text back as it was.
 */
export async function pack(text: string): Promise<string> {
  if (typeof CompressionStream === 'undefined') return text;
  const bytes = await send(new TextEncoder().encode(text), new CompressionStream('gzip'));
  let letters = '';
  for (const byte of bytes) letters += String.fromCharCode(byte);
  return MARK + btoa(letters);
}

/** Turns a packed text back into what it was. Any other text comes back unchanged. */
export async function unpack(text: string): Promise<string> {
  // An email may have broken the long line into short ones.
  const letters = text.replace(/\s/g, '');
  if (!letters.startsWith(MARK)) return text;
  try {
    const bytes = Uint8Array.from(atob(letters.slice(MARK.length)), (each) => each.charCodeAt(0));
    return new TextDecoder().decode(await send(bytes, new DecompressionStream('gzip')));
  } catch {
    return text; // a part is missing, and then it isn't a backup
  }
}

/** Sends bytes through a stream that changes them, and collects what comes out. */
async function send(
  bytes: Uint8Array<ArrayBuffer>,
  through: CompressionStream | DecompressionStream,
): Promise<Uint8Array> {
  const writer = through.writable.getWriter();
  // If something goes wrong, reading fails too, and that is where it's noticed.
  writer.write(bytes).catch(() => undefined);
  writer.close().catch(() => undefined);
  return new Uint8Array(await new Response(through.readable).arrayBuffer());
}
