import { useEffect, useRef, useState } from "react";
import { Link as RouterLink, useParams } from "react-router-dom";
import { resolveShortLink } from "@/api/links";

const Redirect = () => {
  const { slug } = useParams<{ slug: string }>();
  const [error, setError] = useState("");
  const lastRequestedSlug = useRef<string | null>(null);
  const displayError = !slug ? "Link not found" : error;

  useEffect(() => {
    if (!slug || lastRequestedSlug.current === slug) {
      return;
    }
    lastRequestedSlug.current = slug;

    let cancelled = false;

    resolveShortLink(slug)
      .then((link) => {
        if (!cancelled) {
          window.location.replace(link.originalUrl);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Link not found");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  return (
    <div className="relative min-h-screen bg-[#fafafa] flex items-center justify-center px-5 overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-dot-grid [mask-image:radial-gradient(ellipse_55%_55%_at_50%_50%,#000_10%,transparent_75%)]"
      />

      <div className="relative w-full max-w-sm rounded-2xl border border-zinc-200/90 bg-white p-8 text-center shadow-[0_1px_2px_rgba(0,0,0,0.03),0_12px_32px_-16px_rgba(0,0,0,0.08)] animate-fade-up">
        {displayError ? (
          <>
            <div className="mx-auto mb-5 flex h-11 w-11 items-center justify-center rounded-full bg-red-50 text-red-600 border border-red-100">
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            </div>
            <h1 className="text-lg font-semibold tracking-tight text-zinc-950">
              Unable to open link
            </h1>
            <p className="mt-2 text-sm text-zinc-500">{displayError}</p>
            <RouterLink
              to="/"
              className="mt-6 inline-flex h-10 items-center justify-center rounded-xl bg-zinc-900 px-5 text-sm font-medium text-white shadow-sm transition-all hover:bg-zinc-800 active:scale-[0.98]"
            >
              Back to home
            </RouterLink>
          </>
        ) : (
          <>
            <div className="mx-auto mb-5 flex h-10 w-10 items-center justify-center">
              <svg
                className="h-6 w-6 animate-spin text-zinc-900"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  className="opacity-20"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="2.5"
                />
                <path
                  className="opacity-90"
                  fill="currentColor"
                  d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
            </div>
            <h1 className="text-lg font-semibold tracking-tight text-zinc-950">
              Redirecting&hellip;
            </h1>
            <p className="mt-1.5 text-sm text-zinc-500">
              Taking you to your destination link.
            </p>
          </>
        )}
      </div>
    </div>
  );
};

export default Redirect;
