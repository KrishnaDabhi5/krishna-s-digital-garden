export const words = (n: number) => Array.from({ length: n }, (_, i) => `word${i}`).join(' ');
const ld = (o: unknown) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`;
/** A page that passes every check: the page-check tests and the Lab test share it. */
export const GOOD = `<!doctype html><html lang="en"><head>
<title>Krishna Dabhi — AI Engineer</title>
<meta name="description" content="AI engineer building RAG chatbots, AI agents and workflow automation for teams that want less busywork.">
<link rel="canonical" href="https://example.com/">
<meta property="og:title" content="Krishna Dabhi"><meta property="og:description" content="AI engineer"><meta property="og:image" content="https://example.com/og.png">
${ld({ '@context': 'https://schema.org', '@type': 'Person', name: 'Krishna Dabhi' })}
${ld({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: [] })}
</head><body><main><h1>Hello</h1><h2>Work</h2><h3>Detail</h3><p>${words(320)}</p><img src="a.png" alt="A chart"></main></body></html>`;

