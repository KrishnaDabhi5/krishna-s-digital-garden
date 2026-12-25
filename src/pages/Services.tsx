import { FinalCta } from "@/components/home/FinalCta";
import { QuestionsSection } from "@/components/home/QuestionsSection";
import { ServicesSection } from "@/components/home/ServicesSection";
import { StepsSection } from "@/components/home/StepsSection";
import { AuditButton } from "@/components/home/AuditButton";
import { Seo } from "@/seo/Seo";
import { servicesJsonLd } from "@/seo/jsonld";

export default function Services() {
  return (
    <div className="page page--lead">
      <Seo
        title="Services & AI consulting"
        description="Workflow automation, AI assistants, SEO/AEO/GEO and custom AI apps for small and mid-size businesses, plus AI strategy consulting. It starts with a free 30-minute AI audit."
        path="/services"
        jsonLd={[servicesJsonLd()]}
      />
      <header className="lead-hero lead-hero--page">
        <div className="lead-hero__copy">
          <p className="mono-label lead-hero__qual">Services &amp; consulting</p>
          <h1 className="lead-hero__title lead-hero__title--page">
            AI that does the busywork, <em>built</em> around your business.
          </h1>
          <p className="lead-hero__lede">
            Every engagement starts with a free audit and a written plan. From there you choose: a strategy sprint, a fixed-price build, or an
            AI partner on call each month.
          </p>
          <div className="lead-hero__ctas">
            <AuditButton />
          </div>
        </div>
      </header>
      <ServicesSection />
      <StepsSection />
      <QuestionsSection />
      <FinalCta />
    </div>
  );
}
