import { cn } from "@/lib/utils";
import { type ReactNode } from "react";

interface PanelProps {
  className?: string;
  children: ReactNode;
}

export function Panel({ className, children }: PanelProps) {
  return (
    <div className={cn("border border-line-soft rounded-[8px] bg-surface-1", className)}>
      {children}
    </div>
  );
}

interface PanelHeadProps {
  title: ReactNode;
  count?: string;
  action?: ReactNode;
}

export function PanelHead({ title, count, action }: PanelHeadProps) {
  return (
    <div className="flex items-center justify-between px-3 py-2 border-b border-line-soft">
      <div className="flex items-center gap-2 text-ink-1 text-[11.5px] font-medium uppercase tracking-[0.06em]">
        {title}
        {count && (
          <span className="text-ink-3 font-mono font-normal text-[10.5px]">{count}</span>
        )}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}

export function PanelBody({ className, children }: PanelProps) {
  return (
    <div className={cn("p-3 flex flex-col gap-2", className)}>{children}</div>
  );
}
