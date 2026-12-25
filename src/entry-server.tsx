import { renderToString } from "react-dom/server";
import { HelmetProvider, type HelmetServerState } from "react-helmet-async";
import { StaticRouter } from "react-router-dom/server";
import App from "./App";

export { buildLlmsTxt, buildRobots, buildRss, buildSitemap, buildSpaHead } from "./prerender/feeds";
export { getPrerenderRoutes } from "./prerender/routes";

// Collect head tags into the context instead of touching a document.
HelmetProvider.canUseDOM = false;

/** Renders one URL to HTML plus the head tags its <Seo> asked for. Used by scripts/prerender.mjs. */
export function render(url: string): { html: string; head: string } {
  const context: { helmet?: HelmetServerState } = {};
  const html = renderToString(
    <HelmetProvider context={context}>
      <StaticRouter location={url} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <App />
      </StaticRouter>
    </HelmetProvider>,
  );
  const helmet = context.helmet;
  const head = helmet ? [helmet.title, helmet.meta, helmet.link, helmet.script].map((part) => part.toString()).join("") : "";
  return { html, head };
}
