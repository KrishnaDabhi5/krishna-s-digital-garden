import { Seo } from "@/seo/Seo";
import { labJsonLd } from "@/seo/jsonld";
import { StreamTitle } from "@/components/site/StreamTitle";
import { DemoCard } from "@/components/lab/DemoCard";
import { PageCheck } from "@/components/lab/PageCheck";
import { RagInspector } from "@/components/lab/RagInspector";
import { TokenizerPlayground } from "@/components/lab/TokenizerPlayground";

const DEMOS = [
  {
    id: "tokenizer",
    name: "Tokenizer playground",
    description: "Language models read text as tokens, not letters. Type anything to see how GPT-4o's o200k tokenizer splits it, with each token's real id.",
  },
  {
    id: "rag-inspector",
    name: "RAG inspector",
    description:
      "The engine behind Ask Krishna, opened up: BM25 ranks this site's passages, and only those above the threshold may be quoted. Move the knobs and watch the answer change.",
  },
  {
    id: "page-check",
    name: "AEO/GEO page check",
    description:
      "The checks I run when I set a site up to be found and quoted: title, description, headings, canonical URL, indexing, language, Open Graph, JSON-LD, FAQ markup, alt text and length. It reads HTML you paste, in your browser.",
  },
];
const intro = (id: string) => DEMOS.find((d) => d.id === id)!.description;

export default function Lab() {
  return (
    <div className="page page--narrow lab">
      <Seo title="Lab" description={"Small AI demos by Krishna Dabhi that run in your browser: a tokenizer, a RAG inspector and an AEO/GEO page check."} path="/lab" jsonLd={labJsonLd(DEMOS)} />
      <StreamTitle text="Lab" />
      <p className="lede">Small things that run in your browser. Each one says whether it's live, a replay or an illustration.</p>
      <DemoCard
        id="tokenizer"
        status="live"
        title="Tokenizer playground"
        intro={intro("tokenizer")}
      >
        <TokenizerPlayground />
      </DemoCard>
      <DemoCard
        id="rag-inspector"
        status="live"
        title="RAG inspector"
        intro={intro("rag-inspector")}
      >
        <RagInspector />
      </DemoCard>
      <DemoCard
        id="page-check"
        status="live"
        title="AEO/GEO page check"
        intro={intro("page-check")}
      >
        <PageCheck />
      </DemoCard>
    </div>
  );
}
