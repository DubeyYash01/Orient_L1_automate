import { useState } from "react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Globe,
  Server,
  Database,
  Bell,
  HardDrive,
  Shield,
  ShieldAlert,
  DollarSign,
  Archive,
  Cpu,
  Bot,
  FileText,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Lock,
} from "lucide-react";

interface SideNavProps {
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
}

const mainNavItems = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Global Inventory", href: "/inventory", icon: Globe },
  { name: "EC2 Instances", href: "/ec2", icon: Server },
  { name: "RDS Databases", href: "/rds", icon: Database },
  { name: "CloudWatch Alarms", href: "/alarms", icon: Bell },
];

const upcomingItems = [
  { name: "S3 Buckets", icon: HardDrive },
  { name: "IAM Security", icon: Shield },
  { name: "Security Hub", icon: ShieldAlert },
  { name: "Cost Explorer", icon: DollarSign },
  { name: "Backup Status", icon: Archive },
  { name: "SSM Manager", icon: Cpu },
  { name: "AI Assistant", icon: Bot },
  { name: "Reports", icon: FileText },
];

export function SideNav({ collapsed, setCollapsed }: SideNavProps) {
  const [location] = useLocation();

  return (
    <aside
      className={cn(
        "flex flex-col bg-slate-900 border-r border-slate-800 transition-all duration-300 relative",
        collapsed ? "w-16" : "w-64"
      )}
    >
      <div className="h-14 flex items-center justify-center border-b border-slate-800">
        <Link href="/" className="flex items-center gap-2 overflow-hidden px-4 w-full">
          <Cloud className="h-6 w-6 text-sky-500 shrink-0" />
          {!collapsed && (
            <span className="font-bold text-lg text-slate-100 whitespace-nowrap">
              CloudOps AI
            </span>
          )}
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto py-4 flex flex-col gap-6">
        <div className="px-3 flex flex-col gap-1">
          {mainNavItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-md transition-colors",
                  isActive
                    ? "bg-sky-500/10 text-sky-500"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                )}
                title={collapsed ? item.name : undefined}
              >
                <item.icon className="h-5 w-5 shrink-0" />
                {!collapsed && <span className="font-medium whitespace-nowrap">{item.name}</span>}
              </Link>
            );
          })}
        </div>

        <div className="px-3 flex flex-col gap-1">
          {!collapsed && (
            <div className="px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1">
              <Lock className="h-3 w-3" /> Coming Soon
            </div>
          )}
          {upcomingItems.map((item) => (
            <div
              key={item.name}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-md transition-colors text-slate-600 opacity-60 cursor-not-allowed"
              )}
              title={collapsed ? `${item.name} (Coming Soon)` : undefined}
            >
              <item.icon className="h-5 w-5 shrink-0" />
              {!collapsed && <span className="font-medium whitespace-nowrap">{item.name}</span>}
            </div>
          ))}
        </div>
      </div>

      <div className="p-4 border-t border-slate-800">
        {!collapsed && (
          <div className="mb-4">
            <div className="text-xs text-slate-500">Powered by</div>
            <div className="text-sm font-semibold text-slate-300">Orient Technologies</div>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center justify-center w-full p-2 rounded-md text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 transition-colors"
        >
          {collapsed ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
        </button>
      </div>
    </aside>
  );
}
