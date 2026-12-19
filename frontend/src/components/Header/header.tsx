import { Link as RouterLink } from "react-router-dom";

const Header = () => {
  return (
    <header className="w-full border-b border-zinc-200/70 bg-[#fafafa]/80 backdrop-blur-md sticky top-0 z-10">
      <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-5 sm:px-8">
        <RouterLink
          to="/"
          className="group inline-flex items-center gap-2.5 text-zinc-950 no-underline"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-zinc-900 text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
              <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
            </svg>
          </span>
          <span className="text-[15px] font-semibold tracking-tight">
            Link Shortener
          </span>
        </RouterLink>

        <span className="hidden text-xs font-medium text-zinc-400 sm:inline">
          Fast &middot; Minimal &middot; Tracked
        </span>
      </div>
    </header>
  );
};

export default Header;
