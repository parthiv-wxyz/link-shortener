import { nanoid } from "npm:nanoid@5";
import { handleCorsPreflight, jsonResponse } from "../_shared/cors.ts";
import { getSupabaseAdmin } from "../_shared/supabaseAdmin.ts";

const MAX_SLUG_ATTEMPTS = 5;

function isValidHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return handleCorsPreflight(req);
  }

  if (req.method !== "POST") {
    return jsonResponse({ message: "Method not allowed" }, 405, req);
  }

  const body = await req.json().catch(() => null);
  const originalUrl =
    typeof body?.originalUrl === "string" ? body.originalUrl.trim() : "";

  if (!originalUrl) {
    return jsonResponse({ message: "URL is required" }, 400, req);
  }

  if (!isValidHttpUrl(originalUrl)) {
    return jsonResponse(
      { message: "Enter a valid http or https URL" },
      400,
      req,
    );
  }

  try {
    const supabase = getSupabaseAdmin();
    const shortBaseUrl = Deno.env.get("SHORT_BASE_URL")?.replace(/\/+$/, "");

    for (let attempt = 0; attempt < MAX_SLUG_ATTEMPTS; attempt += 1) {
      const slug = nanoid(6);
      const { data, error } = await supabase
        .from("links")
        .insert({
          original_url: originalUrl,
          slug,
          clicks: 0,
        })
        .select("id, original_url, slug, clicks, created_at")
        .single();

      if (!error && data) {
        return jsonResponse(
          {
            id: data.id,
            originalUrl: data.original_url,
            slug: data.slug,
            shortUrl: shortBaseUrl ? `${shortBaseUrl}/${data.slug}` : null,
            clicks: data.clicks,
            createdAt: data.created_at,
          },
          201,
          req,
        );
      }

      if (error?.code === "23505") {
        continue;
      }

      console.error("Insert link error:", error);
      return jsonResponse({ message: "Server Error" }, 500, req);
    }

    return jsonResponse(
      { message: "Unable to generate a unique short link" },
      500,
      req,
    );
  } catch (error) {
    console.error("Shorten handler error:", error);
    return jsonResponse({ message: "Server Error" }, 500, req);
  }
});
