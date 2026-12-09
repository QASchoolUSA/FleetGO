"use client";

import Link from "next/link";
import { PackageCheck, ShieldCheck, Truck } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

const items = [
  {
    icon: Truck,
    title: "Same-day cut-off 3 PM CT",
    copy: "USPS Ground Advantage quoted at checkout from our Florida warehouse.",
    href: "/shipping",
  },
  {
    icon: ShieldCheck,
    title: "Fitment filtering",
    copy: "Select your vehicle to badge and filter parts that bolt up the first time.",
    href: "/shop",
  },
  {
    icon: PackageCheck,
    title: "30-day returns",
    copy: "Unused parts in original packaging — prepaid return shipping on approved returns.",
    href: "/returns",
  },
];

export function TrustStrip() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="border-y border-[var(--line)] bg-[var(--surface-muted)]">
      <motion.div
        className="mx-auto grid max-w-7xl divide-y divide-[var(--line)] md:grid-cols-3 md:divide-x md:divide-y-0"
        initial={reduceMotion ? false : { opacity: 0, y: 6 }}
        whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-20px" }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        {items.map(({ icon: Icon, title, copy, href }) => (
          <Link
            key={title}
            href={href}
            className="flex gap-3 px-4 py-6 transition-colors hover:bg-white/60 sm:px-6 sm:py-7"
          >
            <Icon className="mt-0.5 h-5 w-5 shrink-0 text-[var(--field)]" strokeWidth={1.5} />
            <div>
              <h3 className="text-sm font-medium text-[var(--navy)]">{title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-[var(--ink-muted)]">{copy}</p>
            </div>
          </Link>
        ))}
      </motion.div>
    </section>
  );
}
