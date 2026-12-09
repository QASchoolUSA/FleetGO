import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutButton } from "@/components/cart/CheckoutButton";
import { PageShell } from "@/components/ui/PageShell";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return (
    <PageShell size="wide">
      <h1 className="font-display text-3xl font-semibold uppercase tracking-wide text-[var(--navy)] sm:text-4xl">
        Checkout
      </h1>
      <p className="mt-3 max-w-2xl text-[var(--ink-muted)]">
        Enter your U.S. delivery address to get an item-by-item USPS Ground Advantage quote, then
        continue to secure payment.
      </p>
      <div className="mt-8">
        <CheckoutButton />
      </div>
      <Link href="/cart" className="mt-6 inline-block text-sm font-medium text-[var(--navy)] hover:underline">
        ← Back to cart
      </Link>
    </PageShell>
  );
}
