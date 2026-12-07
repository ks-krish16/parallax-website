import Arrow from "./Arrow";
import React, { useState } from "react";
const addresses = [
  "ksharma200514@gmail.com",
  "pbhusan23@gmail.com",
  "sharma7.akshat@gmail.com",
];
export default function Contact() {
  const [draft, setDraft] = useState(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setError("");
    setDraft(null);
    setBusy(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Please check your inquiry.");
      setDraft(
        "mailto:" +
          data.recipient +
          "?subject=" +
          encodeURIComponent(result.subject) +
          "&body=" +
          encodeURIComponent(result.body),
      );
    } catch (err) {
      setError(
        err instanceof TypeError
          ? "Connection unavailable. Try again or use an email address below."
          : err.message,
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section id="contact" className="section container contact">
      <div>
        <p className="eyebrow">
          <span className="dash" />
          Contact
        </p>
        <h2>Connect with us</h2>
        <p className="body">
          Get in touch about a prototype, a research question or a
          collaboration.
        </p>
      </div>
      <div>
        <form
          onSubmit={submit}
          onChange={() => {
            setDraft(null);
            setError("");
          }}
        >
          <div className="form-pair">
            <label>
              Name
              <input required name="name" autoComplete="name" maxLength={100} />
            </label>
            <label>
              Email
              <input
                required
                type="email"
                name="email"
                autoComplete="email"
                maxLength={254}
              />
            </label>
          </div>
          <label>
            Organisation (optional)
            <input
              name="organisation"
              autoComplete="organization"
              maxLength={160}
            />
          </label>
          <label>
            Message
            <textarea required rows={4} maxLength={1800} name="message" />
          </label>
          <label>
            Send to
            <select name="recipient">
              {addresses.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </label>
          <label className="trap" aria-hidden="true">
            Website
            <input tabIndex={-1} autoComplete="off" name="website" />
          </label>
          <p className="form-note">
            Prepare a draft, then send it from your email app.
          </p>
          <button disabled={busy} className="primary">
            {busy ? "Preparing…" : "Prepare email draft"}
          </button>
          <div role="status">
            {draft && (
              <p>
                Your draft is ready.{" "}
                <a className="text-link" href={draft}>
                  Open email app <Arrow diagonal />
                </a>
              </p>
            )}
          </div>
          {error && <p role="alert">{error}</p>}
        </form>
        <div className="contact-addresses">
          {addresses.map((a) => (
            <a key={a} href={"mailto:" + a}>
              {a}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
