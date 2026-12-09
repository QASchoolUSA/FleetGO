"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { CatalogCategory } from "@/lib/catalog/types";

const PREVIEW_LIMIT = 8;

export function FeaturedCategories({ categories }: { categories: CatalogCategory[] }) {
  const sorted = [...categories].sort((a, b) => {
    const byCount = (b.productCount ?? 0) - (a.productCount ?? 0);
    if (byCount !== 0) return byCount;
    return a.title.localeCompare(b.title);
  });
  const needsExpand = sorted.length > PREVIEW_LIMIT;
  const [showAll, setShowAll] = useState(false);
  const visible = showAll || !needsExpand ? sorted : sorted.slice(0, PREVIEW_LIMIT);
  const reduceMotion = useReducedMotion();

  return (
    <section id="categories" className="mx-auto max-w-7xl scroll-mt-28 px-4 py-14 sm:px-6 sm:py-16">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h2 className="font-display text-3xl font-semibold uppercase tracking-wide text-[var(--navy)] sm:text-4xl">
            Shop by category
          </h2>
          <p className="mt-2 text-[var(--ink-muted)]">
            Navigate like a parts counter — brakes to Class 8 air systems, without the maze.
          </p>
        </div>
        {needsExpand ? (
          <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            className="text-sm font-semibold text-[var(--field)] hover:underline"
          >
            {showAll ? "Show top categories" : "View all categories"}
          </button>
        ) : null}
      </div>
      <motion.ul
        className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-[var(--line)] bg-[var(--line)] sm:grid-cols-2 lg:grid-cols-4"
        initial={reduceMotion ? false : { opacity: 0, y: 8 }}
        whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        {visible.map((cat) => (
          <li key={cat.id} className="bg-[var(--surface)]">
            <Link
              href={`/c/${cat.slug}`}
              className="group flex h-full min-h-[5.5rem] flex-col justify-between gap-3 px-4 py-4 transition-colors hover:bg-[var(--surface-muted)] focus-visible:bg-[var(--surface-muted)] sm:min-h-[6.5rem] sm:px-5 sm:py-5"
            >
              <span className="font-display text-xl font-semibold uppercase tracking-wide text-[var(--navy)] sm:text-2xl">
                {cat.title}
              </span>
              <span className="flex items-end justify-between gap-3">
                {cat.description ? (
                  <span className="line-clamp-2 text-sm leading-snug text-[var(--ink-muted)]">
                    {cat.description}
                  </span>
                ) : (
                  <span className="text-sm text-[var(--ink-muted)]">Browse parts</span>
                )}
                <ArrowRight
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--field)] transition-transform group-hover:translate-x-0.5"
                  strokeWidth={1.5}
                  aria-hidden
                />
              </span>
            </Link>
          </li>
        ))}
      </motion.ul>
    </section>
  );
}
