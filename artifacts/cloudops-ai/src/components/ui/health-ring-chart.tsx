import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { Button } from "./button";
import { RefreshCw } from "lucide-react";

interface HealthRingChartProps {
  score: number;
  accountName: string;
  timeAgo: string;
  onRefresh: () => void;
  isRefreshing?: boolean;
}

export function HealthRingChart({ score, accountName, timeAgo, onRefresh, isRefreshing }: HealthRingChartProps) {
  const data = [
    { name: "Score", value: score },
    { name: "Remaining", value: 100 - score },
  ];

  let color = "#ef4444"; // red
  if (score >= 70) color = "#22c55e"; // green
  else if (score >= 40) color = "#f59e0b"; // amber

  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[250px]">
      <div className="relative w-48 h-48">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={70}
              outerRadius={90}
              startAngle={90}
              endAngle={-270}
              dataKey="value"
              stroke="none"
              isAnimationActive={false}
            >
              <Cell fill={color} />
              <Cell fill="#1e293b" />
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-bold text-slate-100">{score}</span>
          <span className="text-sm text-slate-400 font-medium">/ 100</span>
        </div>
      </div>
      
      <div className="text-center mt-4">
        <h3 className="font-semibold text-slate-200">{accountName}</h3>
        <div className="flex items-center justify-center gap-2 mt-1 text-sm text-slate-500">
          <span>as of {timeAgo}</span>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-6 w-6 text-slate-400 hover:text-sky-400"
            onClick={onRefresh}
            disabled={isRefreshing}
          >
            <RefreshCw className={`h-3 w-3 ${isRefreshing ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>
    </div>
  );
}
