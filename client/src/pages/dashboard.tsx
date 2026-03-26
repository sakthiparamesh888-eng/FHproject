import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Briefcase, Clock, CheckCircle2, XCircle, TrendingUp, 
  Ship, Plane, Package, Activity, ArrowRight, BarChart3 
} from "lucide-react";
import { getAuthUser, getSelectedBranch, getSelectedFY } from "@/lib/auth";
import { useEffect } from "react";
import { isAuthenticated } from "@/lib/auth";

interface JobStats {
  total: number;
  pending: number;
  billed: number;
  cancelled: number;
}

interface StatCardProps {
  title: string;
  value: number;
  icon: React.ComponentType<any>;
  color: string;
  bgColor: string;
  borderColor: string;
  trend?: string;
  onClick?: () => void;
  isLoading?: boolean;
  testId: string;
}

function StatCard({ title, value, icon: Icon, color, bgColor, borderColor, trend, onClick, isLoading, testId }: StatCardProps) {
  return (
    <Card
      className={`cursor-pointer hover-elevate transition-all duration-200 border ${borderColor}`}
      onClick={onClick}
      data-testid={testId}
    >
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-muted-foreground mb-1">{title}</p>
            {isLoading ? (
              <Skeleton className="h-9 w-20 mt-1" />
            ) : (
              <p className={`text-3xl font-bold ${color}`}>{value.toLocaleString()}</p>
            )}
            {trend && (
              <div className="flex items-center gap-1 mt-2">
                <TrendingUp className="w-3 h-3 text-green-500" />
                <span className="text-xs text-muted-foreground">{trend}</span>
              </div>
            )}
          </div>
          <div className={`flex items-center justify-center w-11 h-11 rounded-lg ${bgColor}`}>
            <Icon className={`w-5 h-5 ${color}`} />
          </div>
        </div>
        <div className="flex items-center gap-1 mt-3 text-xs text-muted-foreground">
          <ArrowRight className="w-3 h-3" />
          <span>Click to view all</span>
        </div>
      </CardContent>
    </Card>
  );
}

const recentActivity = [
  { type: "Sea Export", job: "EXP-SEA-2025-001", client: "Tata Steel Ltd", status: "Pending", date: "2025-03-25" },
  { type: "Air Export", job: "EXP-AIR-2025-005", client: "Infosys Limited", status: "Billed", date: "2025-03-24" },
  { type: "Sea Export", job: "EXP-SEA-2025-002", client: "Reliance Industries", status: "Billed", date: "2025-03-24" },
  { type: "Sea Import", job: "IMP-SEA-2025-003", client: "Mahindra & Mahindra", status: "Pending", date: "2025-03-23" },
  { type: "Air Import", job: "IMP-AIR-2025-001", client: "HDFC Bank", status: "Cancelled", date: "2025-03-22" },
];

const statusColors: Record<string, string> = {
  Pending: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  Billed: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  Cancelled: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
};

export default function DashboardPage() {
  const [, navigate] = useLocation();
  const user = getAuthUser();
  const branch = getSelectedBranch();
  const fy = getSelectedFY();

  useEffect(() => {
    if (!isAuthenticated()) navigate("/login");
  }, [navigate]);

  const { data: stats, isLoading } = useQuery<JobStats>({
    queryKey: ["/api/jobs/stats"],
  });

  const statCards = [
    {
      title: "Total Jobs",
      value: stats?.total ?? 0,
      icon: Briefcase,
      color: "text-blue-600 dark:text-blue-400",
      bgColor: "bg-blue-100 dark:bg-blue-900/30",
      borderColor: "border-blue-200 dark:border-blue-800",
      trend: "All time",
      onClick: () => navigate("/export/sea-job-booking"),
      testId: "card-total-jobs",
    },
    {
      title: "Pending Jobs",
      value: stats?.pending ?? 0,
      icon: Clock,
      color: "text-amber-600 dark:text-amber-400",
      bgColor: "bg-amber-100 dark:bg-amber-900/30",
      borderColor: "border-amber-200 dark:border-amber-800",
      trend: "Awaiting action",
      onClick: () => navigate("/export/sea-job-booking"),
      testId: "card-pending-jobs",
    },
    {
      title: "Billed Jobs",
      value: stats?.billed ?? 0,
      icon: CheckCircle2,
      color: "text-green-600 dark:text-green-400",
      bgColor: "bg-green-100 dark:bg-green-900/30",
      borderColor: "border-green-200 dark:border-green-800",
      trend: "Completed",
      onClick: () => navigate("/billing/invoice"),
      testId: "card-billed-jobs",
    },
    {
      title: "Cancelled Jobs",
      value: stats?.cancelled ?? 0,
      icon: XCircle,
      color: "text-red-600 dark:text-red-400",
      bgColor: "bg-red-100 dark:bg-red-900/30",
      borderColor: "border-red-200 dark:border-red-800",
      trend: "Not proceeded",
      onClick: () => navigate("/export/sea-job-booking"),
      testId: "card-cancelled-jobs",
    },
  ];

  return (
    <div className="flex flex-col h-full overflow-auto">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-border bg-card">
        <div>
          <h1 className="text-xl font-bold text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Welcome back, <span className="font-medium text-foreground">{user?.fullName || "User"}</span>
            {branch && <span> — {branch.name}</span>}
            {fy && <span className="text-muted-foreground/60"> | FY {fy.year}</span>}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs gap-1">
            <Activity className="w-3 h-3" />
            Live
          </Badge>
        </div>
      </div>

      <div className="flex-1 p-6 space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((card) => (
            <StatCard key={card.title} {...card} isLoading={isLoading} />
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Activity */}
          <Card className="lg:col-span-2">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Recent Job Activity</CardTitle>
                <Badge variant="secondary" className="text-xs">{recentActivity.length} records</Badge>
              </div>
              <CardDescription>Latest job bookings across all modules</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-border">
                {recentActivity.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between px-6 py-3 hover:bg-muted/30 transition-colors" data-testid={`row-activity-${idx}`}>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-md bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center shrink-0">
                        {item.type.includes("Sea") ? (
                          <Ship className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                        ) : (
                          <Plane className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">{item.job}</p>
                        <p className="text-xs text-muted-foreground">{item.client}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium ${statusColors[item.status]}`}>
                        {item.status}
                      </span>
                      <span className="text-xs text-muted-foreground hidden sm:block">{item.date}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Quick Actions</CardTitle>
              <CardDescription>Frequently used operations</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {[
                { label: "New Sea Export Job", icon: Ship, url: "/export/sea-job-booking", color: "text-blue-600 bg-blue-50 dark:bg-blue-900/20" },
                { label: "New Air Export Job", icon: Plane, url: "/export/air-job-booking", color: "text-indigo-600 bg-indigo-50 dark:bg-indigo-900/20" },
                { label: "Customer Master", icon: Package, url: "/masters/customers", color: "text-green-600 bg-green-50 dark:bg-green-900/20" },
                { label: "MIS Reports", icon: BarChart3, url: "/export/mis-reports", color: "text-purple-600 bg-purple-50 dark:bg-purple-900/20" },
                { label: "Billing & Invoice", icon: CheckCircle2, url: "/billing/invoice", color: "text-amber-600 bg-amber-50 dark:bg-amber-900/20" },
              ].map((action) => (
                <button
                  key={action.label}
                  onClick={() => navigate(action.url)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md hover:bg-muted/60 transition-colors text-left group"
                  data-testid={`button-quick-${action.label.toLowerCase().replace(/\s+/g, "-")}`}
                >
                  <div className={`w-8 h-8 rounded-md ${action.color} flex items-center justify-center shrink-0`}>
                    <action.icon className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-medium text-foreground">{action.label}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-muted-foreground ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Module Summary */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-base">Module Summary</CardTitle>
            <CardDescription>Overview by logistics category</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: "Sea Export", icon: Ship, jobs: Math.floor((stats?.total || 0) * 0.45), color: "text-blue-600" },
                { label: "Air Export", icon: Plane, jobs: Math.floor((stats?.total || 0) * 0.25), color: "text-indigo-600" },
                { label: "Sea Import", icon: Ship, jobs: Math.floor((stats?.total || 0) * 0.20), color: "text-teal-600" },
                { label: "Air Import", icon: Plane, jobs: Math.floor((stats?.total || 0) * 0.10), color: "text-purple-600" },
              ].map((mod) => (
                <div key={mod.label} className="flex flex-col items-center p-4 rounded-lg bg-muted/40 gap-2" data-testid={`summary-${mod.label.toLowerCase().replace(/\s+/g, "-")}`}>
                  <mod.icon className={`w-6 h-6 ${mod.color}`} />
                  <div className="text-center">
                    <p className="text-xl font-bold text-foreground">{mod.jobs}</p>
                    <p className="text-xs text-muted-foreground">{mod.label}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
