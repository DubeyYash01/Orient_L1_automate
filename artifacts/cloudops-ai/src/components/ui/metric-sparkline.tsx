import { Area, AreaChart, ResponsiveContainer } from "recharts";

interface MetricSparklineProps {
  data: number[];
  color?: string;
  height?: number;
}

export function MetricSparkline({ data, color = "#0ea5e9", height = 40 }: MetricSparklineProps) {
  const chartData = data.map((value, i) => ({ value, index: i }));

  return (
    <div style={{ height, width: "100%" }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData}>
          <defs>
            <linearGradient id={`gradient-${color}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.3} />
              <stop offset="95%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2}
            fillOpacity={1}
            fill={`url(#gradient-${color})`}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
