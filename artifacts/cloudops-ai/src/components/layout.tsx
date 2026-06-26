import { useState } from "react";
import { SideNav } from "@/components/ui/side-nav";
import { AccountSelector } from "@/components/ui/account-selector";
import { Bell, Search, UserCircle, RefreshCw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface LayoutProps {
  children: React.ReactNode;
  title: string;
  accountId?: string;
  onAccountChange?: (id: string) => void;
}

export function Layout({ children, title, accountId = "", onAccountChange }: LayoutProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="min-h-screen flex bg-slate-950 text-slate-200">
      <SideNav collapsed={collapsed} setCollapsed={setCollapsed} />
      
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="h-14 border-b border-slate-800 bg-slate-900/80 backdrop-blur-sm px-4 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-4">
            <h1 className="text-lg font-semibold text-slate-100">{title}</h1>
          </div>
          
          <div className="flex items-center gap-4">
            <AccountSelector 
              selectedAccountId={accountId} 
              onSelect={onAccountChange || (() => {})} 
            />
            
            <div className="flex items-center gap-2 border-l border-slate-800 pl-4 ml-2">
              <span className="text-xs px-2 py-1 rounded bg-slate-800 text-slate-400 border border-slate-700">
                Global
              </span>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-slate-100">
                <RefreshCw className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-slate-100 relative">
                <Bell className="h-4 w-4" />
                <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-red-500"></span>
              </Button>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-slate-100">
                <UserCircle className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-6 overflow-y-auto">
          <div className="max-w-7xl mx-auto space-y-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
