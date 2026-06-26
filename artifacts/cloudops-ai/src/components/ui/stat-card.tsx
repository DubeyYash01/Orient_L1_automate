import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  color?: "blue" | "green" | "amber" | "red" | "gray";
  onClick?: () => void;
  className?: string;
  tooltip?: string;
}

export function StatCard({ title, value, icon, trend, color = "blue", onClick, className, tooltip }: StatCardProps) {
  const colorStyles = {
    blue: "text-blue-500 bg-blue-500/10 border-blue-500/20 group-hover:border-blue-500/50 group-hover:shadow-[0_0_15px_rgba(14,165,233,0.15)]",
    green: "text-green-500 bg-green-500/10 border-green-500/20 group-hover:border-green-500/50 group-hover:shadow-[0_0_15px_rgba(34,197,94,0.15)]",
    amber: "text-amber-500 bg-amber-500/10 border-amber-500/20 group-hover:border-amber-500/50 group-hover:shadow-[0_0_15px_rgba(245,158,11,0.15)]",
    red: "text-red-500 bg-red-500/10 border-red-500/20 group-hover:border-red-500/50 group-hover:shadow-[0_0_15px_rgba(239,68,68,0.15)]",
    gray: "text-slate-400 bg-slate-500/5 border-slate-500/20",
  };

  const isClickable = !!onClick;

  return (
    <Card 
      className={cn(
        "group relative overflow-hidden transition-all duration-300 backdrop-blur-sm border-white/5",
        isClickable ? "cursor-pointer hover:scale-[1.02]" : "",
        colorStyles[color],
        className
      )}
      onClick={onClick}
      title={tooltip}
    >
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div className={cn("p-2.5 rounded-lg", colorStyles[color].split(" ")[1], colorStyles[color].split(" ")[0])}>
            {icon}
          </div>
          {trend && (
            <div className={cn(
              "flex items-center text-sm font-medium",
              trend.isPositive ? "text-green-500" : trend.value < 0 ? "text-red-500" : "text-slate-400"
            )}>
              {trend.isPositive ? <TrendingUp className="h-4 w-4 mr-1" /> : trend.value < 0 ? <TrendingDown className="h-4 w-4 mr-1" /> : <Minus className="h-4 w-4 mr-1" />}
              {Math.abs(trend.value)}%
            </div>
          )}
        </div>
        <div>
          <h3 className="text-3xl font-bold tracking-tight text-slate-100">{value}</h3>
          <p className="text-sm text-slate-400 mt-1 font-medium">{title}</p>
        </div>
      </CardContent>
    </Card>
  );
}
