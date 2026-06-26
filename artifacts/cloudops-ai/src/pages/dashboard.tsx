import { useState, useMemo } from "react";
import { Layout } from "@/components/layout";
import { 
  useGetInventorySummary, 
  useGetAccountHealth, 
  useGetInventory,
  getGetAccountHealthQueryKey,
  getGetInventorySummaryQueryKey
} from "@workspace/api-client-react";
import { HealthRingChart } from "@/components/ui/health-ring-chart";
import { StatCard } from "@/components/ui/stat-card";
import { AuditLogFeed } from "@/components/ui/audit-log-feed";
import { HealthBadge } from "@/components/ui/health-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, PieChart, Pie, Cell } from "recharts";
import { Server, Database, AlertCircle, ShieldAlert, Globe, Activity, Lock, ChevronRight } from "lucide-react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";

const MOCK_CPU_DATA = [
  { time: "00:00", acc1: 45, acc2: 30, acc3: 65 },
  { time: "04:00", acc1: 42, acc2: 35, acc3: 60 },
  { time: "08:00", acc1: 55, acc2: 45, acc3: 75 },
  { time: "12:00", acc1: 70, acc2: 60, acc3: 85 },
  { time: "16:00", acc1: 65, acc2: 55, acc3: 80 },
  { time: "20:00", acc1: 50, acc2: 40, acc3: 70 },
  { time: "24:00", acc1: 45, acc2: 35, acc3: 65 },
];

export default function Dashboard() {
  const [selectedAccountId, setSelectedAccountId] = useState("");
  const queryClient = useQueryClient();

  const { data: summary, isLoading: isLoadingSummary, isRefetching: isRefetchingSummary } = useGetInventorySummary();
  
  const { data: accountHealth, isLoading: isLoadingHealth, isRefetching: isRefetchingHealth } = useGetAccountHealth(
    selectedAccountId || "global", // Provide a default if empty to avoid failing, though in reality "global" might not be a valid account ID in the real API
    {
      query: {
        enabled: !!selectedAccountId,
        queryKey: getGetAccountHealthQueryKey(selectedAccountId),
      }
    }
  );

  const { data: issuesData, isLoading: isLoadingIssues } = useGetInventory({
    health: "critical",
    limit: 10,
    ...(selectedAccountId ? { account_id: selectedAccountId } : {}),
  });

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: getGetInventorySummaryQueryKey() });
    if (selectedAccountId) {
      queryClient.invalidateQueries({ queryKey: getGetAccountHealthQueryKey(selectedAccountId) });
    }
  };

  // Derive stats
  const score = selectedAccountId && accountHealth ? accountHealth.score : 85; // Default global score
  const totalRes = summary?.total_resources || 0;
  const critical = summary?.by_health?.critical || 0;
  const warning = summary?.by_health?.warning || 0;
  const healthy = summary?.by_health?.healthy || 0;

  const pieData = useMemo(() => [
    { name: "Healthy", value: healthy, color: "#22c55e" },
    { name: "Warning", value: warning, color: "#f59e0b" },
    { name: "Critical", value: critical, color: "#ef4444" },
  ].filter(d => d.value > 0), [healthy, warning, critical]);

  return (
    <Layout title="Dashboard" accountId={selectedAccountId} onAccountChange={setSelectedAccountId}>
      
      {/* Row 1: Health Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <Card className="bg-slate-900 border-slate-800 lg:col-span-1 flex flex-col">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg text-slate-200 font-semibold flex items-center gap-2">
              <Activity className="h-5 w-5 text-sky-500" /> Infrastructure Health
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-center">
            {isLoadingSummary && !selectedAccountId ? (
              <div className="flex justify-center py-10"><Skeleton className="h-48 w-48 rounded-full bg-slate-800" /></div>
            ) : (
              <HealthRingChart 
                score={score} 
                accountName={selectedAccountId ? (accountHealth?.account_id || "Selected Account") : "Global View"} 
                timeAgo="5m"
                onRefresh={handleRefresh}
                isRefreshing={isRefetchingSummary || isRefetchingHealth}
              />
            )}
          </CardContent>
        </Card>

        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          <StatCard 
            title="Total Resources" 
            value={isLoadingSummary ? "..." : totalRes} 
            icon={<Globe className="h-6 w-6" />} 
            color="blue"
            trend={{ value: 2.4, isPositive: true }}
          />
          <StatCard 
            title="Critical Alerts" 
            value={isLoadingSummary ? "..." : critical} 
            icon={<AlertCircle className="h-6 w-6" />} 
            color="red"
            trend={{ value: 5, isPositive: false }}
          />
          <StatCard 
            title="Warnings" 
            value={isLoadingSummary ? "..." : warning} 
            icon={<ShieldAlert className="h-6 w-6" />} 
            color="amber"
          />
          <StatCard 
            title="Healthy Resources" 
            value={isLoadingSummary ? "..." : healthy} 
            icon={<Server className="h-6 w-6" />} 
            color="green"
            trend={{ value: 1.2, isPositive: true }}
          />
          <StatCard 
            title="Cost This Month" 
            value="—" 
            icon={<Lock className="h-6 w-6 opacity-50" />} 
            color="gray"
            tooltip="Phase 2 Feature"
          />
          <StatCard 
            title="Security Findings" 
            value="—" 
            icon={<Lock className="h-6 w-6 opacity-50" />} 
            color="gray"
            tooltip="Phase 2 Feature"
          />
        </div>
      </div>

      {/* Row 2: Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-6 duration-500 delay-150 fill-mode-both">
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-slate-200 text-base">CPU Trend (24h)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={MOCK_CPU_DATA} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis dataKey="time" stroke="#475569" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#475569" fontSize={12} tickLine={false} axisLine={false} domain={[0, 100]} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f1f5f9' }}
                    itemStyle={{ color: '#f1f5f9' }}
                  />
                  <ReferenceLine y={80} stroke="#ef4444" strokeDasharray="3 3" />
                  <Line type="monotone" dataKey="acc1" stroke="#0ea5e9" strokeWidth={2} dot={false} isAnimationActive={false} />
                  <Line type="monotone" dataKey="acc2" stroke="#8b5cf6" strokeWidth={2} dot={false} isAnimationActive={false} />
                  <Line type="monotone" dataKey="acc3" stroke="#10b981" strokeWidth={2} dot={false} isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-slate-200 text-base">Health Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[250px] w-full relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={90}
                    paddingAngle={2}
                    dataKey="value"
                    stroke="none"
                    isAnimationActive={false}
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f1f5f9', borderRadius: '0.5rem' }}
                    itemStyle={{ color: '#f1f5f9' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-3xl font-bold text-slate-100">{totalRes}</span>
                <span className="text-xs text-slate-400 font-medium">Resources</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Row 3: Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-8 duration-500 delay-300 fill-mode-both pb-10">
        <Card className="bg-slate-900 border-slate-800 flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-slate-200 text-base">Top Issues</CardTitle>
            <Link href="/inventory" className="text-sm text-sky-400 hover:text-sky-300 flex items-center">
              View All <ChevronRight className="h-4 w-4 ml-1" />
            </Link>
          </CardHeader>
          <CardContent className="flex-1 p-0">
            {isLoadingIssues ? (
              <div className="p-6 space-y-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full bg-slate-800" />
                ))}
              </div>
            ) : issuesData?.resources && issuesData.resources.length > 0 ? (
              <div className="divide-y divide-slate-800/50">
                {issuesData.resources.slice(0, 10).map((issue) => (
                  <Link key={issue.id} href={`/${issue.service.toLowerCase()}?search=${issue.resource_id}`} className="flex items-center gap-4 p-4 hover:bg-slate-800/50 transition-colors">
                    <HealthBadge status={issue.health_status} size="sm" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-200 truncate">{issue.resource_name || issue.resource_id}</p>
                      <p className="text-xs text-slate-500 truncate">{issue.account_name} • {issue.service} • {issue.region}</p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="p-10 text-center text-slate-500 flex flex-col items-center">
                <div className="bg-green-500/10 p-3 rounded-full mb-3">
                  <Server className="h-6 w-6 text-green-500" />
                </div>
                <p>No critical issues detected.</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800 flex flex-col">
          <CardHeader>
            <CardTitle className="text-slate-200 text-base">Recent Events</CardTitle>
          </CardHeader>
          <CardContent className="flex-1">
            <AuditLogFeed />
          </CardContent>
        </Card>
      </div>
      
    </Layout>
  );
}
