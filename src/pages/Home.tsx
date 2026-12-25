import { Hero } from "@/components/home/Hero";
import { ClosingDoors } from "@/components/home/ClosingDoors";
import { LatestWriting } from "@/components/home/LatestWriting";
import { ProofStrip } from "@/components/home/ProofStrip";
import { SelectedWork } from "@/components/home/SelectedWork";
import { WhatIDo } from "@/components/home/WhatIDo";
import { Seo } from "@/seo/Seo";
import { personJsonLd, websiteJsonLd } from "@/seo/jsonld";

export default function Home() {
  return (
    <div className="page">
      <Seo description={"Krishna Dabhi is an AI engineer in Surat, India, building LLM apps, RAG chatbots, AI agents and workflow automation. Open to remote roles, freelance and contract work."} path="/" jsonLd={[websiteJsonLd(), personJsonLd()]} />
      <Hero />
      <ProofStrip />
      <SelectedWork />
      <WhatIDo />
      <LatestWriting />
      <ClosingDoors />
    </div>
  );
}
