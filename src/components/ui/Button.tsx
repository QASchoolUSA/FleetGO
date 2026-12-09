import { cn } from "@/lib/format";

type Variant = "primary" | "secondary" | "ghost" | "outline";
type Size = "md" | "lg" | "sm";

const variants: Record<Variant, string> = {
  primary:
    "bg-[var(--signal)] text-white hover:bg-[var(--signal-dark)] disabled:cursor-not-allowed disabled:opacity-40",
  secondary:
    "bg-[var(--field)] text-white hover:bg-[var(--navy)] disabled:cursor-not-allowed disabled:opacity-40",
  ghost:
    "border border-[var(--line)] bg-transparent text-[var(--navy)] hover:bg-[var(--surface-muted)] disabled:opacity-40",
  outline:
    "border border-[var(--line)] bg-white text-[var(--navy)] hover:border-[var(--field)]/35 disabled:opacity-40",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-3 text-xs",
  md: "h-11 px-4 text-sm",
  lg: "h-12 px-6 text-sm",
};

export function buttonClassName({
  variant = "primary",
  size = "md",
  className,
  uppercase = false,
}: {
  variant?: Variant;
  size?: Size;
  className?: string;
  uppercase?: boolean;
} = {}) {
  return cn(
    "inline-flex items-center justify-center rounded-md font-semibold transition-colors",
    uppercase && "uppercase tracking-wide",
    variants[variant],
    sizes[size],
    className,
  );
}

export function Button({
  variant = "primary",
  size = "md",
  uppercase = false,
  className,
  type = "button",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  uppercase?: boolean;
}) {
  return (
    <button
      type={type}
      className={buttonClassName({ variant, size, uppercase, className })}
      {...props}
    />
  );
}
