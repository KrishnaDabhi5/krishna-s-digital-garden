import { useId, type CSSProperties } from "react";
import { HERO } from "@/content/hero";

type Props = { value: number; onChange: (value: number) => void };

/** The slider above the headline: low is the plain job title, high is the playful line. */
export function TemperatureControl({ value, onChange }: Props) {
  const id = useId();
  const { min, max, step } = HERO.temperature;
  const filled = `${(((value - min) / (max - min)) * 100).toFixed(1)}%`;
  return (
    <div className="temp">
      <label htmlFor={id}>temperature</label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label="Temperature: how playful the headline is"
        onChange={(event) => onChange(Number(event.currentTarget.value))}
        style={{ "--p": filled } as CSSProperties}
      />
      <output htmlFor={id}>{value.toFixed(2)}</output>
      <span className="temp__hint" aria-hidden="true">
        ← precise · playful →
      </span>
    </div>
  );
}
