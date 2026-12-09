import Link from "next/link";
import { PackageCheck, ShieldCheck, Truck } from "lucide-react";

const items = [
  {
    icon: Truck,
    label: "Same-day cut-off 3 PM CT",
    href: "/shipping",
  },
  {
    icon: PackageCheck,
    label: "30-day returns",
    href: "/returns",
  },
  {
    icon: ShieldCheck,
    label: "Fitment guidance on every part",
    href: "/shipping",
  },
];

export function PdpTrustRow() {
  return (
    <ul className="mt-5 space-y-2 border-t border-[var(--line)] pt-5">
      {items.map(({ icon: Icon, label, href }) => (
        <li key={label}>
          <Link
            href={href}
            className="flex items-center gap-2 text-sm text-[var(--ink-muted)] transition-colors hover:text-[var(--field)]"
          >
            <Icon className="h-4 w-4 shrink-0 text-[var(--field)]" strokeWidth={1.5} />
            <span>{label}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
