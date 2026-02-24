"use client";

import { RefreshCw } from "lucide-react";
import { useTransition } from "react";

interface WidgetCardProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  onRefresh?: () => Promise<void> | void;
  className?: string;
  dragHandle?: React.ReactNode;
}

export function WidgetCard({ title, subtitle, children, onRefresh, className = "", dragHandle }: WidgetCardProps) {
  const [isPending, startTransition] = useTransition();

  const handleRefresh = () => {
    if (!onRefresh) return;
    startTransition(async () => {
      await onRefresh();
    });
  };

  return (
    <div className={`rounded-xl border border-border-theme bg-surface-raised overflow-hidden flex flex-col ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
        <div className="flex items-center gap-2 min-w-0">
          {dragHandle && (
            <div className="cursor-grab active:cursor-grabbing text-white/20 hover:text-white/40 shrink-0">
              {dragHandle}
            </div>
          )}
          <div className="min-w-0">
            <h3 className="text-white text-sm font-bold leading-tight truncate">{title}</h3>
            {subtitle && <p className="text-white/40 text-xs leading-tight">{subtitle}</p>}
          </div>
        </div>
        {onRefresh && (
          <button
            onClick={handleRefresh}
            disabled={isPending}
            title="Refresh"
            className="p-1.5 rounded-lg border border-white/10 hover:border-white/25 text-white/40 hover:text-white disabled:opacity-30 transition-colors shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isPending ? "animate-spin" : ""}`} />
          </button>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">{children}</div>
    </div>
  );
}
