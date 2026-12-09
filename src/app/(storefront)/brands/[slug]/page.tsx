import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ActiveFilterChips } from "@/components/catalog/ActiveFilterChips";
import { CatalogControls } from "@/components/catalog/CatalogControls";
import { CatalogControlsFallback } from "@/components/catalog/CatalogControlsFallback";
import { ProductGrid } from "@/components/catalog/ProductGrid";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { PageShell } from "@/components/ui/PageShell";
import { getCatalog } from "@/lib/catalog/adapter";
import { parseProductQuery } from "@/lib/catalog/query";

export const revalidate = 120;

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const brand = await getCatalog().getBrandBySlug(slug);
  if (!brand) return { title: "Brand" };
  return {
    title: brand.title,
    description: brand.description || `Shop ${brand.title} parts at MegaStockUS.`,
    alternates: { canonical: `/brands/${slug}` },
  };
}

export async function generateStaticParams() {
  const brands = await getCatalog().getBrands();
  return brands.map((b) => ({ slug: b.slug }));
}

export default async function BrandPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const raw = await searchParams;
  const query = parseProductQuery(raw);
  const catalog = getCatalog();
  const brand = await catalog.getBrandBySlug(slug);
  if (!brand) notFound();

  const [products, categories, brands] = await Promise.all([
    catalog.getProducts({ ...query, brand: slug }),
    catalog.getCategories(),
    catalog.getBrands(),
  ]);

  return (
    <PageShell>
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Shop", href: "/shop" },
          { label: brand.title },
        ]}
      />

      <div className="mb-6 sm:mb-8">
        <h1 className="font-display text-3xl font-semibold uppercase tracking-wide text-[var(--navy)] sm:text-4xl">
          {brand.title}
        </h1>
        {brand.description ? (
          <p className="mt-2 max-w-2xl text-sm text-[var(--ink-muted)] sm:text-[15px]">
            {brand.description}
          </p>
        ) : null}
        <p className="mt-2 text-sm text-[var(--ink-muted)]">
          <span className="tabular-nums font-medium text-[var(--navy)]">{products.length}</span>
          {" "}
          part{products.length === 1 ? "" : "s"} in catalog
        </p>
        <Suspense fallback={null}>
          <ActiveFilterChips brands={brands} />
        </Suspense>
      </div>

      <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:items-start lg:gap-10">
        <Suspense fallback={<CatalogControlsFallback />}>
          <CatalogControls
            categories={categories}
            brands={brands}
            activeBrand={slug}
            resultCount={products.length}
          />
        </Suspense>
        <ProductGrid products={products} filterByVehicle />
      </div>
    </PageShell>
  );
}
