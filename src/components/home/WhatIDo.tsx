import { Link } from "react-router-dom";
import { Reveal } from "@/components/case/Reveal";
import { SERVICES } from "@/content/home";

export function WhatIDo() {
  return (
    <Reveal className="home-section" aria-labelledby="home-services">
      <h2 id="home-services" className="section-title">
        What I do
      </h2>
      <ul className="services">
        {SERVICES.map((s) => (
          <li key={s.href}>
            <Link to={s.href} className="service">
              <h3 className="service__title">{s.title}</h3>
              <p>{s.blurb}</p>
              <b className="door__arr" aria-hidden="true">→</b>
            </Link>
          </li>
        ))}
      </ul>
    </Reveal>
  );
}
