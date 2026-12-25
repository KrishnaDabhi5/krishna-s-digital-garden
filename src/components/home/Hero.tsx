import { useState } from "react";
import { HERO, bandOf } from "@/content/hero";
import { DetectionPortrait } from "./DetectionPortrait";
import { TemperatureControl } from "./TemperatureControl";
import { TokenHeadline } from "./TokenHeadline";
import { Doors } from "./Doors";

/** The top of Home: eyebrow, temperature, token headline, lede, the two doors (hire me, or bring a project) and the portrait. */
export function Hero() {
  const [temperature, setTemperature] = useState(HERO.temperature.initial);
  return (
    <section className="hero">
      <div className="hero__copy">
        <p className="mono-label hero__eyebrow">{HERO.eyebrow}</p>
        <TemperatureControl value={temperature} onChange={setTemperature} />
        <TokenHeadline band={bandOf(temperature)} temperature={temperature} />
        <p className="lede hero__lede">{HERO.lede}</p>
        <Doors />
      </div>
      <DetectionPortrait temperature={temperature} />
    </section>
  );
}
