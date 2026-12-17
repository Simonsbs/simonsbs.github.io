import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  Copy,
  LoaderCircle,
  Mail,
  MapPin,
  Phone,
  Send,
} from "lucide-react";
import { Github, Linkedin } from "./BrandIcons";
import { profile } from "../data/portfolio";
import { trackEvent } from "../analytics";
import { useInteractive } from "./UI";
import { contactEndpoint } from "../data/contact";
import Turnstile, { isLoopback } from "./Turnstile";

const errors = {
  validation: "Please check your name, email, subject and message.",
  verification:
    "Verification failed. Complete the new security check and try again.",
  rate_limited:
    "Too many messages. Please wait a few minutes before trying again.",
  unavailable: "We couldn’t confirm delivery. Please try again.",
};

type Status = "idle" | "sending" | "success" | keyof typeof errors;

export default function Contact() {
  const ready = useInteractive();
  const formRef = useRef<HTMLFormElement>(null);
  const request = useRef<AbortController | null>(null);
  const submission = useRef<{ body: string; id: string } | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [active, setActive] = useState(false);
  const [token, setToken] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);

  useEffect(() => {
    if (active || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setActive(true);
      },
      { rootMargin: "300px" },
    );
    observer.observe(formRef.current!);
    return () => observer.disconnect();
  }, [active]);

  useEffect(() => () => request.current?.abort(), []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready || !token || request.current) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const fields = {
      name: String(data.get("name")).trim(),
      email: String(data.get("email")).trim(),
      subject: String(data.get("subject")).trim(),
      message: String(data.get("message")).trim(),
      website: String(data.get("website")),
    };
    if (fields.website) return;
    if (!fields.name || !fields.email || !fields.subject || !fields.message) {
      setStatus("validation");
      return;
    }

    const controller = new AbortController();
    request.current = controller;
    const timeout = window.setTimeout(() => controller.abort(), 25000);
    setStatus("sending");
    setToken("");
    try {
      const body = JSON.stringify(fields);
      if (submission.current?.body !== body) {
        submission.current = { body, id: crypto.randomUUID() };
      }
      // A local preview can only reach a same-origin mock with its test token.
      const response = await fetch(
        isLoopback() ? "/contact" : contactEndpoint,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "omit",
          redirect: "error",
          referrerPolicy: "no-referrer",
          signal: controller.signal,
          body: JSON.stringify({
            ...fields,
            token,
            submissionId: submission.current.id,
          }),
        },
      );
      const result: { ok?: unknown; error?: unknown } | null =
        await response.json();
      if (response.status !== 200 || result?.ok !== true) {
        const code = result?.error;
        setStatus(
          !response.ok &&
            result?.ok === false &&
            (code === "validation" ||
              code === "verification" ||
              code === "rate_limited")
            ? code
            : "unavailable",
        );
        return;
      }
    } catch {
      setStatus("unavailable");
      return;
    } finally {
      window.clearTimeout(timeout);
      request.current = null;
      // Tokens are single use, including when a response is lost.
      setAttempt((previous) => previous + 1);
    }

    submission.current = null;
    form.reset();
    setStatus("success");
    if (!isLoopback()) trackEvent("generate_lead", { method: "contact_form" });
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
      trackEvent("contact_click", { method: "copy_email" });
      setCopied(true);
      setCopyError(false);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopyError(true);
    }
  }

  return (
    <div className="contact-grid">
      <div className="contact-copy">
        <div className="overline">Contact</div>
        <h2>Get in touch</h2>
        <p>
          I’m open to full-time roles as a Lead Solution Architect, Integration
          Architect or .NET Software Architect. I’m especially interested in
          cloud data platforms and applied AI. Tell me about your team and where
          the role is based.
        </p>
        <p className="contact-work-rights">
          {profile.workRights} {profile.relocation}
        </p>
        <div className="contact-email">
          <a href={`mailto:${profile.email}`}>
            {profile.email}
            <ArrowUpRight size={22} />
          </a>
          <button
            onClick={copyEmail}
            aria-label={copied ? "Email address copied" : "Copy email address"}
          >
            {copied ? <CheckCircle2 size={17} /> : <Copy size={17} />}
          </button>
        </div>
        <span className="copy-feedback" role="status">
          {copied
            ? "Email address copied."
            : copyError
              ? "You can use the email link to get in touch."
              : ""}
        </span>
        <div className="contact-details">
          <a href={`tel:${profile.phone}`}>
            <Phone size={16} />
            {profile.phone}
          </a>
          <span>
            <MapPin size={16} />
            {profile.location}
          </span>
        </div>
        <div className="contact-social">
          <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
            <Linkedin size={17} />
            LinkedIn
            <ArrowUpRight size={13} />
          </a>
          <a href={profile.github} target="_blank" rel="noopener noreferrer">
            <Github size={17} />
            GitHub
            <ArrowUpRight size={13} />
          </a>
        </div>
      </div>
      <form
        className="contact-form"
        method="post"
        ref={formRef}
        onFocus={() => setActive(true)}
        onInput={() => {
          submission.current = null;
          setStatus("idle");
        }}
        onSubmit={onSubmit}
      >
        <div className="form-heading">
          <Mail size={18} />
          <span>Tell me about the opportunity</span>
        </div>
        <div className="form-row">
          <label htmlFor="contact-name">
            Your name
            <input
              id="contact-name"
              name="name"
              autoComplete="name"
              placeholder="Alex Smith"
              required
              maxLength={120}
              disabled={!ready || status === "sending"}
            />
          </label>
          <label htmlFor="contact-email">
            Email address
            <input
              id="contact-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="alex@company.com"
              required
              maxLength={254}
              disabled={!ready || status === "sending"}
            />
          </label>
        </div>
        <label htmlFor="contact-subject">
          Subject
          <input
            id="contact-subject"
            name="subject"
            placeholder="Role or project"
            required
            maxLength={200}
            disabled={!ready || status === "sending"}
          />
        </label>
        <label htmlFor="contact-message">
          Your message
          <textarea
            id="contact-message"
            name="message"
            placeholder="Tell me about the role, team and working arrangements."
            required
            rows={4}
            maxLength={5000}
            disabled={!ready || status === "sending"}
          />
        </label>
        <div className="honeypot" aria-hidden="true">
          <label>
            Leave this empty
            <input
              name="website"
              tabIndex={-1}
              autoComplete="off"
              disabled={!ready || status === "sending"}
            />
          </label>
        </div>
        {!ready && (
          <p className="captcha-note">
            This form needs JavaScript. You can also{" "}
            <a href={`mailto:${profile.email}`}>email me directly</a>.
          </p>
        )}
        {active && status !== "success" && (
          <Turnstile key={attempt} onToken={setToken} />
        )}
        <div className="form-bottom">
          <button
            className="button button-primary"
            type="submit"
            disabled={!ready || !token || status === "sending"}
          >
            {status === "sending" ? (
              <>
                <LoaderCircle size={17} className="spin" />
                Sending...
              </>
            ) : (
              <>
                Send message
                <Send size={16} />
              </>
            )}
          </button>
        </div>
        <div aria-live="polite" aria-atomic="true">
          {status === "success" && (
            <p className="form-status form-success">
              <CheckCircle2 size={18} />
              Your message has been sent. Thank you for getting in touch.
            </p>
          )}
          {status !== "idle" &&
            status !== "sending" &&
            status !== "success" && (
              <p className="form-status form-error">
                {errors[status]} Your message is still here. You can also{" "}
                <a href={`mailto:${profile.email}`}>email me directly</a>.
              </p>
            )}
        </div>
        <p className="captcha-note">
          Cloudflare Turnstile protects this form.{" "}
          <a
            href="https://www.cloudflare.com/privacypolicy/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Cloudflare privacy policy
          </a>
        </p>
      </form>
    </div>
  );
}
