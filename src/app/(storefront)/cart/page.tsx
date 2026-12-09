import type { Metadata } from "next";
import { CartView } from "@/components/cart/CartView";
import { PageShell } from "@/components/ui/PageShell";

export const metadata: Metadata = {
  title: "Cart",
  robots: { index: false, follow: false },
};

export default function CartPage() {
  return (
    <PageShell size="wide">
      <h1 className="font-display text-3xl font-semibold uppercase tracking-wide text-[var(--navy)] sm:text-4xl">
        Your cart
      </h1>
      <div className="mt-8">
        <CartView />
      </div>
    </PageShell>
  );
}
