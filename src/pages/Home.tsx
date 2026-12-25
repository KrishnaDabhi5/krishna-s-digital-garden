import { CostSection } from "@/components/home/CostSection";
import { FinalCta } from "@/components/home/FinalCta";
import { LeadHero } from "@/components/home/LeadHero";
import { OutcomeStrip } from "@/components/home/OutcomeStrip";
import { QuestionsSection } from "@/components/home/QuestionsSection";
import { SelectedWork } from "@/components/home/SelectedWork";
import { ServicesSection } from "@/components/home/ServicesSection";
import { StepsSection } from "@/components/home/StepsSection";
import { Testimonials } from "@/components/home/Testimonials";
import { Seo } from "@/seo/Seo";
import { personJsonLd, websiteJsonLd } from "@/seo/jsonld";

export default function Home() {
  return (
    <div className="page page--lead">
      <Seo
        description="Krishna Dabhi is an AI engineer and consultant who builds automations, AI assistants and RAG chatbots that give small and mid-size businesses hours back every week. Book a free 30-minute AI audit."
        path="/"
        jsonLd={[websiteJsonLd(), personJsonLd()]}
      />
      <LeadHero />
      <OutcomeStrip />
      <CostSection />
      <ServicesSection />
      <StepsSection />
      <SelectedWork />
      <Testimonials />
      <QuestionsSection />
      <FinalCta />
    </div>
  );
}
