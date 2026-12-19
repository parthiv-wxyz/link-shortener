import React, { useState } from "react";
import { useLink } from "@/hooks/useLink";

function formatRelativeTime(isoDate: string): string {
  const timestamp = Date.parse(isoDate);
  if (Number.isNaN(timestamp)) return "";
  const seconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (seconds < 45) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

function formatDisplayUrl(url: string): string {
  return url.replace(/^https?:\/\//i, "").replace(/\/$/, "");
}

const LinkIcon = ({ className = "h-4 w-4" }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
  </svg>
);

const CopyIcon = ({ className = "h-4 w-4" }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
);

const CheckIcon = ({ className = "h-4 w-4" }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const ExternalLinkIcon = ({
  className = "h-4 w-4",
}: {
  className?: string;
}) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M15 3h6v6" />
    <path d="M10 14 21 3" />
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
  </svg>
);

const CloseIcon = ({ className = "h-3.5 w-3.5" }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const Spinner = ({ className = "h-4 w-4" }: { className?: string }) => (
  <svg
    className={`${className} animate-spin`}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
  >
    <circle
      className="opacity-25"
      cx="12"
      cy="12"
      r="10"
      stroke="currentColor"
      strokeWidth="3"
    />
    <path
      className="opacity-90"
      fill="currentColor"
      d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4z"
    />
  </svg>
);

const LinkForm: React.FC = () => {
  const [originalUrl, setOriginalUrl] = useState("");
  const {
    shortLink,
    history,
    loading,
    error,
    copiedSlug,
    createShortLink,
    copyToClipboard,
    removeFromHistory,
    clearHistory,
    clearError,
  } = useLink();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!originalUrl.trim() || loading) return;

    createShortLink(originalUrl).then((created) => {
      if (created) setOriginalUrl("");
    });
  };

  const recentItems = shortLink
    ? history.filter((item) => item.slug !== shortLink.slug)
    : history;

  const isLatestCopied = shortLink ? copiedSlug === shortLink.slug : false;

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit} noValidate>
        <div
          className={`group flex flex-col sm:flex-row sm:items-center gap-2 rounded-2xl border bg-white p-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.03),0_8px_24px_-12px_rgba(0,0,0,0.08)] transition-all duration-200 ${
            error
              ? "border-red-300 ring-4 ring-red-500/[0.06]"
              : "border-zinc-200/90 focus-within:border-zinc-400 focus-within:ring-4 focus-within:ring-zinc-900/[0.04]"
          }`}
        >
          <div className="flex flex-1 items-center min-w-0 pl-3 pr-1">
            <LinkIcon className="h-4 w-4 shrink-0 text-zinc-400 transition-colors group-focus-within:text-zinc-600" />
            <input
              type="text"
              inputMode="url"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="Paste a long URL..."
              aria-label="Long URL to shorten"
              value={originalUrl}
              onChange={(e) => {
                setOriginalUrl(e.target.value);
                if (error) clearError();
              }}
              className="w-full min-w-0 bg-transparent px-3 py-2.5 text-[15px] text-zinc-950 placeholder:text-zinc-400 outline-none"
            />
            {originalUrl && (
              <button
                type="button"
                onClick={() => {
                  setOriginalUrl("");
                  if (error) clearError();
                }}
                aria-label="Clear input"
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 transition-colors cursor-pointer"
              >
                <CloseIcon />
              </button>
            )}
          </div>

          <button
            type="submit"
            disabled={loading || !originalUrl.trim()}
            className="inline-flex h-11 sm:h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-zinc-900 px-5 text-sm font-medium text-white shadow-sm transition-all duration-150 hover:bg-zinc-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-zinc-200 disabled:text-zinc-500 disabled:shadow-none disabled:active:scale-100 cursor-pointer"
          >
            {loading ? (
              <>
                <Spinner className="h-3.5 w-3.5" />
                <span>Shortening</span>
              </>
            ) : (
              <span>Shorten</span>
            )}
          </button>
        </div>
      </form>

      {error && (
        <div
          role="alert"
          className="mt-3 flex items-center gap-2 px-1 text-[13px] text-red-600 animate-fade-up"
        >
          <svg
            className="h-4 w-4 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <span>{error}</span>
        </div>
      )}

      {shortLink && (
        <div
          key={shortLink.slug}
          className="mt-5 rounded-2xl border border-zinc-200/90 bg-white p-4 sm:p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03),0_8px_24px_-16px_rgba(0,0,0,0.08)] animate-fade-up"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                <a
                  href={shortLink.shortUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-[15px] font-medium text-zinc-950 hover:underline underline-offset-4 break-all"
                >
                  {formatDisplayUrl(shortLink.shortUrl)}
                </a>
              </div>
              <p
                className="mt-1.5 pl-4 text-xs text-zinc-500 truncate"
                title={shortLink.originalUrl}
              >
                {formatDisplayUrl(shortLink.originalUrl)}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => copyToClipboard(shortLink)}
                className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border px-3.5 text-xs font-medium transition-all duration-150 cursor-pointer active:scale-[0.98] ${
                  isLatestCopied
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-zinc-200 bg-white text-zinc-800 hover:bg-zinc-50 hover:border-zinc-300"
                }`}
              >
                {isLatestCopied ? (
                  <>
                    <CheckIcon className="h-3.5 w-3.5" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <CopyIcon className="h-3.5 w-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>

              <a
                href={shortLink.shortUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open short link"
                title="Open link"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950 hover:border-zinc-300 transition-colors"
              >
                <ExternalLinkIcon className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}

      {recentItems.length > 0 && (
        <div className="mt-8 animate-fade-up">
          <div className="flex items-center justify-between px-1 mb-2.5">
            <h2 className="text-xs font-medium text-zinc-500 tracking-wide uppercase">
              Recent
            </h2>
            <button
              type="button"
              onClick={clearHistory}
              className="text-xs text-zinc-400 hover:text-zinc-700 transition-colors cursor-pointer"
            >
              Clear
            </button>
          </div>

          <ul className="divide-y divide-zinc-100 rounded-2xl border border-zinc-200/80 bg-white overflow-hidden">
            {recentItems.map((item) => {
              const isCopied = copiedSlug === item.slug;
              const relative = formatRelativeTime(item.createdAt);

              return (
                <li
                  key={item.slug}
                  className="group flex items-center justify-between gap-3 px-4 py-3 hover:bg-zinc-50/70 transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 min-w-0">
                      <a
                        href={item.shortUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-[13px] font-medium text-zinc-900 hover:underline underline-offset-4 truncate"
                      >
                        {formatDisplayUrl(item.shortUrl)}
                      </a>
                      {relative && (
                        <span className="shrink-0 text-[11px] text-zinc-400">
                          {relative}
                        </span>
                      )}
                    </div>
                    <p
                      className="mt-0.5 text-xs text-zinc-500 truncate"
                      title={item.originalUrl}
                    >
                      {formatDisplayUrl(item.originalUrl)}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => copyToClipboard(item)}
                      aria-label={`Copy ${item.shortUrl}`}
                      title={isCopied ? "Copied" : "Copy link"}
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                        isCopied
                          ? "bg-emerald-50 text-emerald-600"
                          : "text-zinc-400 hover:bg-zinc-200/60 hover:text-zinc-800"
                      }`}
                    >
                      {isCopied ? (
                        <CheckIcon className="h-3.5 w-3.5" />
                      ) : (
                        <CopyIcon className="h-3.5 w-3.5" />
                      )}
                    </button>

                    <a
                      href={item.shortUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${item.shortUrl}`}
                      title="Open link"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-200/60 hover:text-zinc-800 transition-colors"
                    >
                      <ExternalLinkIcon className="h-3.5 w-3.5" />
                    </a>

                    <button
                      type="button"
                      onClick={() => removeFromHistory(item.slug)}
                      aria-label={`Remove ${item.shortUrl}`}
                      title="Remove from recent"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 sm:text-zinc-300 sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100 hover:bg-zinc-200/60 hover:text-zinc-700 transition-all cursor-pointer"
                    >
                      <CloseIcon className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
};

export default LinkForm;
