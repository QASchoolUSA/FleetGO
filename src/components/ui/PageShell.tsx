import { cn } from "@/lib/format";

const sizes = {
  default: "max-w-7xl",
  narrow: "max-w-xl",
  content: "max-w-3xl",
  wide: "max-w-5xl",
} as const;

export function PageShell({
  children,
  className,
  size = "default",
}: {
  children: React.ReactNode;
  className?: string;
  size?: keyof typeof sizes;
}) {
  return (
    <div className={cn("mx-auto px-4 py-6 sm:px-6 sm:py-10", sizes[size], className)}>
      {children}
    </div>
  );
}
