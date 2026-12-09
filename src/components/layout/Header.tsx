"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { Menu, ShoppingCart, Truck, X } from "lucide-react";
import { useCart } from "@/lib/cart/store";
import { useGarage } from "@/lib/garage/store";
import { vehicleLabel } from "@/lib/vehicles";
import { SearchBar } from "@/components/catalog/SearchBar";
import { VehicleFinder } from "@/components/vehicle/VehicleFinder";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { cn } from "@/lib/format";
import type { CatalogCategory } from "@/lib/catalog/types";

export function Header({
  navCategories,
  allCategories,
}: {
  navCategories: CatalogCategory[];
  allCategories: CatalogCategory[];
}) {
  const nav = navCategories.map((cat) => ({
    href: `/c/${cat.slug}`,
    label: cat.title,
  }));
  const drawerCategories = allCategories.map((cat) => ({
    href: `/c/${cat.slug}`,
    label: cat.title,
  }));

  const count = useCart((s) => s.items.reduce((n, i) => n + i.quantity, 0));
  const openCart = useCart((s) => s.openCart);
  const vehicle = useGarage((s) => s.vehicle);
  const finderOpen = useGarage((s) => s.finderOpen);
  const openFinder = useGarage((s) => s.openFinder);
  const closeFinder = useGarage((s) => s.closeFinder);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-50 border-b bg-[var(--surface)] transition-colors",
          scrolled ? "border-[var(--line)] shadow-sm" : "border-transparent",
        )}
      >
        <div className="bg-[var(--field)] text-[var(--surface)]">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-1.5 text-xs sm:px-6">
            <p className="truncate">
              Same-day cut-off 3 PM CT · USPS Ground Advantage at checkout
            </p>
            <a href="tel:18005550188" className="shrink-0 font-medium hover:underline">
              (800) 555-0188
            </a>
          </div>
        </div>

        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[var(--line)] text-[var(--field)] transition-colors hover:bg-[var(--surface-muted)] lg:hidden"
            aria-label="Open menu"
            onClick={() => setMobileOpen(true)}
          >
            <Menu className="h-5 w-5" strokeWidth={1.5} />
          </button>

          <Link href="/" className="shrink-0">
            <span className="font-display text-2xl font-semibold uppercase tracking-[0.04em] text-[var(--field)] sm:text-3xl">
              MegaStock<span className="text-[var(--signal)]">US</span>
            </span>
          </Link>

          <div className="mx-2 hidden min-w-0 flex-1 md:block">
            <Suspense fallback={<div className="h-11 w-full rounded-md border border-[var(--line)] bg-[var(--surface-muted)]" />}>
              <SearchBar />
            </Suspense>
          </div>

          <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={openFinder}
              className="hidden items-center gap-2 rounded-md border border-[var(--line)] bg-[var(--surface-muted)] px-3 py-2 text-left text-sm text-[var(--ink)] transition-colors hover:border-[var(--field)]/40 hover:bg-[var(--field)]/5 lg:inline-flex"
            >
              <Truck className="h-4 w-4 text-[var(--field)]" strokeWidth={1.5} />
              <span className="max-w-[180px] truncate">
                {vehicle ? vehicleLabel(vehicle) : "Select your vehicle"}
              </span>
            </button>

            <button
              type="button"
              onClick={openCart}
              className="relative inline-flex h-10 items-center gap-2 rounded-md bg-[var(--field)] px-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--navy)]"
              aria-label="Open cart"
            >
              <ShoppingCart className="h-4 w-4" strokeWidth={1.5} />
              <span className="hidden sm:inline">Cart</span>
              {count > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-md bg-[var(--signal)] px-1 text-[11px] font-semibold tabular-nums text-white">
                  {count}
                </span>
              )}
            </button>
          </div>
        </div>

        <div className="border-t border-[var(--line)] px-4 py-2 md:hidden">
          <div className="flex items-center gap-2">
            <div className="min-w-0 flex-1">
              <Suspense fallback={<div className="h-10 w-full rounded-md border border-[var(--line)] bg-[var(--surface-muted)]" />}>
                <SearchBar compact />
              </Suspense>
            </div>
            <button
              type="button"
              onClick={openFinder}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-md border border-[var(--line)] bg-[var(--surface-muted)] px-2.5 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--field)]/40"
              aria-label={vehicle ? `Vehicle: ${vehicleLabel(vehicle)}` : "Select your vehicle"}
            >
              <Truck className="h-4 w-4 text-[var(--field)]" strokeWidth={1.5} />
              <span className="max-w-[4.5rem] truncate sm:max-w-[7rem]">
                {vehicle ? `${vehicle.year}` : "Vehicle"}
              </span>
            </button>
          </div>
        </div>

        <nav className="hidden border-t border-[var(--line)] lg:block">
          <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 sm:px-6">
            <Link
              href="/shop"
              className="whitespace-nowrap px-3 py-2.5 text-sm font-medium text-[var(--field)] transition-colors hover:text-[var(--navy)]"
            >
              Shop all
            </Link>
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="whitespace-nowrap px-3 py-2.5 text-sm font-medium text-[var(--ink-muted)] transition-colors hover:text-[var(--field)]"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/#categories"
              className="whitespace-nowrap px-3 py-2.5 text-sm font-medium text-[var(--ink-muted)] transition-colors hover:text-[var(--field)]"
            >
              All categories
            </Link>
          </div>
        </nav>
      </header>

      {mobileOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/40"
            aria-label="Close menu"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 flex w-[86%] max-w-sm flex-col bg-[var(--surface)] shadow-xl">
            <div className="flex items-center justify-between border-b border-[var(--line)] px-4 py-3">
              <span className="font-display text-xl font-semibold uppercase tracking-[0.04em] text-[var(--field)]">
                MegaStock<span className="text-[var(--signal)]">US</span>
              </span>
              <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close">
                <X className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </div>
            <div className="space-y-1 overflow-y-auto p-4">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openFinder();
                }}
                className="mb-3 flex w-full items-center gap-2 rounded-md border border-[var(--line)] bg-[var(--surface-muted)] px-3 py-3 text-left text-sm"
              >
                <Truck className="h-4 w-4 text-[var(--field)]" strokeWidth={1.5} />
                {vehicle ? vehicleLabel(vehicle) : "Select your vehicle"}
              </button>
              <Link
                href="/shop"
                onClick={() => setMobileOpen(false)}
                className="block rounded-md px-3 py-2.5 text-sm font-medium"
              >
                Shop all
              </Link>
              {drawerCategories.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-md px-3 py-2.5 text-sm"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/#categories"
                onClick={() => setMobileOpen(false)}
                className="block rounded-md px-3 py-2.5 text-sm font-medium text-[var(--field)]"
              >
                All categories
              </Link>
              <div className="my-3 h-px bg-[var(--line)]" />
              <Link href="/about" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm">
                About
              </Link>
              <Link href="/contact" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm">
                Contact
              </Link>
            </div>
          </div>
        </div>
      )}

      <VehicleFinder open={finderOpen} onClose={closeFinder} />
      <CartDrawer />
    </>
  );
}
