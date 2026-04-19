import { cn } from "@/lib/utils";
import { type ButtonHTMLAttributes } from "react";

type BtnVariant = "default" | "primary" | "ghost";

interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: BtnVariant;
}

export function Btn({ variant = "default", className, children, ...props }: BtnProps) {
  return (
    <button
      type="button"
      className={cn(
        "h-[26px] px-[10px] text-[11.5px] rounded-[6px] inline-flex items-center gap-[6px]",
        "border border-line bg-surface-2 text-ink-1 hover:bg-surface-3 transition-colors",
        variant === "primary" && "bg-[var(--accent)] text-[oklch(0.15_0.02_40)] border-transparent font-medium hover:bg-[oklch(0.80_0.13_52)]",
        variant === "ghost" && "bg-transparent border-transparent text-ink-2 hover:text-ink-0 hover:bg-surface-2",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
