import { getCatalog } from "@/lib/catalog/adapter";
import type { CatalogCategory } from "@/lib/catalog/types";
import { Footer } from "./Footer";
import { Header } from "./Header";

const NAV_CATEGORY_LIMIT = 8;
const FOOTER_CATEGORY_LIMIT = 8;

function sortCategoriesByCount(categories: CatalogCategory[]): CatalogCategory[] {
  return [...categories].sort((a, b) => {
    const byCount = (b.productCount ?? 0) - (a.productCount ?? 0);
    if (byCount !== 0) return byCount;
    return a.title.localeCompare(b.title);
  });
}

export async function SiteChrome({ children }: { children: React.ReactNode }) {
  const categories = await getCatalog().getCategories();
  const sorted = sortCategoriesByCount(categories);
  const navCategories = sorted.slice(0, NAV_CATEGORY_LIMIT);
  const footerCategories = sorted.slice(0, FOOTER_CATEGORY_LIMIT);

  return (
    <>
      <Header navCategories={navCategories} allCategories={sorted} />
      <main className="flex-1">{children}</main>
      <Footer shopCategories={footerCategories} />
    </>
  );
}
