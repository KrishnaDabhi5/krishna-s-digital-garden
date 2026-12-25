/**
 * Frontmatter where every line is `key: <JSON value>`, between two `---` lines.
 * No imports, so Node scripts can load this file directly.
 */
export function parseFrontmatter(raw: string): { data: Record<string, unknown>; body: string } {
  const text = raw.replace(/\r\n/g, "\n");
  if (!text.startsWith("---\n")) throw new Error("Frontmatter must start with a --- line");
  const end = text.indexOf("\n---", 3);
  if (end === -1) throw new Error("Frontmatter has no closing --- line");
  const data: Record<string, unknown> = {};
  for (const line of text.slice(4, end).split("\n")) {
    if (!line.trim()) continue;
    const match = /^([A-Za-z][\w-]*):\s(.*)$/.exec(line);
    if (!match) throw new Error(`Frontmatter line is not "key: <JSON>": ${line}`);
    try {
      data[match[1]] = JSON.parse(match[2]);
    } catch {
      throw new Error(`Frontmatter value for "${match[1]}" is not JSON: ${match[2]}`);
    }
  }
  const afterClose = text.indexOf("\n", end + 4);
  const body = afterClose === -1 ? "" : text.slice(afterClose + 1).replace(/^\n+/, "");
  return { data, body };
}
