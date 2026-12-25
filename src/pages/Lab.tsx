import { Seo } from "@/seo/Seo";
import { StreamTitle } from "@/components/site/StreamTitle";
import { DemoCard } from "@/components/lab/DemoCard";
import { RagInspector } from "@/components/lab/RagInspector";
import { TokenizerPlayground } from "@/components/lab/TokenizerPlayground";

export default function Lab() {
  return (
    <div className="page page--narrow lab">
      <Seo title="Lab" description={"Small AI demos by Krishna Dabhi that run in your browser: a tokenizer, a RAG inspector and an AEO/GEO page check."} path="/lab" />
      <StreamTitle text="Lab" />
      <p className="lede">Small things that run in your browser. Each one says whether it's live, a replay or an illustration.</p>
      <DemoCard
        id="tokenizer"
        status="live"
        title="Tokenizer playground"
        intro="Language models read text as tokens, not letters. Type anything to see how GPT-4o's o200k tokenizer splits it, with each token's real id."
      >
        <TokenizerPlayground />
      </DemoCard>
      <DemoCard
        id="rag-inspector"
        status="live"
        title="RAG inspector"
        intro="The engine behind Ask Krishna, opened up: BM25 ranks this site's passages, and only those above the threshold may be quoted. Move the knobs and watch the answer change."
      >
        <RagInspector />
      </DemoCard>
      <DemoCard id="page-check" status="live" title="AEO/GEO page check" intro="Paste a page's HTML and see what search engines and AI answer engines can read.">
        <p className="lab-note">Coming in this release.</p>
      </DemoCard>
    </div>
  );
}
