import type { Metadata } from "next";
import Link from "next/link";
import { ClearCartOnSuccess } from "@/components/cart/ClearCartOnSuccess";
import { buttonClassName } from "@/components/ui/Button";
import { PageShell } from "@/components/ui/PageShell";

export const metadata: Metadata = {
  title: "Order confirmed",
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<{ session_id?: string }> };

export default async function OrderSuccessPage({ searchParams }: Props) {
  const { session_id } = await searchParams;

  return (
    <PageShell size="narrow" className="py-16 text-center sm:py-20">
      <ClearCartOnSuccess />
      <p className="text-xs font-medium uppercase tracking-wide text-[var(--field)]">Thank you</p>
      <h1 className="mt-2 font-display text-4xl font-semibold uppercase tracking-wide text-[var(--navy)]">
        Order confirmed
      </h1>
      <p className="mt-4 text-[var(--ink-muted)]">
        Your payment went through. A receipt and shipping updates will go to the email you provided
        at checkout.
      </p>
      <ul className="mx-auto mt-6 max-w-sm space-y-2 text-left text-sm text-[var(--ink-muted)]">
        <li className="rounded-md border border-[var(--line)] bg-[var(--surface-muted)] px-3 py-2">
          Watch for a Stripe receipt and shipping confirmation.
        </li>
        <li className="rounded-md border border-[var(--line)] bg-[var(--surface-muted)] px-3 py-2">
          Questions? Call{" "}
          <a href="tel:18005550188" className="font-medium text-[var(--field)] hover:underline">
            (800) 555-0188
          </a>{" "}
          or email{" "}
          <a
            href="mailto:parts@megastockus.com"
            className="font-medium text-[var(--field)] hover:underline"
          >
            parts@megastockus.com
          </a>
          .
        </li>
        <li className="rounded-md border border-[var(--line)] bg-[var(--surface-muted)] px-3 py-2">
          Need to return something? See our{" "}
          <Link href="/returns" className="font-medium text-[var(--field)] hover:underline">
            30-day returns policy
          </Link>
          .
        </li>
      </ul>
      {session_id ? (
        <p className="mt-6 break-all text-[11px] text-[var(--ink-muted)]/70">
          Support reference: {session_id}
        </p>
      ) : null}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link href="/shop" className={buttonClassName({ variant: "secondary" })}>
          Keep shopping
        </Link>
        <Link href="/contact" className={buttonClassName({ variant: "ghost" })}>
          Contact parts
        </Link>
      </div>
    </PageShell>
  );
}
