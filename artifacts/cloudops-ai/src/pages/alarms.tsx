import { useState } from "react";
import { Layout } from "@/components/layout";
import { useGetAlarms } from "@workspace/api-client-react";
import { ResourceTable, ColumnDef } from "@/components/ui/resource-table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Bell, AlertTriangle, AlertCircle, CheckCircle2, Download } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { CloudWatchAlarm } from "@workspace/api-client-react/src/generated/api.schemas";

export default function Alarms() {
  const [selectedAccountId, setSelectedAccountId] = useState<string>("");
  const [search, setSearch] = useState("");
  const [stateFilter, setStateFilter] = useState("all");

  const { data, isLoading } = useGetAlarms({
    ...(selectedAccountId ? { account_id: selectedAccountId } : {}),
    ...(search ? { search } : {}),
    ...(stateFilter !== "all" ? { state: stateFilter } : {}),
    limit: 50,
  });

  const columns: ColumnDef<CloudWatchAlarm>[] = [
    {
      key: "name",
      header: "Alarm Name",
      cell: (row) => (
        <div>
          <div className="font-medium text-slate-200">{row.alarm_name}</div>
          <div className="text-xs text-slate-500">{row.description || "No description"}</div>
        </div>
      ),
    },
    {
      key: "state",
      header: "State",
      cell: (row) => {
        if (row.state === "ALARM") {
          return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-red-500/10 text-red-500 border border-red-500/20"><AlertCircle className="w-3 h-3 mr-1" /> ALARM</span>;
        }
        if (row.state === "INSUFFICIENT_DATA") {
          return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-amber-500/10 text-amber-500 border border-amber-500/20"><AlertTriangle className="w-3 h-3 mr-1" /> INSUFFICIENT DATA</span>;
        }
        return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-green-500/10 text-green-500 border border-green-500/20"><CheckCircle2 className="w-3 h-3 mr-1" /> OK</span>;
      },
    },
    {
      key: "account",
      header: "Account / Region",
      cell: (row) => (
        <div>
          <div className="text-sm text-slate-300">{row.account_id}</div>
          <div className="text-xs text-slate-500">{row.region}</div>
        </div>
      ),
    },
    {
      key: "metric",
      header: "Metric / Namespace",
      cell: (row) => (
        <div>
          <div className="text-sm text-sky-400 font-medium">{row.metric_name}</div>
          <div className="text-xs text-slate-500">{row.namespace}</div>
        </div>
      ),
    },
    {
      key: "threshold",
      header: "Threshold",
      cell: (row) => <span className="text-sm text-slate-300 font-mono">{row.comparison_operator} {row.threshold}</span>,
    },
    {
      key: "updated",
      header: "Last Updated",
      cell: (row) => <span className="text-xs text-slate-400">{formatDistanceToNow(new Date(row.updated_at), { addSuffix: true })}</span>,
    },
  ];

  return (
    <Layout title="CloudWatch Alarms" accountId={selectedAccountId} onAccountChange={setSelectedAccountId}>
      
      {/* Stats Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 flex flex-col">
          <span className="text-slate-500 text-xs font-semibold uppercase">Total Alarms</span>
          <span className="text-2xl font-bold text-slate-100">{data?.stats?.total || 0}</span>
        </div>
        <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 flex flex-col relative overflow-hidden">
          <span className="text-red-400/80 text-xs font-semibold uppercase">In Alarm</span>
          <span className="text-2xl font-bold text-red-500">{data?.stats?.in_alarm || 0}</span>
          {(data?.stats?.in_alarm || 0) > 0 && <div className="absolute top-0 right-0 w-16 h-16 bg-red-500/20 blur-xl rounded-full translate-x-1/2 -translate-y-1/2"></div>}
        </div>
        <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4 flex flex-col">
          <span className="text-green-400/80 text-xs font-semibold uppercase">OK</span>
          <span className="text-2xl font-bold text-green-500">{data?.stats?.ok || 0}</span>
        </div>
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-4 flex flex-col">
          <span className="text-amber-400/80 text-xs font-semibold uppercase">Insufficient Data</span>
          <span className="text-2xl font-bold text-amber-500">{data?.stats?.insufficient_data || 0}</span>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
          <Input 
            placeholder="Search alarm name or metric..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-slate-900 border-slate-800 text-slate-200"
          />
        </div>
        
        <Select value={stateFilter} onValueChange={setStateFilter}>
          <SelectTrigger className="w-[200px] bg-slate-900 border-slate-800 text-slate-200">
            <SelectValue placeholder="State" />
          </SelectTrigger>
          <SelectContent className="bg-slate-900 border-slate-800">
            <SelectItem value="all">All States</SelectItem>
            <SelectItem value="ALARM" className="text-red-400">ALARM</SelectItem>
            <SelectItem value="OK" className="text-green-400">OK</SelectItem>
            <SelectItem value="INSUFFICIENT_DATA" className="text-amber-400">INSUFFICIENT_DATA</SelectItem>
          </SelectContent>
        </Select>

        <Button variant="outline" className="border-slate-800 bg-slate-900 text-slate-200 hover:bg-slate-800">
          <Download className="h-4 w-4 mr-2" /> Export
        </Button>
      </div>

      {/* Table */}
      <ResourceTable
        columns={columns}
        data={data?.alarms || []}
        loading={isLoading}
        emptyMessage="No alarms found matching criteria"
        emptyIcon={<Bell className="h-10 w-10 text-slate-500 mb-4" />}
        getRowId={(row) => row.alarm_arn}
        rowClassName={(row) => {
          if (row.state === "ALARM") return "border-l-2 border-l-red-500 bg-red-500/5";
          if (row.state === "INSUFFICIENT_DATA") return "border-l-2 border-l-amber-500 bg-amber-500/5";
          return "";
        }}
      />

    </Layout>
  );
}
