import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { Answer, Engine } from "@/ask/engine";
import { loadEngine } from "@/ask/loadEngine";
import { NotInNotes, TypedAnswer } from "./AnswerView";
import { useAskState } from "./AskProvider";

const FOOTER = "Runs in your browser. Nothing you type leaves this page.";

type Load = { state: "loading" } | { state: "ready"; engine: Engine } | { state: "error" };

/** The Ask Krishna dialog: a question box, suggestions, and a cited answer with its trace. */
export function AskPalette() {
  const { isOpen, setOpen, session, suggestions, query, returnFocus } = useAskState();
  const [load, setLoad] = useState<Load>({ state: "loading" });
  const [input, setInput] = useState("");
  const [answer, setAnswer] = useState<Answer | null>(null);
  const pending = useRef<string | null>(null);
  // A closed palette has nothing to prerender, and Radix's layout effects only warn on the server.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!isOpen) return;
    setInput(query);
    setAnswer(null);
    pending.current = query.trim() ? query : null;
    let live = true;
    setLoad((l) => (l.state === "ready" ? l : { state: "loading" }));
    loadEngine().then(
      (engine) => live && setLoad({ state: "ready", engine }),
      () => live && setLoad({ state: "error" }),
    );
    return () => {
      live = false;
    };
  }, [isOpen, session, query]);

  useEffect(() => {
    if (load.state === "ready" && pending.current) {
      setAnswer(load.engine.answer(pending.current));
      pending.current = null;
    }
  }, [load]);

  const run = (q: string) => {
    setInput(q);
    if (load.state === "ready") setAnswer(load.engine.answer(q));
    else pending.current = q;
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    run(input);
  };
  const close = () => setOpen(false);

  if (!mounted) return null;
  return (
    <Dialog.Root open={isOpen} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="ask-overlay" />
        <Dialog.Content
          className="ask-panel"
          aria-describedby={undefined}
          onCloseAutoFocus={(e) => {
            const back = returnFocus.current;
            if (back?.isConnected) {
              e.preventDefault();
              back.focus();
            }
          }}
        >
          <div className="ask-panel__head">
            <Dialog.Title className="mono-label">Ask Krishna</Dialog.Title>
            <Dialog.Close className="icon-btn ask-panel__close" aria-label="Close">
              <X className="h-4 w-4" aria-hidden="true" />
            </Dialog.Close>
          </div>
          <form className="ask-form" onSubmit={submit} role="search">
            <label htmlFor="ask-input" className="sr-only">
              Your question
            </label>
            <input id="ask-input" className="ask-form__input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about my work, skills or availability" autoComplete="off" maxLength={300} />
            <button type="submit" className="ask-form__submit">
              Ask
            </button>
          </form>
          <ul className="ask-suggest" aria-label="Suggested questions">
            {suggestions.map((s) => (
              <li key={s}>
                <button type="button" className="ask-suggest__btn" onClick={() => run(s)}>
                  {s}
                </button>
              </li>
            ))}
          </ul>
          <div className="ask-body" aria-live="polite">
            {load.state === "loading" && <p className="ask-status">Loading my notes…</p>}
            {load.state === "error" && <NotInNotes text="Couldn't load my notes." onFollow={close} />}
            {answer && (
              <section role="region" aria-label="Answer" className="ask-answer" key={`${session}-${answer.trace[1]}`}>
                <ol className="ask-trace" aria-label="What ran">
                  {answer.trace.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ol>
                {answer.hits.length > 0 && (
                  <ul className="ask-hits" aria-label="Top passages">
                    {answer.hits.map((h) => (
                      <li key={h.passage.id} className="ask-hit">
                        <span className="ask-hit__source">{h.passage.source}</span>
                        <span className="ask-hit__bar" aria-hidden="true">
                          <span style={{ width: `${Math.round(h.norm * 100)}%` }} />
                        </span>
                        <span className="ask-hit__score">{h.norm.toFixed(2)}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {answer.status === "answered" ? <TypedAnswer answer={answer} onFollow={close} /> : <NotInNotes text="That's not in my notes." onFollow={close} />}
              </section>
            )}
          </div>
          <p className="ask-foot">{FOOTER}</p>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
