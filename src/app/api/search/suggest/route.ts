import { NextResponse } from "next/server";
import { getCatalog } from "@/lib/catalog/adapter";
import { applyProductQuery } from "@/lib/catalog/query";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = (searchParams.get("q") || "").trim();
    if (q.length < 2) {
      return NextResponse.json({ suggestions: [] });
    }

    const products = await getCatalog().getProducts();
    const matched = applyProductQuery(products, { q }).slice(0, 8);

    return NextResponse.json({
      suggestions: matched.map((p) => ({
        slug: p.slug,
        title: p.title,
        sku: p.sku,
        brand: p.brand,
        mpn: p.mpn ?? null,
        barcode: p.barcode ?? null,
        price: p.price,
        currency: p.currency,
        image: p.images[0]?.url ?? null,
      })),
    });
  } catch (error) {
    console.error("[api/search/suggest]", error);
    return NextResponse.json({ suggestions: [] }, { status: 500 });
  }
}
