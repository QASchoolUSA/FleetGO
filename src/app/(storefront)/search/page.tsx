import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ActiveFilterChips } from "@/components/catalog/ActiveFilterChips";
import { CatalogControls } from "@/components/catalog/CatalogControls";
import { CatalogControlsFallback } from "@/components/catalog/CatalogControlsFallback";
import { ProductGrid } from "@/components/catalog/ProductGrid";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { PageShell } from "@/components/ui/PageShell";
import { getCatalog } from "@/lib/catalog/adapter";
import { parseProductQuery } from "@/lib/catalog/query";

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const params = await searchParams;
  const q = Array.isArray(params.q) ? params.q[0] : params.q;
  return {
    title: q ? `Search: ${q}` : "Search",
    robots: q ? { index: true, follow: true } : { index: false, follow: true },
    alternates: { canonical: q ? `/search?q=${encodeURIComponent(q)}` : "/search" },
  };
}

export default async function SearchPage({ searchParams }: Props) {
  const raw = await searchParams;
  const query = parseProductQuery(raw);
  const q = query.q?.trim() ?? "";
  const catalog = getCatalog();
  const [products, categories, brands] = await Promise.all([
    q ? catalog.getProducts(query) : Promise.resolve([]),
    catalog.getCategories(),
    catalog.getBrands(),
  ]);

  const suggestedCategories = [...categories]
    .sort((a, b) => (b.productCount ?? 0) - (a.productCount ?? 0))
    .slice(0, 6);

  return (
    <PageShell>
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Shop", href: "/shop" },
          { label: q ? `Search: ${q}` : "Search" },
        ]}
      />

      <div className="mb-6 sm:mb-8">
        <h1 className="font-display text-3xl font-semibold uppercase tracking-wide text-[var(--navy)] sm:text-4xl">
          Search results
        </h1>
        <p className="mt-2 text-sm text-[var(--ink-muted)]">
          {q ? (
            <>
              Showing results for{" "}
              <span className="font-medium text-[var(--navy)]">&ldquo;{q}&rdquo;</span> —{" "}
              <span className="tabular-nums font-medium text-[var(--navy)]">{products.length}</span>{" "}
              found
            </>
          ) : (
            "Enter a part name, SKU, MPN, or barcode in the search bar."
          )}
        </p>
        {q ? (
          <Suspense fallback={null}>
            <ActiveFilterChips brands={brands} />
          </Suspense>
        ) : null}
      </div>

      {!q ? (
        <div className="rounded-lg border border-dashed border-[var(--line)] bg-[var(--surface-muted)] px-6 py-12 text-center">
          <p className="font-display text-xl font-semibold uppercase tracking-wide text-[var(--navy)]">
            Start with a part number
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-[var(--ink-muted)]">
            Or browse by category, or select your vehicle to see parts that fit.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/shop"
              className="inline-flex h-11 items-center rounded-md bg-[var(--field)] px-5 text-sm font-semibold text-white transition-colors hover:bg-[var(--navy)]"
            >
              Shop all parts
            </Link>
            <Link
              href="/#categories"
              className="inline-flex h-11 items-center rounded-md border border-[var(--line)] px-5 text-sm font-semibold text-[var(--navy)] transition-colors hover:bg-white"
            >
              Browse categories
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:items-start lg:gap-10">
          <Suspense fallback={<CatalogControlsFallback />}>
            <CatalogControls
              categories={categories}
              brands={brands}
              resultCount={products.length}
            />
          </Suspense>
          {products.length ? (
            <ProductGrid products={products} filterByVehicle />
          ) : (
            <div className="space-y-6">
              <div className="rounded-lg border border-dashed border-[var(--line)] bg-[var(--surface-muted)] px-6 py-12 text-center">
                <p className="font-display text-xl font-semibold uppercase tracking-wide text-[var(--navy)]">
                  No parts matched
                </p>
                <p className="mx-auto mt-2 max-w-sm text-sm text-[var(--ink-muted)]">
                  Try another SKU or keyword, pick a category, or select your vehicle.
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                  <Link
                    href="/shop"
                    className="inline-flex h-10 items-center rounded-md bg-[var(--signal)] px-4 text-sm font-semibold uppercase tracking-wide text-white transition-colors hover:bg-[var(--signal-dark)]"
                  >
                    Shop all
                  </Link>
                  <Link
                    href="/#categories"
                    className="inline-flex h-10 items-center rounded-md border border-[var(--line)] bg-white px-4 text-sm font-semibold text-[var(--navy)]"
                  >
                    Categories
                  </Link>
                </div>
              </div>
              {suggestedCategories.length ? (
                <div>
                  <h2 className="font-display text-lg font-semibold uppercase tracking-wide text-[var(--navy)]">
                    Suggested categories
                  </h2>
                  <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                    {suggestedCategories.map((cat) => (
                      <li key={cat.id}>
                        <Link
                          href={`/c/${cat.slug}`}
                          className="flex items-center justify-between rounded-md border border-[var(--line)] px-3 py-3 text-sm transition-colors hover:border-[var(--field)]/40 hover:bg-[var(--surface-muted)]"
                        >
                          <span className="font-medium text-[var(--navy)]">{cat.title}</span>
                          {typeof cat.productCount === "number" ? (
                            <span className="tabular-nums text-[var(--ink-muted)]">
                              {cat.productCount}
                            </span>
                          ) : null}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          )}
        </div>
      )}
    </PageShell>
  );
}
