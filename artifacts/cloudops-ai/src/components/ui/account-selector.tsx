import { useGetAccounts, useGetAccountHealth } from "@workspace/api-client-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { ChevronDown, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface AccountSelectorProps {
  selectedAccountId?: string;
  onSelect: (accountId: string) => void;
}

export function AccountSelector({ selectedAccountId, onSelect }: AccountSelectorProps) {
  const { data: accounts, isLoading } = useGetAccounts();

  const selectedAccount = accounts?.find((a) => a.id === selectedAccountId);

  if (isLoading) {
    return (
      <Button variant="outline" className="w-[280px] justify-between border-slate-700 bg-slate-800/50" disabled>
        <Loader2 className="h-4 w-4 animate-spin mr-2" />
        Loading accounts...
      </Button>
    );
  }

  const groupedAccounts = accounts?.reduce((acc, account) => {
    const env = account.environment;
    if (!acc[env]) acc[env] = [];
    acc[env].push(account);
    return acc;
  }, {} as Record<string, typeof accounts>);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="w-[280px] justify-between border-slate-700 bg-slate-800/50 text-slate-200">
          <div className="flex items-center truncate">
            {selectedAccount ? (
              <>
                {selectedAccount.environment === "production" && (
                  <span className="h-2 w-2 rounded-full bg-red-500 mr-2 shrink-0 animate-pulse" />
                )}
                <span className="truncate">{selectedAccount.name}</span>
                {selectedAccount.health_score !== undefined && selectedAccount.health_score !== null && (
                  <span className={cn(
                    "ml-2 text-xs px-1.5 py-0.5 rounded",
                    selectedAccount.health_score >= 80 ? "bg-green-500/20 text-green-400" :
                    selectedAccount.health_score >= 50 ? "bg-amber-500/20 text-amber-400" :
                    "bg-red-500/20 text-red-400"
                  )}>
                    {selectedAccount.health_score}
                  </span>
                )}
              </>
            ) : (
              <span className="text-slate-400">All Accounts</span>
            )}
          </div>
          <ChevronDown className="h-4 w-4 ml-2 opacity-50 shrink-0" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-[280px] bg-slate-900 border-slate-800">
        <DropdownMenuItem onClick={() => onSelect("")} className={cn(!selectedAccountId && "bg-slate-800 text-sky-400")}>
          All Accounts
        </DropdownMenuItem>
        
        {["production", "staging", "development", "sandbox"].map((env) => {
          if (!groupedAccounts?.[env]?.length) return null;
          
          return (
            <div key={env}>
              <DropdownMenuSeparator className="bg-slate-800" />
              <DropdownMenuLabel className="text-xs uppercase text-slate-500">
                {env}
              </DropdownMenuLabel>
              {groupedAccounts[env].map((account) => (
                <DropdownMenuItem
                  key={account.id}
                  onClick={() => onSelect(account.id)}
                  className={cn(
                    "flex justify-between items-center",
                    selectedAccountId === account.id && "bg-slate-800 text-sky-400"
                  )}
                >
                  <div className="flex items-center truncate">
                    {env === "production" && <span className="h-1.5 w-1.5 rounded-full bg-red-500 mr-2 shrink-0" />}
                    <span className="truncate">{account.name}</span>
                  </div>
                  {account.health_score !== undefined && account.health_score !== null && (
                    <span className={cn(
                      "text-xs px-1.5 py-0.5 rounded ml-2",
                      account.health_score >= 80 ? "text-green-400" :
                      account.health_score >= 50 ? "text-amber-400" :
                      "text-red-400"
                    )}>
                      {account.health_score}
                    </span>
                  )}
                </DropdownMenuItem>
              ))}
            </div>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
