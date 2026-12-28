// «Прибрати зайві фото» in the admin: which files of the photo storage nothing on the site uses.
// Deleting is for good, so every doubt keeps the file.

export type StoredFile = { name: string; size: number; createdAt: string };

/** Fresh uploads may belong to a product or an article that is not saved yet. */
export const KEEP_DAYS = 7;

const baseName = (path: string) => path.slice(path.lastIndexOf("/") + 1);
const decode = (s: string) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};

/**
 * Files not mentioned anywhere in `texts` (all rows of products, articles, home blocks… as text).
 * Compared by the file name alone, so a photo stays whatever form its address has.
 */
export function findUnused(files: StoredFile[], texts: string[], now = Date.now()): StoredFile[] {
  const blob = texts.join("\n");
  const mentioned = new Set<string>();
  for (const [token] of blob.matchAll(/[^\s"'\\/?#&()<>,]+\.[a-z0-9]{2,5}/gi)) {
    mentioned.add(token);
    // Inside another address (wsrv.nl/?url=https%3A%2F%2F…) the slashes are encoded too.
    mentioned.add(baseName(decode(token)));
  }
  const border = now - KEEP_DAYS * 24 * 60 * 60 * 1000;
  return files.filter((f) => {
    const created = Date.parse(f.createdAt);
    if (!Number.isFinite(created) || created > border) return false;
    const base = baseName(f.name);
    if (!base || base.startsWith(".")) return false; // folder markers of Supabase
    if (mentioned.has(base)) return false;
    // Unusual names (spaces, brackets) are looked up in the whole text, plain and encoded.
    return /^[\w.-]+$/.test(base) || !(blob.includes(base) || blob.includes(encodeURIComponent(base)) || blob.includes(encodeURI(base)));
  });
}

/** «watch-casio · 12 фото» rows: the folder is the address of the product the photos were uploaded for. */
export function byFolder(files: StoredFile[]) {
  const map = new Map<string, { folder: string; count: number; size: number }>();
  for (const f of files) {
    const folder = f.name.includes("/") ? f.name.slice(0, f.name.lastIndexOf("/")) : "без папки";
    const row = map.get(folder) ?? { folder, count: 0, size: 0 };
    row.count++;
    row.size += f.size;
    map.set(folder, row);
  }
  return [...map.values()].sort((a, b) => b.size - a.size);
}

export const totalSize = (files: StoredFile[]) => files.reduce((sum, f) => sum + f.size, 0);
export const megabytes = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(bytes < 10 * 1024 * 1024 ? 1 : 0)} МБ`;
