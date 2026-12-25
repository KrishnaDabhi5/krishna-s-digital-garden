// Splits each hero headline into real GPT-4o tokens (o200k_base) and writes
// src/content/generated/headline-tokens.json, and counts the tokens and words of every
// local post into src/content/generated/post-stats.json. Run with `npm run tokens` after
// changing a headline in src/content/hero.ts or a post in src/content/posts/; a test fails until you do.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { decode, encode } from "gpt-tokenizer/encoding/o200k_base";
import { parseFrontmatter } from "../src/content/frontmatter.ts";
import { HERO } from "../src/content/hero.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const out = resolve(root, "src/content/generated/headline-tokens.json");

function tokenize({ text, italic }) {
  const ranges = italic.map((word) => {
    const start = text.indexOf(word);
    if (start < 0) throw new Error(`Italic word "${word}" is not in "${text}"`);
    return [start, start + word.length];
  });
  const tokens = [];
  let ids = [];
  let offset = 0;
  for (const id of encode(text)) {
    ids.push(id);
    const piece = decode(ids);
    // A token can end partway through a character (U+FFFD): join it with the next one.
    if (piece.includes("\uFFFD")) continue;
    const end = offset + piece.length;
    tokens.push({ text: piece, ids, italic: ranges.some(([a, b]) => offset < b && end > a) });
    offset = end;
    ids = [];
  }
  if (ids.length > 0) throw new Error(`"${text}" ends partway through a character`);
  if (tokens.map((t) => t.text).join("") !== text) throw new Error(`Tokens of "${text}" do not join back to it`);
  return { text, tokens };
}

const data = { encoding: "o200k_base", bands: HERO.bands.map(tokenize) };
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, `${JSON.stringify(data, null, 2)}\n`);
for (const band of data.bands) console.log(band.tokens.map((t) => (t.italic ? `[${t.text}]` : t.text)).join("|"));

// Post stats, keyed by the file name, which is the post's slug.
const postsDir = resolve(root, "src/content/posts");
const posts = {};
for (const file of readdirSync(postsDir).filter((f) => f.endsWith(".md")).sort()) {
  const { body } = parseFrontmatter(readFileSync(resolve(postsDir, file), "utf8"));
  posts[file.slice(0, -3)] = { tokens: encode(body).length, words: body.split(/\s+/).filter(Boolean).length };
}
writeFileSync(resolve(root, "src/content/generated/post-stats.json"), `${JSON.stringify({ encoding: "o200k_base", posts }, null, 2)}\n`);
console.log(`post stats: ${Object.keys(posts).length} posts`);
