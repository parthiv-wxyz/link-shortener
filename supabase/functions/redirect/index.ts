import {
  getCorsHeaders,
  handleCorsPreflight,
  jsonResponse,
} from "../_shared/cors.ts";
import { getSupabaseAdmin } from "../_shared/supabaseAdmin.ts";

interface ResolvedLinkRow {
  id: number;
  original_url: string;
  slug: string;
  clicks: number;
  created_at: string;
}

function isSafeRedirectUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

async function extractSlug(req: Request): Promise<string> {
  if (req.method === "POST") {
    const body = await req.json().catch(() => null);
    return typeof body?.slug === "string" ? body.slug.trim() : "";
  }

  const url = new URL(req.url);
  const querySlug = url.searchParams.get("slug")?.trim();
  if (querySlug) {
    return querySlug;
  }

  const match = url.pathname.match(/\/redirect\/([^/]+)\/?$/);
  return match?.[1] ? decodeURIComponent(match[1]).trim() : "";
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return handleCorsPreflight(req);
  }

  if (req.method !== "GET" && req.method !== "POST") {
    return jsonResponse({ message: "Method not allowed" }, 405, req);
  }

  const slug = await extractSlug(req);
  if (!slug) {
    return jsonResponse({ message: "Slug is required" }, 400, req);
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .rpc("resolve_short_link", { p_slug: slug })
      .maybeSingle<ResolvedLinkRow>();

    if (error) {
      console.error("Resolve link error:", error);
      return jsonResponse({ message: "Server Error" }, 500, req);
    }

    if (!data || !isSafeRedirectUrl(data.original_url)) {
      return jsonResponse({ message: "Link not found" }, 404, req);
    }

    const url = new URL(req.url);
    const wantsJson =
      req.method === "POST" ||
      url.searchParams.get("format") === "json" ||
      (req.headers.get("accept") ?? "").includes("application/json");

    if (wantsJson) {
      return jsonResponse(
        {
          id: data.id,
          originalUrl: data.original_url,
          slug: data.slug,
          clicks: data.clicks,
          createdAt: data.created_at,
        },
        200,
        req,
      );
    }

    return new Response(null, {
      status: 302,
      headers: {
        ...getCorsHeaders(req),
        Location: data.original_url,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Redirect handler error:", error);
    return jsonResponse({ message: "Server Error" }, 500, req);
  }
});
