import type { Project } from "@/content/schema";

/** Three questions about one project, for its "Ask about this project" button. */
export function suggestionsFor(project: Project): string[] {
  const client = project.client?.shown ? project.client.name : undefined;
  const name = client ?? project.title;
  return [client ? `What did you build for ${name}?` : `How did you build ${name}?`, `What stack did ${name} use?`, `What was the result of ${name}?`];
}
