"use client";

import Link from "next/link";
import { Minus, Plus } from "lucide-react";
import { useCart } from "@/lib/cart/store";
import { formatMoney } from "@/lib/format";
import { ProductImageFrame } from "@/components/product/ProductImageFrame";
import { buttonClassName } from "@/components/ui/Button";

export function CartView() {
  const items = useCart((s) => s.items);
  const setQuantity = useCart((s) => s.setQuantity);
  const removeItem = useCart((s) => s.removeItem);
  const subtotal = useCart((s) => s.subtotal());

  if (!items.length) {
    return (
      <div className="rounded-lg border border-dashed border-[var(--line)] px-6 py-16 text-center">
        <p className="font-medium text-[var(--navy)]">Your cart is empty</p>
        <Link
          href="/shop"
          className={buttonClassName({
            variant: "secondary",
            className: "mt-4",
          })}
        >
          Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_280px]">
      <ul className="divide-y divide-[var(--line)] rounded-lg border border-[var(--line)]">
        {items.map((item) => (
          <li key={item.productId} className="flex gap-4 p-4">
            <ProductImageFrame
              src={item.image}
              alt=""
              variant="cart"
              sizes="96px"
              className="h-24 w-24 shrink-0 rounded-md"
            />
            <div className="min-w-0 flex-1">
              <Link href={`/p/${item.slug}`} className="font-medium text-[var(--navy)] hover:underline">
                {item.title}
              </Link>
              <p className="mt-1 text-xs tabular-nums text-[var(--ink-muted)]">SKU {item.sku}</p>
              <p className="mt-2 font-semibold tabular-nums">{formatMoney(item.price, item.currency)}</p>
              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--line)] transition-colors hover:bg-[var(--surface-muted)]"
                  onClick={() => setQuantity(item.productId, item.quantity - 1)}
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-3.5 w-3.5" strokeWidth={1.5} />
                </button>
                <span className="w-6 text-center text-sm font-medium tabular-nums">{item.quantity}</span>
                <button
                  type="button"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--line)] transition-colors hover:bg-[var(--surface-muted)]"
                  onClick={() => setQuantity(item.productId, item.quantity + 1)}
                  aria-label="Increase quantity"
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                </button>
                <button
                  type="button"
                  onClick={() => removeItem(item.productId)}
                  className="ml-auto text-sm font-medium text-[var(--field)] hover:underline"
                >
                  Remove
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <aside className="h-fit rounded-lg border border-[var(--line)] bg-[var(--surface-muted)] p-5">
        <div className="flex items-center justify-between">
          <span className="text-sm text-[var(--ink-muted)]">Subtotal</span>
          <span className="text-xl font-semibold tabular-nums text-[var(--navy)]">{formatMoney(subtotal)}</span>
        </div>
        <p className="mt-2 text-xs text-[var(--ink-muted)]">
          Shipping and tax calculated at checkout.
        </p>
        <Link
          href="/checkout"
          className={buttonClassName({
            variant: "primary",
            size: "lg",
            uppercase: true,
            className: "mt-5 w-full",
          })}
        >
          Checkout
        </Link>
      </aside>
    </div>
  );
}
