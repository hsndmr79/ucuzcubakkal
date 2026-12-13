import Link from "next/link";
import { cn } from "@/lib/utils";

interface UcbLogoProps {
  asLink?: boolean;
  href?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
  iconOnly?: boolean;
}

const SIZES = {
  sm: { text: "text-[16px]", pad: "px-3 py-1" },
  md: { text: "text-[20px]", pad: "px-4 py-1.5" },
  lg: { text: "text-[28px]", pad: "px-5 py-2" },
} as const;

// Pi logosu gibi: mor hapin icinde altin yazi (Atma Bold 700), logo gorseli yok.
function Wordmark({ sizeKey, className }: { sizeKey: "sm" | "md" | "lg"; className?: string }) {
  const { text, pad } = SIZES[sizeKey];
  return (
    <span className={cn("pi-gradient rounded-full inline-flex items-center shadow-lg ring-1 ring-white/25 select-none", pad, className)}>
      <span className={cn("font-[family-name:var(--font-atma)] font-bold leading-none tracking-tight whitespace-nowrap text-[#FDBA42]", text)}>
        Ucuzcubakkal
      </span>
    </span>
  );
}

export function UcbLogo({
  asLink = true,
  href = "/",
  size = "md",
  className,
  iconOnly = false,
}: UcbLogoProps) {
  const inner = iconOnly ? (
    <span
      className={cn(
        "pi-gradient text-[#FDBA42] flex items-center justify-center select-none shadow-md ring-1 ring-white/25 font-black flex-shrink-0 rounded-full",
        size === "sm" ? "h-8 w-8 text-base" : size === "lg" ? "h-12 w-12 text-2xl" : "h-10 w-10 text-xl",
        className
      )}
      aria-label="Ucuzcubakkal"
    >
      π
    </span>
  ) : (
    <Wordmark sizeKey={size} className={className} />
  );

  if (!asLink) return inner;

  return (
    <Link href={href} className="outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl">
      {inner}
    </Link>
  );
}
