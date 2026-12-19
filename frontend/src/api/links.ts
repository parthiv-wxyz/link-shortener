import { getSupabaseClient } from "../lib/supabase";
import type { Link } from "../types/link";

interface EdgeLinkResponse {
  id?: number;
  originalUrl: string;
  slug: string;
  shortUrl?: string | null;
  clicks?: number;
  createdAt: string;
}

function buildShortUrl(slug: string, serverShortUrl?: string | null): string {
  if (serverShortUrl) {
    return serverShortUrl;
  }

  const baseUrl = (
    import.meta.env.VITE_SHORT_BASE_URL || window.location.origin
  ).replace(/\/+$/, "");

  return `${baseUrl}/${slug}`;
}

async function extractErrorMessage(
  error: unknown,
  fallback: string,
): Promise<string> {
  if (error && typeof error === "object" && "context" in error) {
    const context = (error as { context?: unknown }).context;
    if (context instanceof Response) {
      const payload = await context.clone().json().catch(() => null);
      if (
        payload &&
        typeof payload === "object" &&
        "message" in payload &&
        typeof payload.message === "string"
      ) {
        return payload.message;
      }
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}

export const createShortLink = async (originalUrl: string): Promise<Link> => {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.functions.invoke<EdgeLinkResponse>(
    "shorten",
    {
      body: { originalUrl },
    },
  );

  if (error || !data) {
    const message = await extractErrorMessage(
      error,
      "Failed to create short link",
    );
    throw new Error(message);
  }

  return {
    id: data.id,
    originalUrl: data.originalUrl,
    slug: data.slug,
    shortUrl: buildShortUrl(data.slug, data.shortUrl),
    clicks: data.clicks,
    createdAt: data.createdAt,
  };
};

export const resolveShortLink = async (slug: string): Promise<Link> => {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.functions.invoke<EdgeLinkResponse>(
    "redirect",
    {
      body: { slug },
    },
  );

  if (error || !data) {
    const message = await extractErrorMessage(error, "Link not found");
    throw new Error(message);
  }

  return {
    id: data.id,
    originalUrl: data.originalUrl,
    slug: data.slug,
    shortUrl: buildShortUrl(data.slug, data.shortUrl),
    clicks: data.clicks,
    createdAt: data.createdAt,
  };
};
