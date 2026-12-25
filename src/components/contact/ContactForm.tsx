import { useId, useRef, useState, type ReactNode } from "react";
import {
  BUDGETS,
  buildMailto,
  isProject,
  isRole,
  submitContact,
  TIMELINES,
  validateContact,
  type ContactErrors,
  type ContactValues,
  type Intent,
} from "@/content/contact";
import { site } from "@/content/site";

const EMPTY: ContactValues = { name: "", email: "", company: "", message: "", what: "", timeline: "", budget: "", roleTitle: "", jobUrl: "", website: "" };

/** The form service (Vercel env vars override the defaults in site.ts). */
const FORM = {
  endpoint: import.meta.env.VITE_FORM_ENDPOINT || site.form.endpoint,
  key: import.meta.env.VITE_FORM_KEY || site.form.key,
};
/** True when a form service is configured; otherwise Send hands the message to the visitor's email app. */
const DIRECT = Boolean(FORM.endpoint && FORM.key);

type Status = "idle" | "sending" | "sent" | "mailto" | "error";
const MESSAGES: Record<Exclude<Status, "idle" | "sending">, string> = {
  sent: "Thanks — I'll reply within two working days.",
  mailto: "Your email app should open with the message ready. If it doesn't, copy my email above.",
  error: "That didn't send. Please email me instead.",
};

type FieldProps = {
  name: keyof ContactValues;
  label: string;
  errors: ContactErrors;
  children: (props: { id: string; "aria-invalid"?: true; "aria-describedby"?: string }) => ReactNode;
};

function Field({ name, label, errors, children }: FieldProps) {
  const id = `contact-${name}`;
  const error = errors[name];
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children({ id, ...(error ? { "aria-invalid": true, "aria-describedby": `${id}-error` } : {}) })}
      {error && (
        <p id={`${id}-error`} className="field__error">
          {error}
        </p>
      )}
    </div>
  );
}

/** The contact form for the chosen intent. Sends through the form service if configured, else opens a mailto. */
export function ContactForm({ intent }: { intent: Intent }) {
  const [values, setValues] = useState<ContactValues>(EMPTY);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const summary = useRef<HTMLDivElement>(null);
  const formId = useId();
  const set = (name: keyof ContactValues) => (e: { target: { value: string } }) => setValues((v) => ({ ...v, [name]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const found = validateContact(intent, values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setStatus("idle");
      requestAnimationFrame(() => summary.current?.focus());
      return;
    }
    setStatus("sending");
    const result = await submitContact(intent, values, FORM);
    if (result === "mailto") window.location.href = buildMailto(intent, values);
    // A filled spam trap gets the same thanks, and nothing was sent.
    setStatus(result === "spam" ? "sent" : result);
  };

  const errorList = Object.values(errors);
  return (
    <form className="contact-form" noValidate onSubmit={submit} aria-describedby={`${formId}-note`}>
      {errorList.length > 0 && (
        <div ref={summary} role="alert" tabIndex={-1} className="form-errors">
          <p>Please fix these:</p>
          <ul>
            {errorList.map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        </div>
      )}
      <div className="form-grid">
        <Field name="name" label="Name" errors={errors}>
          {(p) => <input {...p} type="text" autoComplete="name" value={values.name} onChange={set("name")} />}
        </Field>
        <Field name="email" label="Email" errors={errors}>
          {(p) => <input {...p} type="email" autoComplete="email" value={values.email} onChange={set("email")} />}
        </Field>
        <Field name="company" label="Company (optional)" errors={errors}>
          {(p) => <input {...p} type="text" autoComplete="organization" value={values.company} onChange={set("company")} />}
        </Field>
        {isRole(intent) && (
          <>
            <Field name="roleTitle" label="Role title" errors={errors}>
              {(p) => <input {...p} type="text" value={values.roleTitle} onChange={set("roleTitle")} />}
            </Field>
            <Field name="jobUrl" label="Job description link (optional)" errors={errors}>
              {(p) => <input {...p} type="url" inputMode="url" value={values.jobUrl} onChange={set("jobUrl")} />}
            </Field>
          </>
        )}
        {isProject(intent) && (
          <>
            <Field name="what" label="What should it do?" errors={errors}>
              {(p) => <input {...p} type="text" value={values.what} onChange={set("what")} />}
            </Field>
            <Field name="timeline" label="Timeline" errors={errors}>
              {(p) => (
                <select {...p} value={values.timeline} onChange={set("timeline")}>
                  <option value="">Pick one</option>
                  {TIMELINES.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              )}
            </Field>
            <Field name="budget" label="Budget (optional)" errors={errors}>
              {(p) => (
                <select {...p} value={values.budget} onChange={set("budget")}>
                  <option value="">Prefer not to say</option>
                  {BUDGETS.map((b) => (
                    <option key={b}>{b}</option>
                  ))}
                </select>
              )}
            </Field>
          </>
        )}
      </div>
      <Field name="message" label="Message" errors={errors}>
        {(p) => <textarea {...p} rows={6} value={values.message} onChange={set("message")} />}
      </Field>
      <div className="trap" aria-hidden="true">
        <label htmlFor="contact-website">Leave this empty</label>
        <input id="contact-website" type="text" tabIndex={-1} autoComplete="off" value={values.website} onChange={set("website")} />
      </div>
      <div className="contact-form__actions">
        <button type="submit" className="door door--primary" disabled={status === "sending"}>
          <span>{status === "sending" ? "Sending…" : "Send"}</span>
        </button>
        <p id={`${formId}-note`} className="mono-label">
          {DIRECT ? "Goes straight to my inbox." : "Send opens your email app with the message ready."} No phone number needed.
        </p>
      </div>
      <p role="status" className="contact-form__status">
        {status !== "idle" && status !== "sending" ? MESSAGES[status] : ""}
      </p>
    </form>
  );
}
