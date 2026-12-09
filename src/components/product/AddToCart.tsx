"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import type { CatalogProduct } from "@/lib/catalog/types";
import { useCart } from "@/lib/cart/store";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/format";

export function AddToCart({ product }: { product: CatalogProduct }) {
  const addItem = useCart((s) => s.addItem);
  const [qty, setQty] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const disabled =
    product.stockStatus === "out_of_stock" || product.stockStatus === "preorder";

  useEffect(() => {
    if (!justAdded) return;
    const timer = window.setTimeout(() => setJustAdded(false), 1600);
    return () => window.clearTimeout(timer);
  }, [justAdded]);

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <label className="inline-flex items-center gap-2 text-sm">
        <span className="font-medium">Qty</span>
        <Input
          type="number"
          min={1}
          max={99}
          value={qty}
          onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
          className="w-20 tabular-nums"
          aria-label="Quantity"
        />
      </label>
      <Button
        type="button"
        variant="primary"
        size="lg"
        uppercase
        disabled={disabled}
        onClick={() => {
          addItem(
            {
              productId: product.id,
              slug: product.slug,
              title: product.title,
              price: product.price,
              currency: product.currency,
              image: product.images[0]?.url,
              sku: product.sku,
            },
            qty,
          );
          setJustAdded(true);
        }}
        className={cn("flex-1 sm:max-w-xs", justAdded && "bg-[var(--navy)] hover:bg-[var(--navy)]")}
      >
        {disabled ? (
          "Unavailable"
        ) : justAdded ? (
          <span className="inline-flex items-center gap-1.5">
            <Check className="h-4 w-4" strokeWidth={2} />
            Added
          </span>
        ) : (
          "Add to cart"
        )}
      </Button>
    </div>
  );
}
