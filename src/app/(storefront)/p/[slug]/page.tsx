import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductGrid } from "@/components/catalog/ProductGrid";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { AddToCart } from "@/components/product/AddToCart";
import { FitmentBadge, FitmentList } from "@/components/product/FitmentBadge";
import { PdpTrustRow } from "@/components/product/PdpTrustRow";
import { ProductGallery } from "@/components/product/ProductGallery";
import { JsonLd } from "@/components/seo/JsonLd";
import { PageShell } from "@/components/ui/PageShell";
import { getCatalog } from "@/lib/catalog/adapter";
import { formatMoney, stockLabel } from "@/lib/format";
import { breadcrumbJsonLd, productJsonLd, productMetadata } from "@/lib/seo";

export const revalidate = 120;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getCatalog().getProductBySlug(slug);
  if (!product) return { title: "Product" };
  return productMetadata(product);
}

export async function generateStaticParams() {
  const products = await getCatalog().getProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const catalog = getCatalog();
  const product = await catalog.getProductBySlug(slug);
  if (!product) notFound();

  const related = (await catalog.getProducts({ category: product.categories[0]?.slug }))
    .filter((p) => p.id !== product.id)
    .slice(0, 4);

  const category = product.categories[0];

  return (
    <PageShell>
      <JsonLd data={productJsonLd(product)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Shop", path: "/shop" },
          ...(category
            ? [{ name: category.title, path: `/c/${category.slug}` }]
            : []),
          { name: product.title, path: `/p/${product.slug}` },
        ])}
      />

      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Shop", href: "/shop" },
          ...(category
            ? [{ label: category.title, href: `/c/${category.slug}` }]
            : []),
          { label: product.title },
        ]}
      />

      <div className="grid gap-10 lg:grid-cols-2">
        <ProductGallery images={product.images} title={product.title} />
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-[var(--ink-muted)]">
            <Link href={`/brands/${product.brandSlug}`} className="hover:text-[var(--field)]">
              {product.brand}
            </Link>
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold leading-tight tracking-wide text-[var(--navy)] sm:text-4xl">
            {product.title}
          </h1>

          <div className="mt-4 flex flex-wrap items-end gap-3">
            <p className="text-3xl font-semibold tabular-nums text-[var(--navy)]">
              {formatMoney(product.price, product.currency)}
            </p>
            {product.compareAtPrice ? (
              <p className="pb-1 text-base tabular-nums text-[var(--ink-muted)] line-through">
                {formatMoney(product.compareAtPrice, product.currency)}
              </p>
            ) : null}
            <span className="rounded-md bg-[var(--surface-muted)] px-3 py-1 text-xs font-medium text-[var(--ink-muted)]">
              {stockLabel(product.stockStatus)}
            </span>
          </div>

          {product.fitment.length > 0 ? (
            <div className="mt-4">
              <FitmentBadge fitment={product.fitment} />
            </div>
          ) : null}

          <dl className="mt-5 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
            <div className="rounded-md border border-[var(--line)] p-3">
              <dt className="text-xs font-medium text-[var(--ink-muted)]">SKU</dt>
              <dd className="mt-1 font-medium tabular-nums">{product.sku}</dd>
            </div>
            {product.mpn ? (
              <div className="rounded-md border border-[var(--line)] p-3">
                <dt className="text-xs font-medium text-[var(--ink-muted)]">MPN</dt>
                <dd className="mt-1 font-medium tabular-nums">{product.mpn}</dd>
              </div>
            ) : null}
            {product.barcode ? (
              <div className="rounded-md border border-[var(--line)] p-3">
                <dt className="text-xs font-medium text-[var(--ink-muted)]">Barcode</dt>
                <dd className="mt-1 font-medium tabular-nums">{product.barcode}</dd>
              </div>
            ) : null}
          </dl>

          <p className="mt-6 text-[15px] leading-relaxed text-[var(--ink-muted)]">
            {product.shortDescription || product.description}
          </p>

          <div className="sticky bottom-0 z-20 mt-8 border-t border-[var(--line)] bg-[var(--surface)] py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:static sm:border-0 sm:bg-transparent sm:p-0 sm:pb-0">
            <AddToCart product={product} />
          </div>

          <PdpTrustRow />

          {product.fitment.length > 0 && (
            <div className="mt-10">
              <h2 className="font-display text-xl font-semibold uppercase tracking-wide text-[var(--navy)]">
                Vehicle fitment
              </h2>
              <FitmentList fitment={product.fitment} />
            </div>
          )}

          {product.specs.length > 0 && (
            <div className="mt-10">
              <h2 className="font-display text-xl font-semibold uppercase tracking-wide text-[var(--navy)]">
                Specs
              </h2>
              <dl className="mt-3 grid gap-2 sm:grid-cols-2">
                {product.specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="flex justify-between gap-3 rounded-md bg-[var(--surface-muted)] px-3 py-2 text-sm"
                  >
                    <dt className="text-[var(--ink-muted)]">{spec.label}</dt>
                    <dd className="font-medium">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 font-display text-2xl font-semibold uppercase tracking-wide text-[var(--navy)]">
            Related parts
          </h2>
          <ProductGrid products={related} />
        </section>
      )}
    </PageShell>
  );
}
