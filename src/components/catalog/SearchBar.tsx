"use client";

import { FormEvent, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { cn, formatMoney } from "@/lib/format";

type Suggestion = {
  slug: string;
  title: string;
  sku: string;
  brand: string;
  mpn: string | null;
  barcode: string | null;
  price: number;
  currency: string;
  image: string | null;
};

export function SearchBar({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const listId = useId();
  const rootRef = useRef<HTMLFormElement>(null);
  const [q, setQ] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (pathname === "/search") {
      setQ(searchParams.get("q") ?? "");
    }
  }, [pathname, searchParams]);

  useEffect(() => {
    const query = q.trim();
    if (query.length < 2) {
      setSuggestions([]);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setLoading(true);
      fetch(`/api/search/suggest?q=${encodeURIComponent(query)}`, {
        signal: controller.signal,
      })
        .then(async (res) => {
          if (!res.ok) throw new Error("Suggest failed");
          return res.json() as Promise<{ suggestions: Suggestion[] }>;
        })
        .then((data) => {
          setSuggestions(data.suggestions ?? []);
          setOpen(true);
          setActiveIndex(-1);
        })
        .catch((err) => {
          if (err instanceof DOMException && err.name === "AbortError") return;
          setSuggestions([]);
        })
        .finally(() => setLoading(false));
    }, 180);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [q]);

  useEffect(() => {
    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
        setActiveIndex(-1);
      }
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const query = q.trim();
    if (!query) return;
    setOpen(false);
    if (activeIndex >= 0 && suggestions[activeIndex]) {
      router.push(`/p/${suggestions[activeIndex].slug}`);
      return;
    }
    router.push(`/search?q=${encodeURIComponent(query)}`);
  }

  function highlightMatch(text: string) {
    const query = q.trim();
    if (!query) return text;
    const idx = text.toLowerCase().indexOf(query.toLowerCase());
    if (idx < 0) return text;
    return (
      <>
        {text.slice(0, idx)}
        <span className="font-semibold text-[var(--navy)]">
          {text.slice(idx, idx + query.length)}
        </span>
        {text.slice(idx + query.length)}
      </>
    );
  }

  return (
    <form
      ref={rootRef}
      onSubmit={onSubmit}
      className="relative w-full"
      role="search"
      autoComplete="off"
    >
      <Search
        className={cn(
          "pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]",
          compact ? "h-4 w-4" : "h-4.5 w-4.5",
        )}
        strokeWidth={1.5}
      />
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onFocus={() => {
          if (suggestions.length) setOpen(true);
        }}
        onKeyDown={(e) => {
          if (!open || !suggestions.length) return;
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setActiveIndex((i) => (i + 1) % suggestions.length);
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActiveIndex((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
          } else if (e.key === "Escape") {
            setOpen(false);
            setActiveIndex(-1);
          }
        }}
        placeholder="Search by part name, SKU, MPN, or barcode"
        className={cn(
          "w-full rounded-md border border-[var(--line)] bg-[var(--surface-muted)] pl-10 pr-24 text-[var(--ink)] outline-none transition-colors placeholder:text-[var(--ink-muted)] focus:border-[var(--field)] focus:bg-white",
          compact ? "h-10 text-sm" : "h-11 text-sm",
        )}
        aria-label="Search parts"
        aria-autocomplete="list"
        aria-controls={listId}
        aria-expanded={open}
        aria-activedescendant={
          activeIndex >= 0 ? `${listId}-option-${activeIndex}` : undefined
        }
      />
      <button
        type="submit"
        className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md bg-[var(--signal)] px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-white transition-colors hover:bg-[var(--signal-dark)]"
      >
        Search
      </button>

      {open && q.trim().length >= 2 ? (
        <div
          id={listId}
          role="listbox"
          className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 overflow-hidden rounded-md border border-[var(--line)] bg-white shadow-lg"
        >
          {loading && !suggestions.length ? (
            <p className="px-3 py-3 text-sm text-[var(--ink-muted)]">Searching…</p>
          ) : suggestions.length ? (
            <ul>
              {suggestions.map((item, index) => (
                <li key={item.slug} role="option" aria-selected={index === activeIndex}>
                  <Link
                    id={`${listId}-option-${index}`}
                    href={`/p/${item.slug}`}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-start gap-3 px-3 py-2.5 text-left transition-colors",
                      index === activeIndex
                        ? "bg-[var(--surface-muted)]"
                        : "hover:bg-[var(--surface-muted)]",
                    )}
                    onMouseEnter={() => setActiveIndex(index)}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11px] font-medium uppercase tracking-wide text-[var(--ink-muted)]">
                        {item.brand}
                      </p>
                      <p className="truncate text-sm font-medium text-[var(--navy)]">
                        {highlightMatch(item.title)}
                      </p>
                      <p className="mt-0.5 truncate text-xs tabular-nums text-[var(--ink-muted)]">
                        SKU {highlightMatch(item.sku)}
                        {item.mpn ? ` · MPN ${item.mpn}` : ""}
                      </p>
                    </div>
                    <span className="shrink-0 text-sm font-semibold tabular-nums text-[var(--navy)]">
                      {formatMoney(item.price, item.currency)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-3 py-3 text-sm text-[var(--ink-muted)]">
              No matching parts. Press Enter to search the catalog.
            </p>
          )}
          <button
            type="submit"
            className="flex w-full items-center gap-2 border-t border-[var(--line)] px-3 py-2.5 text-left text-sm font-medium text-[var(--field)] hover:bg-[var(--surface-muted)]"
          >
            <Search className="h-4 w-4" strokeWidth={1.5} />
            Search all results for &ldquo;{q.trim()}&rdquo;
          </button>
        </div>
      ) : null}
    </form>
  );
}
