import { useState } from "react";
import { Layout } from "@/components/layout";
import { useGetEC2Instances } from "@workspace/api-client-react";
import { ResourceTable, ColumnDef } from "@/components/ui/resource-table";
import { HealthBadge } from "@/components/ui/health-badge";
import { MetricSparkline } from "@/components/ui/metric-sparkline";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Download, Search, Server, Cpu, HardDrive, MemoryStick } from "lucide-react";
import type { EC2Instance } from "@workspace/api-client-react/src/generated/api.schemas";

export default function EC2Instances() {
  const [selectedAccountId, setSelectedAccountId] = useState<string>("");
  const [search, setSearch] = useState("");
  const [healthFilter, setHealthFilter] = useState("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const { data, isLoading } = useGetEC2Instances({
    ...(selectedAccountId ? { account_id: selectedAccountId } : {}),
    ...(search ? { search } : {}),
    ...(healthFilter !== "all" ? { health: healthFilter } : {}),
    limit: 50,
  });

  const columns: ColumnDef<EC2Instance>[] = [
    {
      key: "name",
      header: "Name",
      cell: (row) => (
        <div>
          <div className="font-medium text-slate-200">{row.name || "Untitled"}</div>
          <div className="text-xs text-slate-500">{row.account_name}</div>
        </div>
      ),
    },
    {
      key: "instance_id",
      header: "Instance ID",
      cell: (row) => <span className="font-mono text-xs text-slate-400">{row.instance_id}</span>,
    },
    {
      key: "state",
      header: "State",
      cell: (row) => (
        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
          row.state === "running" ? "bg-green-500/10 text-green-500" : "bg-slate-500/10 text-slate-400"
        }`}>
          {row.state}
        </span>
      ),
    },
    {
      key: "type",
      header: "Type",
      cell: (row) => <span className="text-sm text-slate-300">{row.instance_type}</span>,
    },
    {
      key: "cpu",
      header: "CPU",
      cell: (row) => row.cpu_percent !== null && row.cpu_percent !== undefined ? (
        <div className="flex items-center gap-2">
          <span className={`text-sm ${row.cpu_percent > 80 ? "text-red-400 font-bold" : "text-slate-300"}`}>
            {row.cpu_percent}%
          </span>
        </div>
      ) : <span className="text-slate-500">-</span>,
    },
    {
      key: "health",
      header: "Health",
      cell: (row) => <HealthBadge status={row.health_status} size="sm" />,
    },
  ];

  const renderExpanded = (row: EC2Instance) => {
    return (
      <div className="p-6 bg-slate-900/50">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-4">
            <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Details</h4>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="text-slate-500">AMI ID</div>
              <div className="text-slate-200 font-mono text-xs">{row.ami_id} ({row.ami_age_days}d old)</div>
              <div className="text-slate-500">Private IP</div>
              <div className="text-slate-200 font-mono text-xs">{row.private_ip || "-"}</div>
              <div className="text-slate-500">Public IP</div>
              <div className="text-slate-200 font-mono text-xs">{row.public_ip || "-"}</div>
              <div className="text-slate-500">IAM Profile</div>
              <div className="text-slate-200 truncate">{row.iam_profile || "-"}</div>
              <div className="text-slate-500">Uptime</div>
              <div className="text-slate-200">{row.uptime_hours} hrs</div>
            </div>
          </div>
          
          <div className="space-y-4">
            <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Storage</h4>
            {row.volumes && row.volumes.length > 0 ? (
              <div className="space-y-2">
                {row.volumes.map(v => (
                  <div key={v.volume_id} className="flex justify-between items-center bg-slate-800/50 p-2 rounded text-sm">
                    <span className="font-mono text-xs text-sky-400">{v.volume_id}</span>
                    <span className="text-slate-300">{v.size_gb} GB ({v.volume_type})</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-sm text-slate-500">No volumes attached</div>
            )}
          </div>

          <div className="space-y-4">
            <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Tags</h4>
            <div className="flex flex-wrap gap-2">
              {Object.entries(row.tags || {}).map(([key, val]) => (
                <span key={key} className="inline-flex items-center px-2 py-1 rounded text-xs bg-slate-800 text-slate-300 border border-slate-700">
                  <span className="text-slate-500 mr-1">{key}:</span>{val}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const getRowClass = (row: EC2Instance) => {
    if (row.health_status === "critical") return "border-l-2 border-l-red-500 bg-red-500/5";
    if (row.health_status === "warning") return "border-l-2 border-l-amber-500 bg-amber-500/5";
    return "";
  };

  return (
    <Layout title="EC2 Instances" accountId={selectedAccountId} onAccountChange={setSelectedAccountId}>
      
      {/* Stats Bar */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4 mb-6">
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 flex flex-col">
          <span className="text-slate-500 text-xs font-semibold uppercase">Total</span>
          <span className="text-2xl font-bold text-slate-100">{data?.stats?.total || 0}</span>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 flex flex-col">
          <span className="text-slate-500 text-xs font-semibold uppercase">Running</span>
          <span className="text-2xl font-bold text-green-500">{data?.stats?.running || 0}</span>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 flex flex-col">
          <span className="text-slate-500 text-xs font-semibold uppercase">Stopped</span>
          <span className="text-2xl font-bold text-slate-400">{data?.stats?.stopped || 0}</span>
        </div>
        <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 flex flex-col">
          <span className="text-red-400/80 text-xs font-semibold uppercase">Critical</span>
          <span className="text-2xl font-bold text-red-500">{data?.stats?.critical || 0}</span>
        </div>
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-4 flex flex-col">
          <span className="text-amber-400/80 text-xs font-semibold uppercase">Warning</span>
          <span className="text-2xl font-bold text-amber-500">{data?.stats?.warning || 0}</span>
        </div>
        <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4 flex flex-col">
          <span className="text-green-400/80 text-xs font-semibold uppercase">Healthy</span>
          <span className="text-2xl font-bold text-green-500">{data?.stats?.healthy || 0}</span>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
          <Input 
            placeholder="Search instance ID, name, or tags..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-slate-900 border-slate-800 text-slate-200"
          />
        </div>
        
        <Select value={healthFilter} onValueChange={setHealthFilter}>
          <SelectTrigger className="w-[180px] bg-slate-900 border-slate-800 text-slate-200">
            <SelectValue placeholder="Health Status" />
          </SelectTrigger>
          <SelectContent className="bg-slate-900 border-slate-800">
            <SelectItem value="all">All Health Status</SelectItem>
            <SelectItem value="healthy">Healthy</SelectItem>
            <SelectItem value="warning">Warning</SelectItem>
            <SelectItem value="critical">Critical</SelectItem>
          </SelectContent>
        </Select>

        <Button variant="outline" className="border-slate-800 bg-slate-900 text-slate-200 hover:bg-slate-800">
          <Download className="h-4 w-4 mr-2" /> Export
        </Button>
      </div>

      {/* Table */}
      <ResourceTable
        columns={columns}
        data={data?.instances || []}
        loading={isLoading}
        emptyMessage="No EC2 instances found matching filters"
        getRowId={(row) => row.instance_id}
        rowClassName={getRowClass}
        expandedRow={renderExpanded}
        expandedRowId={expandedId}
        onRowClick={(row) => setExpandedId(expandedId === row.instance_id ? null : row.instance_id)}
      />

    </Layout>
  );
}
