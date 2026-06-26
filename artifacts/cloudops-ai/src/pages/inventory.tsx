import { useState } from "react";
import { Layout } from "@/components/layout";
import { useGetInventory, useGetInventorySummary, useGetAccounts, useTriggerInventoryRefresh } from "@workspace/api-client-react";
import { ResourceTable, ColumnDef } from "@/components/ui/resource-table";
import { HealthBadge } from "@/components/ui/health-badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Search, Globe, Filter, RefreshCw, AlertTriangle, AlertCircle, CheckCircle2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { ResourceInventory } from "@workspace/api-client-react/src/generated/api.schemas";

export default function Inventory() {
  const [selectedAccountId, setSelectedAccountId] = useState<string>("");
  const [search, setSearch] = useState("");
  const [healthFilter, setHealthFilter] = useState("all");
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [selectedResource, setSelectedResource] = useState<ResourceInventory | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [tagKey, setTagKey] = useState("");
  const [tagValue, setTagValue] = useState("");

  const { data: summary } = useGetInventorySummary();
  const { data: accounts } = useGetAccounts();
  const triggerRefresh = useTriggerInventoryRefresh();

  const { data, isLoading, refetch, isRefetching } = useGetInventory({
    ...(selectedAccountId ? { account_id: selectedAccountId } : {}),
    ...(search ? { search } : {}),
    ...(healthFilter !== "all" ? { health: healthFilter } : {}),
    ...(selectedService ? { service: selectedService } : {}),
    ...(tagKey ? { tag_key: tagKey } : {}),
    ...(tagValue ? { tag_value: tagValue } : {}),
    limit: 50,
  });

  const columns: ColumnDef<ResourceInventory>[] = [
    {
      key: "name",
      header: "Resource Name",
      cell: (row) => (
        <div>
          <div className="font-medium text-slate-200">{row.resource_name || row.resource_id}</div>
          <div className="text-xs text-slate-500 font-mono truncate max-w-[200px]">{row.arn}</div>
        </div>
      ),
    },
    {
      key: "service",
      header: "Service",
      cell: (row) => <span className="text-sm font-medium text-sky-400">{row.service}</span>,
    },
    {
      key: "type",
      header: "Type",
      cell: (row) => <span className="text-sm text-slate-300">{row.resource_type}</span>,
    },
    {
      key: "account",
      header: "Account",
      cell: (row) => <span className="text-sm text-slate-300">{row.account_name}</span>,
    },
    {
      key: "region",
      header: "Region",
      cell: (row) => <span className="text-sm text-slate-400">{row.region}</span>,
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => (
        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
          row.status === "available" || row.status === "running" ? "bg-green-500/10 text-green-500" : "bg-slate-500/10 text-slate-400"
        }`}>
          {row.status}
        </span>
      ),
    },
    {
      key: "health",
      header: "Health",
      cell: (row) => <HealthBadge status={row.health_status} size="sm" />,
    },
    {
      key: "last_seen",
      header: "Last Seen",
      cell: (row) => <span className="text-xs text-slate-500">{formatDistanceToNow(new Date(row.last_crawled_at), { addSuffix: true })}</span>,
    },
  ];

  const handleRowClick = (resource: ResourceInventory) => {
    setSelectedResource(resource);
    setIsDrawerOpen(true);
  };

  const handleRefresh = async () => {
    if (selectedAccountId) {
      await triggerRefresh.mutateAsync({ params: { account_id: selectedAccountId } });
    }
    refetch();
  };

  const staleAccounts = summary?.accounts_last_crawled?.filter(
    (a) => a.last_crawled_at && (new Date().getTime() - new Date(a.last_crawled_at).getTime()) > 30 * 60 * 1000
  ) || [];

  return (
    <Layout title="Global Inventory" accountId={selectedAccountId} onAccountChange={setSelectedAccountId}>
      
      {/* Stale Data Banner */}
      {staleAccounts.length > 0 && (
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-md p-3 flex items-center justify-between mb-4">
          <div className="flex items-center text-amber-500 text-sm">
            <AlertTriangle className="h-4 w-4 mr-2" />
            <span>Data for {staleAccounts.map(a => a.name).join(", ")} may be outdated.</span>
          </div>
          <Button variant="outline" size="sm" className="border-amber-500/20 text-amber-500 hover:bg-amber-500/10" onClick={handleRefresh} disabled={triggerRefresh.isPending}>
            {triggerRefresh.isPending ? <RefreshCw className="h-3 w-3 mr-2 animate-spin" /> : <RefreshCw className="h-3 w-3 mr-2" />}
            Refresh Now
          </Button>
        </div>
      )}

      {/* Summary Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
        <div className="flex items-center gap-6">
          <div className="flex flex-col">
            <span className="text-slate-500 text-xs font-semibold uppercase">Total Resources</span>
            <span className="text-3xl font-bold text-slate-100">{summary?.total_resources || 0}</span>
          </div>
          
          <div className="hidden md:flex gap-2 flex-wrap">
            {Object.entries(summary?.by_service || {}).map(([service, count]) => (
              <button 
                key={service} 
                className={`px-3 py-1 rounded-full text-xs font-medium border ${selectedService === service ? 'bg-sky-500/20 border-sky-500/50 text-sky-400' : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'}`}
                onClick={() => setSelectedService(selectedService === service ? null : service)}
              >
                {service}: {count}
              </button>
            ))}
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="text-xs text-slate-400 text-right">
            Last crawled:<br/>
            <span className="text-slate-200">
              {summary?.accounts_last_crawled?.[0]?.last_crawled_at 
                ? formatDistanceToNow(new Date(summary.accounts_last_crawled[0].last_crawled_at), { addSuffix: true }) 
                : "Unknown"}
            </span>
          </div>
          <Button variant="outline" size="icon" className="h-9 w-9 border-slate-700 bg-slate-800 text-slate-200" onClick={handleRefresh} disabled={isRefetching || triggerRefresh.isPending}>
            <RefreshCw className={`h-4 w-4 ${isRefetching || triggerRefresh.isPending ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Left Filter Panel */}
        <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-lg p-5 space-y-6 sticky top-20">
          <div className="flex items-center font-semibold text-slate-200 border-b border-slate-800 pb-3">
            <Filter className="h-4 w-4 mr-2" /> Filters
          </div>

          <div className="space-y-3">
            <Label className="text-xs text-slate-500 uppercase tracking-wider">Search</Label>
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500" />
              <Input 
                placeholder="Resource ID or Name..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 bg-slate-950 border-slate-800 text-sm h-9"
              />
            </div>
          </div>

          <div className="space-y-3">
            <Label className="text-xs text-slate-500 uppercase tracking-wider">Health Status</Label>
            <RadioGroup value={healthFilter} onValueChange={setHealthFilter} className="space-y-2">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="all" id="health-all" />
                <Label htmlFor="health-all" className="text-sm font-normal text-slate-300">All</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="healthy" id="health-healthy" />
                <Label htmlFor="health-healthy" className="text-sm font-normal text-green-500 flex items-center"><CheckCircle2 className="h-3 w-3 mr-1" /> Healthy</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="warning" id="health-warning" />
                <Label htmlFor="health-warning" className="text-sm font-normal text-amber-500 flex items-center"><AlertTriangle className="h-3 w-3 mr-1" /> Warning</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="critical" id="health-critical" />
                <Label htmlFor="health-critical" className="text-sm font-normal text-red-500 flex items-center"><AlertCircle className="h-3 w-3 mr-1" /> Critical</Label>
              </div>
            </RadioGroup>
          </div>

          <div className="space-y-3">
            <Label className="text-xs text-slate-500 uppercase tracking-wider">Tags</Label>
            <div className="grid grid-cols-2 gap-2">
              <Input placeholder="Key (e.g. env)" value={tagKey} onChange={(e) => setTagKey(e.target.value)} className="bg-slate-950 border-slate-800 text-sm h-9" />
              <Input placeholder="Value (e.g. prod)" value={tagValue} onChange={(e) => setTagValue(e.target.value)} className="bg-slate-950 border-slate-800 text-sm h-9" />
            </div>
          </div>

          <Button variant="secondary" className="w-full text-xs" onClick={() => { setSearch(""); setHealthFilter("all"); setSelectedService(null); setTagKey(""); setTagValue(""); }}>
            Reset Filters
          </Button>
        </div>

        {/* Main Table */}
        <div className="lg:col-span-3">
          <ResourceTable
            columns={columns}
            data={data?.resources || []}
            loading={isLoading}
            emptyMessage="No resources found matching criteria"
            getRowId={(row) => row.id}
            onRowClick={handleRowClick}
            rowClassName={(row) => {
              if (row.health_status === "critical") return "border-l-2 border-l-red-500 bg-red-500/5 hover:bg-red-500/10";
              if (row.health_status === "warning") return "border-l-2 border-l-amber-500 bg-amber-500/5 hover:bg-amber-500/10";
              return "hover:bg-slate-800/50";
            }}
          />
        </div>
      </div>

      <Sheet open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
        <SheetContent className="w-[400px] sm:w-[540px] bg-slate-950 border-l border-slate-800 p-0 overflow-y-auto overflow-x-hidden">
          {selectedResource && (
            <>
              <div className="p-6 border-b border-slate-800 bg-slate-900 sticky top-0 z-10">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-slate-800 rounded-md border border-slate-700">
                      <Globe className="h-5 w-5 text-sky-400" />
                    </div>
                    <div>
                      <SheetTitle className="text-lg text-slate-100">{selectedResource.resource_name || selectedResource.resource_id}</SheetTitle>
                      <SheetDescription className="text-sm text-slate-400 font-mono mt-1">{selectedResource.service} • {selectedResource.resource_type}</SheetDescription>
                    </div>
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-3">
                  <HealthBadge status={selectedResource.health_status} />
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${selectedResource.status === "available" || selectedResource.status === "running" ? "bg-green-500/10 text-green-500 border-green-500/20" : "bg-slate-800 text-slate-300 border-slate-700"}`}>
                    {selectedResource.status}
                  </span>
                </div>
              </div>

              <div className="p-6 space-y-8">
                <div className="space-y-3">
                  <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-800 pb-2">Properties</h4>
                  <div className="grid grid-cols-3 gap-y-3 gap-x-4 text-sm">
                    <div className="text-slate-500">Account</div>
                    <div className="col-span-2 text-slate-200">{selectedResource.account_name}</div>
                    
                    <div className="text-slate-500">Region</div>
                    <div className="col-span-2 text-slate-200">{selectedResource.region}</div>
                    
                    <div className="text-slate-500">Resource ID</div>
                    <div className="col-span-2 text-slate-200 font-mono text-xs">{selectedResource.resource_id}</div>
                    
                    <div className="text-slate-500">ARN</div>
                    <div className="col-span-2 text-slate-200 font-mono text-xs break-all">{selectedResource.arn}</div>
                    
                    <div className="text-slate-500">Last Seen</div>
                    <div className="col-span-2 text-slate-200">{new Date(selectedResource.last_crawled_at).toLocaleString()}</div>
                  </div>
                </div>

                {selectedResource.tags && Object.keys(selectedResource.tags).length > 0 && (
                  <div className="space-y-3">
                    <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-800 pb-2">Tags</h4>
                    <div className="bg-slate-900 border border-slate-800 rounded-md overflow-hidden">
                      {Object.entries(selectedResource.tags).map(([k, v], i) => (
                        <div key={k} className={`flex text-sm ${i !== 0 ? 'border-t border-slate-800/50' : ''}`}>
                          <div className="w-1/3 bg-slate-900/50 p-2 text-slate-400 border-r border-slate-800/50 font-medium">{k}</div>
                          <div className="w-2/3 p-2 text-slate-200 break-all">{v}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-3">
                  <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-800 pb-2">Raw JSON</h4>
                  <div className="bg-[#0d1117] border border-slate-800 rounded-md p-4 overflow-x-auto">
                    <pre className="text-xs text-sky-300 font-mono">
                      {JSON.stringify(selectedResource, null, 2)}
                    </pre>
                  </div>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

    </Layout>
  );
}
