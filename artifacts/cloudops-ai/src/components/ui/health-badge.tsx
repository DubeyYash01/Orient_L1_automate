import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const healthBadgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full font-medium transition-colors border",
  {
    variants: {
      status: {
        healthy: "bg-green-500/10 text-green-500 border-green-500/20",
        warning: "bg-amber-500/10 text-amber-500 border-amber-500/20",
        critical: "bg-red-500/10 text-red-500 border-red-500/20",
        unknown: "bg-slate-500/10 text-slate-500 border-slate-500/20",
      },
      size: {
        sm: "px-2 py-0.5 text-xs",
        md: "px-2.5 py-1 text-sm",
      },
    },
    defaultVariants: {
      status: "unknown",
      size: "md",
    },
  }
);

interface HealthBadgeProps extends VariantProps<typeof healthBadgeVariants> {
  className?: string;
  statusText?: string;
}

export function HealthBadge({ status, size, className, statusText }: HealthBadgeProps) {
  const displayStatus = statusText || (status ? status.charAt(0).toUpperCase() + status.slice(1) : "Unknown");
  
  return (
    <div className={cn(healthBadgeVariants({ status, size }), className)}>
      {status === "critical" && (
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
        </span>
      )}
      {status === "warning" && (
        <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
      )}
      {status === "healthy" && (
        <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
      )}
      {displayStatus}
    </div>
  );
}
