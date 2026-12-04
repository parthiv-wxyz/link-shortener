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
    <div className="min-h-screen bg-[#7ecdfb] flex items-center justify-center px-6">
      <div className="bg-white rounded-lg shadow-sm p-8 max-w-md w-full text-center">
        {displayError ? (
          <>
            <h1 className="text-2xl font-semibold text-gray-900 mb-3">
              Unable to open link
            </h1>
            <p className="text-red-600 mb-6">{displayError}</p>
            <RouterLink
              to="/"
              className="inline-block bg-black text-white px-5 py-2.5 rounded-md font-medium hover:bg-gray-800"
            >
              Go back home
            </RouterLink>
          </>
        ) : (
          <>
            <h1 className="text-2xl font-semibold text-gray-900 mb-2">
              Redirecting...
            </h1>
            <p className="text-gray-600">
              Taking you to your destination link.
            </p>
          </>
        )}
      </div>
    </div>
  );
};

export default Redirect;
