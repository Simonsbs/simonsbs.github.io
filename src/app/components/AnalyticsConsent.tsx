import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation } from "react-router-dom";
import {
  consentStorageKey,
  savedConsent,
  setAnalyticsConsent,
} from "../analytics";

export default function AnalyticsConsent() {
  const [open, setOpen] = useState(false);
  const [choice, setChoice] = useState<boolean | null>(null);
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const settings = useRef<HTMLButtonElement>(null);
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    function syncConsent() {
      const consent = savedConsent();
      setChoice(consent);
      setOpen(consent === null);
      setAnalyticsConsent(consent === true, false);
    }
    function onStorage(event: StorageEvent) {
      if (event.key === consentStorageKey || event.key === null) syncConsent();
    }
    function onPageShow(event: PageTransitionEvent) {
      // A tab restored from the back/forward cache may have missed a withdrawal.
      if (event.persisted) syncConsent();
    }
    syncConsent();
    window.addEventListener("storage", onStorage);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, []);
  // The shared slot stays in the document flow. Reopen settings beside the footer button.
  useLayoutEffect(() => {
    setSlot(choice === null ? document.getElementById("analytics-slot") : null);
  }, [pathname, choice]);

  function choose(granted: boolean) {
    setAnalyticsConsent(granted);
    setChoice(granted);
    setOpen(false);
    if (!slot) settings.current?.focus({ preventScroll: true });
  }
  const options = (
    <section className="analytics-consent" aria-label="Analytics cookies">
      <div>
        <p>
          Allow Google Analytics cookies to measure visits, CV clicks and
          contact actions? <Link to="/privacy/">Privacy policy</Link>
        </p>
        {choice !== null && (
          <p className="analytics-current">
            Currently {choice ? "allowed" : "rejected"}.
          </p>
        )}
      </div>
      <div className="analytics-actions">
        <button
          type="button"
          className="button button-secondary"
          onClick={() => choose(false)}
        >
          Reject
        </button>
        <button
          type="button"
          className="button button-secondary"
          onClick={() => choose(true)}
        >
          Allow
        </button>
        {choice !== null && (
          <button
            type="button"
            className="analytics-settings"
            onClick={() => setOpen(false)}
          >
            Close settings
          </button>
        )}
      </div>
    </section>
  );
  return (
    <>
      <button
        ref={settings}
        type="button"
        className="analytics-settings"
        aria-expanded={open && !slot}
        onClick={() => {
          setSlot(null);
          setOpen(!open || !!slot);
        }}
      >
        Analytics settings
      </button>
      {open &&
        (slot && choice === null ? createPortal(options, slot) : options)}
    </>
  );
}
