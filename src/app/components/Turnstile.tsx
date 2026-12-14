import { useEffect, useRef, useState } from "react";
import { turnstileSiteKey } from "../data/contact";
import { profile } from "../data/portfolio";
import "../contact.css";

type Size = "compact" | "flexible";
type TurnstileApi = {
  render: (
    element: HTMLElement,
    options: {
      sitekey: string;
      action: "contact";
      size: Size;
      theme: "dark";
      retry: "never";
      "response-field": false;
      "refresh-expired": "never";
      "refresh-timeout": "never";
      callback: (token: string) => void;
      "before-interactive-callback": () => void;
      "expired-callback": () => void;
      "timeout-callback": () => void;
      "error-callback": () => boolean;
      "unsupported-callback": () => void;
    },
  ) => string;
  remove: (id: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

export function isLoopback() {
  return ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);
}

let pending: Promise<TurnstileApi> | undefined;
function loadTurnstile() {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (pending) return pending;
  pending = new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement("script");
    const timeout = window.setTimeout(finish, 15000);
    function finish() {
      window.clearTimeout(timeout);
      script.onload = script.onerror = null;
      pending = undefined;
      if (window.turnstile) {
        resolve(window.turnstile);
      } else {
        script.remove();
        reject(new Error("Verification could not load."));
      }
    }
    script.src =
      "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.onload = script.onerror = finish;
    document.head.appendChild(script);
  });
  return pending;
}

const failures = {
  expired: "The security check has expired.",
  timeout: "The security check timed out.",
  unavailable: "The security check is unavailable.",
};

export default function Turnstile({
  onToken,
}: {
  onToken: (value: string) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<Size>();
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<
    "loading" | "ready" | keyof typeof failures
  >("loading");
  const failure =
    state === "loading" || state === "ready" ? "" : failures[state];

  useEffect(() => {
    const element = host.current!;
    const measure = () =>
      setSize(element.clientWidth < 300 ? "compact" : "flexible");
    measure();
    if (!window.ResizeObserver) {
      window.addEventListener("resize", measure);
      return () => window.removeEventListener("resize", measure);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!size) return;
    let active = true;
    let widget: string | undefined;
    let timer: number;
    function fail(reason: keyof typeof failures) {
      if (!active) return;
      active = false;
      window.clearTimeout(timer);
      onToken("");
      setState(reason);
    }
    setState("loading");
    onToken("");
    loadTurnstile()
      .then((api) => {
        if (!active) return;
        timer = window.setTimeout(() => fail("timeout"), 30000);
        widget = api.render(host.current!, {
          sitekey: isLoopback() ? "1x00000000000000000000AA" : turnstileSiteKey,
          action: "contact",
          size,
          theme: "dark",
          retry: "never",
          "response-field": false,
          "refresh-expired": "never",
          "refresh-timeout": "never",
          callback: (token) => {
            if (!active) return;
            window.clearTimeout(timer);
            onToken(token);
          },
          "before-interactive-callback": () => window.clearTimeout(timer),
          "expired-callback": () => fail("expired"),
          "timeout-callback": () => fail("timeout"),
          "unsupported-callback": () => fail("unavailable"),
          "error-callback": () => {
            fail("unavailable");
            return true;
          },
        });
        if (active) setState("ready");
      })
      .catch(() => fail("unavailable"));
    return () => {
      active = false;
      window.clearTimeout(timer);
      if (widget !== undefined) window.turnstile?.remove(widget);
    };
  }, [size, attempt, onToken]);

  return (
    <div className="contact-verification">
      <div ref={host} className="contact-widget" inert={!!failure} />
      <div role="status">
        {state === "loading" && <p>Loading security check…</p>}
        {failure && (
          <>
            <p>
              {failure} Retry or{" "}
              <a href={`mailto:${profile.email}`}>email me directly</a>.
            </p>
            <button
              type="button"
              className="button button-secondary button-small"
              onClick={() => setAttempt((previous) => previous + 1)}
            >
              Retry verification
            </button>
          </>
        )}
      </div>
    </div>
  );
}
