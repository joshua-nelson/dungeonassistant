import { cn } from "@/lib/utils";
import { type ButtonHTMLAttributes } from "react";

interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  asSpan?: boolean;
}

export function Chip({ className, children, asSpan, ...props }: ChipProps) {
  const cls = cn(
    "inline-flex items-center text-[11px] text-ink-3 px-[7px] py-[3px]",
    "border border-line-soft rounded-[5px] cursor-pointer",
    "hover:text-ink-0 hover:bg-surface-2 hover:border-line transition-colors",
    className
  );
  if (asSpan) return <span className={cls}>{children}</span>;
  return (
    <button type="button" className={cls} {...props}>
      {children}
    </button>
  );
}
