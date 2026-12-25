// Writes src/content/generated/ask-index.json, the passages Ask Krishna searches.
// Run with `npm run ask-index` after changing the profile, projects, posts, services or FAQ;
// a test fails while the file is out of date.
import fs from "node:fs";
import path from "node:path";
import { buildPassages } from "../src/ask/passages";

const out = path.resolve("src/content/generated/ask-index.json");
const passages = buildPassages();
fs.writeFileSync(out, JSON.stringify({ version: 1, passages }, null, 2) + "\n");
console.log(`ask index: ${passages.length} passages`);
