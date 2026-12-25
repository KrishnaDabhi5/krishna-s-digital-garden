import { INTENTS, type Intent } from "@/content/contact";

/** Four cards, one per reason to get in touch; native radios underneath, so arrow keys work. */
export function IntentCards({ value, onChange }: { value: Intent; onChange: (intent: Intent) => void }) {
  return (
    <fieldset className="intent-cards">
      <legend className="mono-label">What is this about?</legend>
      <div role="radiogroup" aria-label="What is this about?" className="intent-cards__grid">
        {INTENTS.map((intent) => (
          <label key={intent.id} className="intent-card">
            <input type="radio" name="intent" value={intent.id} checked={value === intent.id} onChange={() => onChange(intent.id)} />
            <span className="intent-card__label">{intent.label}</span>
            <span className="intent-card__blurb">{intent.blurb}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
