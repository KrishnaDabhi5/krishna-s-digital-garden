import { Hero } from "@/components/home/Hero";
import { ProofStrip } from "@/components/home/ProofStrip";
import { Seo } from "@/seo/Seo";
import { personJsonLd, websiteJsonLd } from "@/seo/jsonld";

export default function Home() {
  return (
    <div className="page">
      <Seo description={"Krishna Dabhi is an AI engineer in Surat, India, building LLM apps, RAG chatbots, AI agents and workflow automation. Open to remote roles, freelance and contract work."} path="/" jsonLd={[websiteJsonLd(), personJsonLd()]} />
      <Hero />
      <ProofStrip />
    </div>
  );
}
