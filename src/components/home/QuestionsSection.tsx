import { Reveal } from "@/components/case/Reveal";
import { QUESTIONS } from "@/content/offer";
import { SectionHead } from "./SectionHead";

export function QuestionsSection({ n = "04" }: { n?: string }) {
  return (
    <Reveal className="lead-section" aria-labelledby="questions-title">
      <SectionHead n={n} kicker="Before you book" id="questions-title">
        Questions owners <em>ask</em> me first.
      </SectionHead>
      <div className="faq">
        {QUESTIONS.map((item) => (
          <details key={item.q} className="faq__item">
            <summary>{item.q}</summary>
            <p>{item.a}</p>
          </details>
        ))}
      </div>
    </Reveal>
  );
}
