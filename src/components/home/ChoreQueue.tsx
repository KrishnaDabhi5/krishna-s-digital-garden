import { useEffect, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion";

/** An illustration, not client data: a typical Monday list that an AI assistant ticks off. */
const CHORES: [string, number][] = [
  ["Copy 34 new leads into the CRM", 2.5],
  ['Reply to "Do you ship to Canada?" ×18', 3],
  ["Chase unpaid invoices", 1.5],
  ["Build the Monday sales report", 4],
  ["Send follow-ups to cold leads", 6],
  ["Update stock in the spreadsheet", 6.5],
];
const STEP_MS = 1500;
const LOOP_MS = 12000;

/** Ticks the chores off one by one and adds up the hours. Without JavaScript or with reduced motion it shows the end state. */
export function ChoreQueue() {
  const [done, setDone] = useState(CHORES.length);
  const [running, setRunning] = useState(-1);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    let timers: number[] = [];
    const run = () => {
      timers.forEach(clearTimeout);
      timers = [];
      setDone(0);
      setRunning(-1);
      CHORES.forEach((_, i) => {
        timers.push(window.setTimeout(() => setRunning(i), 900 + i * STEP_MS));
        timers.push(window.setTimeout(() => { setDone(i + 1); setRunning(-1); }, 900 + i * STEP_MS + 1100));
      });
    };
    run();
    const loop = window.setInterval(run, LOOP_MS);
    return () => {
      timers.forEach(clearTimeout);
      clearInterval(loop);
    };
  }, []);

  const hours = CHORES.slice(0, done).reduce((sum, [, h]) => sum + h, 0);
  const status = done === CHORES.length ? "all done" : running >= 0 || done > 0 ? "working" : "starting";

  return (
    <figure className="chores" aria-label="Illustration: an AI assistant working through a Monday to-do list">
      <div className="chores__top">
        <span className="mono-label">Monday, 9:00 · your to-do list</span>
        <span className="mono-label">AI assistant: {status}</span>
      </div>
      <ul className="chores__list">
        {CHORES.map(([name, h], i) => (
          <li key={name} className={["chore", i < done && "is-done", i === running && "is-running"].filter(Boolean).join(" ")}>
            <span className="chore__box" aria-hidden="true">{i < done ? "✓" : ""}</span>
            <span className="chore__name">{name}</span>
            <span className="chore__h">{h} h</span>
          </li>
        ))}
      </ul>
      <div className="chores__meter">
        <div>
          <span className="mono-label">Hours given back this week</span>
          <b className="chores__hours" aria-live="off">
            {hours}
            <small> h</small>
          </b>
        </div>
        <figcaption className="mono-label">Illustration</figcaption>
      </div>
    </figure>
  );
}
