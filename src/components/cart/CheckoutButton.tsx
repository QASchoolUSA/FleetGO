"use client";

import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import { useCart } from "@/lib/cart/store";
import { formatMoney } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { Input, inputClassName } from "@/components/ui/Input";
import { ProductImageFrame } from "@/components/product/ProductImageFrame";
import { cn } from "@/lib/format";

type ShippingAddressForm = {
  name: string;
  email: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  postalCode: string;
  country: "US";
};

type ShippingQuoteState = {
  amountCents: number;
  cartKey: string;
  addressKey: string;
};

export function CheckoutButton() {
  const items = useCart((s) => s.items);
  const subtotal = useCart((s) => s.subtotal());
  const [address, setAddress] = useState<ShippingAddressForm>({
    name: "",
    email: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "US",
  });
  const [quote, setQuote] = useState<ShippingQuoteState | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cartKey = useMemo(
    () => items.map((item) => `${item.slug}:${item.quantity}`).sort().join("|"),
    [items],
  );
  const addressKey = JSON.stringify(address);
  const quoteMatches = quote?.cartKey === cartKey && quote.addressKey === addressKey;

  function updateAddress(field: keyof ShippingAddressForm, value: string) {
    setAddress((current) => ({ ...current, [field]: value }));
    setQuote(null);
    setError(null);
  }

  async function getQuote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!address.email.trim()) {
      setError("Email is required for order updates and your receipt.");
      return;
    }
    setLoading(true);
    setError(null);
    setQuote(null);
    try {
      const response = await fetch("/api/shipping/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map(({ slug, quantity }) => ({ slug, quantity })),
          shippingAddress: address,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to calculate shipping.");
      setQuote({
        amountCents: data.quote.amountCents,
        cartKey,
        addressKey,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to calculate shipping.");
    } finally {
      setLoading(false);
    }
  }

  async function startCheckout() {
    if (!quoteMatches) {
      setError("Get a fresh shipping quote before continuing.");
      return;
    }
    if (!address.email.trim()) {
      setError("Email is required for order updates and your receipt.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map(({ slug, quantity }) => ({ slug, quantity })),
          shippingAddress: address,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to start checkout.");
      if (data.url) {
        window.location.href = data.url;
        return;
      }
      throw new Error("No checkout URL returned.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to start checkout.");
      setLoading(false);
    }
  }

  if (!items.length) {
    return <p className="text-sm text-[var(--ink-muted)]">Add parts to your cart before checking out.</p>;
  }

  const shipping = quoteMatches ? quote.amountCents / 100 : null;
  const orderTotal = shipping !== null ? subtotal + shipping : null;

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
      <form onSubmit={getQuote} className="space-y-5 rounded-lg border border-[var(--line)] p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium text-[var(--navy)] sm:col-span-2">
            Recipient name
            <Input
              required
              autoComplete="name"
              value={address.name}
              onChange={(event) => updateAddress("name", event.target.value)}
              className="mt-1"
            />
          </label>
          <label className="text-sm font-medium text-[var(--navy)] sm:col-span-2">
            Email for order updates
            <Input
              type="email"
              required
              autoComplete="email"
              value={address.email}
              onChange={(event) => updateAddress("email", event.target.value)}
              className="mt-1"
            />
          </label>
          <label className="text-sm font-medium text-[var(--navy)] sm:col-span-2">
            Street address
            <Input
              required
              autoComplete="address-line1"
              value={address.line1}
              onChange={(event) => updateAddress("line1", event.target.value)}
              className="mt-1"
            />
          </label>
          <label className="text-sm font-medium text-[var(--navy)] sm:col-span-2">
            Apartment, suite, etc.{" "}
            <span className="font-normal text-[var(--ink-muted)]">(optional)</span>
            <Input
              autoComplete="address-line2"
              value={address.line2}
              onChange={(event) => updateAddress("line2", event.target.value)}
              className="mt-1"
            />
          </label>
          <label className="text-sm font-medium text-[var(--navy)]">
            City
            <Input
              required
              autoComplete="address-level2"
              value={address.city}
              onChange={(event) => updateAddress("city", event.target.value)}
              className="mt-1"
            />
          </label>
          <label className="text-sm font-medium text-[var(--navy)]">
            State
            <Input
              required
              autoComplete="address-level1"
              maxLength={2}
              placeholder="FL"
              value={address.state}
              onChange={(event) => updateAddress("state", event.target.value.toUpperCase())}
              className="mt-1"
            />
          </label>
          <label className="text-sm font-medium text-[var(--navy)]">
            ZIP code
            <Input
              required
              autoComplete="postal-code"
              inputMode="numeric"
              maxLength={10}
              pattern="\d{5}(-?\d{4})?"
              placeholder="33844"
              value={address.postalCode}
              onChange={(event) => updateAddress("postalCode", event.target.value)}
              className="mt-1"
            />
          </label>
          <label className="text-sm font-medium text-[var(--navy)]">
            Country
            <input
              readOnly
              value="United States"
              className={cn(inputClassName, "mt-1 bg-[var(--surface-muted)]")}
            />
          </label>
        </div>

        <p className="text-xs leading-relaxed text-[var(--ink-muted)]">
          USPS Ground Advantage is quoted from Haines City, FL 33844. Quotes use current package
          estimates and are calculated separately for each product and quantity.
        </p>

        {quoteMatches ? (
          <div className="rounded-md bg-[var(--surface-muted)] p-4" aria-live="polite">
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="text-[var(--ink-muted)]">USPS Ground Advantage</span>
              <span className="font-semibold tabular-nums text-[var(--navy)]">
                {formatMoney(quote.amountCents / 100)}
              </span>
            </div>
            <Button
              type="button"
              variant="primary"
              size="lg"
              uppercase
              onClick={startCheckout}
              disabled={loading}
              className="mt-4 w-full"
            >
              {loading ? "Opening Stripe…" : "Continue to secure payment"}
            </Button>
          </div>
        ) : (
          <Button
            type="submit"
            variant="primary"
            size="lg"
            uppercase
            disabled={loading}
            className="w-full"
          >
            {loading ? "Calculating USPS rate…" : "Calculate USPS shipping"}
          </Button>
        )}

        {error ? (
          <p role="alert" className="text-sm text-[var(--signal)]">
            {error}
          </p>
        ) : null}
      </form>

      <aside className="h-fit rounded-lg border border-[var(--line)] bg-[var(--surface-muted)] p-5">
        <h2 className="font-display text-lg font-semibold uppercase tracking-wide text-[var(--navy)]">
          Order summary
        </h2>
        <ul className="mt-4 space-y-3">
          {items.map((item) => (
            <li key={item.productId} className="flex gap-3">
              <ProductImageFrame
                src={item.image}
                alt=""
                variant="cart"
                sizes="56px"
                className="h-14 w-14 shrink-0 rounded-md"
              />
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-sm font-medium text-[var(--navy)]">{item.title}</p>
                <p className="mt-0.5 text-xs tabular-nums text-[var(--ink-muted)]">
                  Qty {item.quantity} · {formatMoney(item.price * item.quantity, item.currency)}
                </p>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-4 space-y-2 border-t border-[var(--line)] pt-4 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-[var(--ink-muted)]">Subtotal</span>
            <span className="font-semibold tabular-nums text-[var(--navy)]">{formatMoney(subtotal)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[var(--ink-muted)]">Shipping</span>
            <span className="tabular-nums text-[var(--navy)]">
              {shipping !== null ? formatMoney(shipping) : "Calculated next"}
            </span>
          </div>
          {orderTotal !== null ? (
            <div className="flex items-center justify-between border-t border-[var(--line)] pt-2">
              <span className="font-medium text-[var(--navy)]">Estimated total</span>
              <span className="text-lg font-semibold tabular-nums text-[var(--navy)]">
                {formatMoney(orderTotal)}
              </span>
            </div>
          ) : null}
        </div>
        <p className="mt-4 text-xs leading-relaxed text-[var(--ink-muted)]">
          <Link href="/shipping" className="font-medium text-[var(--field)] hover:underline">
            Shipping
          </Link>
          {" · "}
          <Link href="/returns" className="font-medium text-[var(--field)] hover:underline">
            30-day returns
          </Link>
          {" on unused parts in original packaging."}
        </p>
      </aside>
    </div>
  );
}
