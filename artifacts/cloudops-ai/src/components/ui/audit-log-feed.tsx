import { useGetAuditLog } from "@workspace/api-client-react";
import { formatDistanceToNow } from "date-fns";
import { Shield, Settings, User, AlertCircle, Database, Server, RefreshCw } from "lucide-react";
import { Skeleton } from "./skeleton";

export function AuditLogFeed() {
  const { data, isLoading } = useGetAuditLog({ limit: 10 });

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-start gap-3">
            <Skeleton className="h-8 w-8 rounded-full bg-slate-800" />
            <div className="space-y-2 flex-1">
              <Skeleton className="h-4 w-3/4 bg-slate-800" />
              <Skeleton className="h-3 w-1/4 bg-slate-800" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  const entries = data?.entries || [];

  if (entries.length === 0) {
    return <div className="text-sm text-slate-500 py-4 text-center">No recent activity</div>;
  }

  const getIcon = (action: string) => {
    const actionLower = action.toLowerCase();
    if (actionLower.includes("security") || actionLower.includes("iam")) return <Shield className="h-4 w-4 text-purple-400" />;
    if (actionLower.includes("db") || actionLower.includes("rds")) return <Database className="h-4 w-4 text-blue-400" />;
    if (actionLower.includes("instance") || actionLower.includes("ec2")) return <Server className="h-4 w-4 text-amber-400" />;
    if (actionLower.includes("alarm") || actionLower.includes("alert")) return <AlertCircle className="h-4 w-4 text-red-400" />;
    if (actionLower.includes("user") || actionLower.includes("login")) return <User className="h-4 w-4 text-green-400" />;
    return <Settings className="h-4 w-4 text-slate-400" />;
  };

  return (
    <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
      {entries.map((entry) => (
        <div key={entry.id} className="flex items-start gap-3 text-sm">
          <div className="mt-0.5 p-1.5 bg-slate-800 rounded-md border border-slate-700">
            {getIcon(entry.action)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-slate-200">
              <span className="font-medium">{entry.action}</span>
            </p>
            <div className="flex items-center gap-2 mt-1 text-xs text-slate-500">
              <span className="truncate max-w-[150px]">{entry.account_name}</span>
              <span>•</span>
              <span>{formatDistanceToNow(new Date(entry.timestamp), { addSuffix: true })}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
