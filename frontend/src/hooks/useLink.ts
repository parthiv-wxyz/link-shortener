import { useCallback, useEffect, useRef, useState } from "react";
import type { Link } from "../types/link";
import { createShortLink as apiCreateShortLink } from "../api/links";

const HISTORY_STORAGE_KEY = "link-shortener:history";
const MAX_HISTORY_ITEMS = 8;

function loadHistory(): Link[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is Link =>
          Boolean(item) &&
          typeof item === "object" &&
          typeof (item as Link).slug === "string" &&
          typeof (item as Link).shortUrl === "string" &&
          typeof (item as Link).originalUrl === "string" &&
          typeof (item as Link).createdAt === "string",
      )
      .slice(0, MAX_HISTORY_ITEMS);
  } catch {
    return [];
  }
}

function saveHistory(items: Link[]) {
  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function normalizeUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const hasScheme = /^[a-zA-Z][a-zA-Z\d+\-.]*:\/\//.test(trimmed);
  const candidate = hasScheme ? trimmed : `https://${trimmed}`;

  try {
    const url = new URL(candidate);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return null;
    }
    if (!url.hostname.includes(".") && url.hostname !== "localhost") {
      return null;
    }
    return url.toString();
  } catch {
    return null;
  }
}

export const useLink = () => {
  const [shortLink, setShortLink] = useState<Link | null>(null);
  const [history, setHistory] = useState<Link[]>(() => loadHistory());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    saveHistory(history);
  }, [history]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const createShortLink = useCallback(async (rawUrl: string) => {
    const normalized = normalizeUrl(rawUrl);
    if (!normalized) {
      setError("Please enter a valid URL (e.g., https://example.com).");
      return false;
    }

    setLoading(true);
    setError("");
    try {
      const newLink = await apiCreateShortLink(normalized);
      setShortLink(newLink);
      setHistory((prev) =>
        [newLink, ...prev.filter((item) => item.slug !== newLink.slug)].slice(
          0,
          MAX_HISTORY_ITEMS,
        ),
      );
      return true;
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to create short link",
      );
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const copyToClipboard = useCallback(async (link: Link | null = shortLink) => {
    if (!link) return;

    try {
      await navigator.clipboard.writeText(link.shortUrl);
      setCopiedSlug(link.slug);
      setError("");
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedSlug(null);
      }, 2000);
    } catch {
      setError("Unable to copy link to clipboard.");
    }
  }, [shortLink]);

  const removeFromHistory = useCallback((slug: string) => {
    setHistory((prev) => prev.filter((item) => item.slug !== slug));
    setShortLink((prev) => (prev?.slug === slug ? null : prev));
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    setShortLink(null);
  }, []);

  const clearError = useCallback(() => {
    setError("");
  }, []);

  return {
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
  };
};
