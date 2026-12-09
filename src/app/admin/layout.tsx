import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "MegaStockUS Ops",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[var(--surface-muted)] text-[var(--ink)] [color-scheme:light]">
      {children}
    </div>
  );
}
