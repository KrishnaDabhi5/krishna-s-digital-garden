import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { DEFAULTS, type Engine } from "@/ask/engine";
import { loadEngine } from "@/ask/loadEngine";
import { NotInNotes, TypedAnswer } from "@/components/ask/AnswerView";
import { DEFAULT_SUGGESTIONS } from "@/components/ask/AskProvider";

const DEFAULT_QUESTION = "Tell me about the RAG chatbots";

/** Ask Krishna's engine laid open: the ranked passages, their scores, and the knobs that decide the answer. */
export function RagInspector() {
  const [engine, setEngine] = useState<Engine | null>(null);
  const [failed, setFailed] = useState(false);
  const [question, setQuestion] = useState(DEFAULT_QUESTION);
  const [topK, setTopK] = useState(DEFAULTS.topK);
  const [threshold, setThreshold] = useState(DEFAULTS.threshold);

  useEffect(() => {
    let live = true;
    loadEngine().then(
      (e) => live && setEngine(e),
      () => live && setFailed(true),
    );
    return () => {
      live = false;
    };
  }, []);

  const answer = useMemo(() => engine?.answer(question, { topK, threshold }) ?? null, [engine, question, topK, threshold]);
  const curated = answer?.trace.includes("Matched a curated question");

  return (
    <div className="rag">
      <label htmlFor="rag-q" className="mono-label">
        Question
      </label>
      <input id="rag-q" className="ask-form__input rag__q" value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={300} autoComplete="off" />
      <ul className="ask-suggest" aria-label="Try one">
        {DEFAULT_SUGGESTIONS.map((s) => (
          <li key={s}>
            <button type="button" className="ask-suggest__btn" aria-pressed={question === s} onClick={() => setQuestion(s)}>
              {s}
            </button>
          </li>
        ))}
      </ul>
      <div className="rag__knobs">
        <label className="rag__knob">
          <span className="mono-label">Top-k</span>
          <input type="range" aria-label="Top-k" min={1} max={8} step={1} value={topK} onChange={(e) => setTopK(Number(e.target.value))} />
          <output className="rag__val">{topK}</output>
        </label>
        <label className="rag__knob">
          <span className="mono-label">Threshold</span>
          <input type="range" aria-label="Threshold" min={0} max={1} step={0.05} value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} />
          <output className="rag__val">{threshold.toFixed(2)}</output>
        </label>
      </div>
      {failed ? (
        <NotInNotes text="Couldn't load my notes." onFollow={() => {}} />
      ) : !answer ? (
        <p className="lab-note">Loading my notes…</p>
      ) : (
        <>
          <ol className="rag__hits" aria-label="Ranked passages">
            {answer.hits.map((h, i) => {
              const below = h.norm < threshold;
              return (
                <li key={h.passage.id} className={below ? "rag__hit is-below" : "rag__hit"}>
                  <span className="rag__rank">{i + 1}</span>
                  <span className="rag__src">
                    <Link to={h.passage.href} className="text-link">
                      {h.passage.source}
                    </Link>
                    <span className="mono-label">
                      {h.passage.kind}
                      {i === 0 && curated ? " · curated match" : ""}
                    </span>
                    {below && <span className="mono-label rag__below">below threshold</span>}
                  </span>
                  <span className="rag__bar" aria-hidden="true" style={{ "--norm": h.norm, "--th": threshold } as CSSProperties}>
                    <span className="rag__fill" />
                    <span className="rag__mark" />
                  </span>
                  <span className="rag__score">
                    <span className="sr-only">BM25 score </span>
                    {h.score.toFixed(2)}
                    <span className="mono-label"> · {h.norm.toFixed(2)}</span>
                  </span>
                </li>
              );
            })}
          </ol>
          {answer.hits.length === 0 && <p className="lab-note">No passage shares a word with this question.</p>}
          <section role="region" aria-label="Inspector answer" className="rag__answer">
            {answer.status === "answered" ? <TypedAnswer answer={answer} onFollow={() => {}} /> : <NotInNotes text="That's not in my notes." onFollow={() => {}} />}
          </section>
          <ol className="ask-trace" aria-label="What ran">
            {answer.trace.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ol>
        </>
      )}
    </div>
  );
}
