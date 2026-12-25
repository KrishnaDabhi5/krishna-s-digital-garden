// Writes src/content/generated/project-map.json from the projects. Run: npm run map
import fs from "node:fs";
import { computeProjectMap, meanDistances } from "../src/content/projectMap";
import { projects } from "../src/content/projects";

const map = computeProjectMap(projects);
fs.writeFileSync("src/content/generated/project-map.json", JSON.stringify(map, null, 2) + "\n");
const { same, different } = meanDistances(projects, map.points);
console.log(`method: ${map.method}; mean distance, same area ${same.toFixed(3)}, different areas ${different.toFixed(3)}`);
