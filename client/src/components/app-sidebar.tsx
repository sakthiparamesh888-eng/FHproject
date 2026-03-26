import { useLocation, Link } from "wouter";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent,
  SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem,
  SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem, SidebarHeader,
  SidebarFooter, SidebarSeparator,
} from "@/components/ui/sidebar";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  LayoutDashboard, Settings, Users, Package, Ship, Plane, FileText, Truck,
  DollarSign, Calculator, Wrench, ChevronDown, Building2, LogOut,
  Anchor, BookOpen, FileEdit, TrendingUp, Mail, CreditCard, BarChart3,
  Database, Globe
} from "lucide-react";
import { getAuthUser, clearAuthUser, getSelectedBranch, getSelectedFY } from "@/lib/auth";
import { Button } from "@/components/ui/button";

interface NavItem {
  title: string;
  url: string;
  icon: React.ComponentType<any>;
  children?: { title: string; url: string; icon: React.ComponentType<any> }[];
}

const navItems: NavItem[] = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Administrator",
    url: "/admin",
    icon: Settings,
    children: [
      { title: "User Management", url: "/admin/users", icon: Users },
      { title: "Branch Setup", url: "/admin/branches", icon: Building2 },
      { title: "Financial Year", url: "/admin/financial-years", icon: Calculator },
    ],
  },
  {
    title: "Masters",
    url: "/masters",
    icon: Database,
    children: [
      { title: "Customers", url: "/masters/customers", icon: Users },
      { title: "Vendors", url: "/masters/vendors", icon: Truck },
      { title: "Ports", url: "/masters/ports", icon: Anchor },
      { title: "Carriers", url: "/masters/carriers", icon: Ship },
      { title: "Container Types", url: "/masters/container-types", icon: Package },
      { title: "Currencies", url: "/masters/currencies", icon: DollarSign },
    ],
  },
  {
    title: "CRM",
    url: "/crm",
    icon: Users,
    children: [
      { title: "Leads", url: "/crm/leads", icon: TrendingUp },
      { title: "Contacts", url: "/crm/contacts", icon: Users },
      { title: "Follow Up", url: "/crm/followup", icon: Mail },
    ],
  },
  {
    title: "Export",
    url: "/export",
    icon: Globe,
    children: [
      { title: "EXP SEA JOB BOOKING", url: "/export/sea-job-booking", icon: Ship },
      { title: "EXP AIR JOB BOOKING", url: "/export/air-job-booking", icon: Plane },
      { title: "DRAFT", url: "/export/draft", icon: FileEdit },
      { title: "EXP LR ENTRY", url: "/export/lr-entry", icon: BookOpen },
      { title: "EXP MIS REPORTS", url: "/export/mis-reports", icon: BarChart3 },
      { title: "EXPENSES REQUEST", url: "/export/expenses", icon: DollarSign },
      { title: "MAIL TRANSACTION", url: "/export/mail", icon: Mail },
    ],
  },
  {
    title: "Import",
    url: "/import",
    icon: Anchor,
    children: [
      { title: "IMP SEA JOB BOOKING", url: "/import/sea-job-booking", icon: Ship },
      { title: "IMP AIR JOB BOOKING", url: "/import/air-job-booking", icon: Plane },
      { title: "IMP MIS REPORTS", url: "/import/mis-reports", icon: BarChart3 },
    ],
  },
  {
    title: "Other Services",
    url: "/other-services",
    icon: Wrench,
    children: [
      { title: "Courier", url: "/other-services/courier", icon: Package },
      { title: "Transport", url: "/other-services/transport", icon: Truck },
    ],
  },
  {
    title: "Billing",
    url: "/billing",
    icon: CreditCard,
    children: [
      { title: "Invoice Generation", url: "/billing/invoice", icon: FileText },
      { title: "Credit Note", url: "/billing/credit-note", icon: FileText },
      { title: "Debit Note", url: "/billing/debit-note", icon: FileText },
    ],
  },
  {
    title: "Accounts",
    url: "/accounts",
    icon: Calculator,
    children: [
      { title: "Journal Entry", url: "/accounts/journal", icon: BookOpen },
      { title: "Ledger", url: "/accounts/ledger", icon: FileText },
      { title: "Trial Balance", url: "/accounts/trial-balance", icon: BarChart3 },
    ],
  },
  {
    title: "Utility",
    url: "/utility",
    icon: Settings,
    children: [
      { title: "Backup", url: "/utility/backup", icon: Database },
      { title: "Email Config", url: "/utility/email-config", icon: Mail },
    ],
  },
];

export function AppSidebar() {
  const [location, navigate] = useLocation();
  const user = getAuthUser();
  const branch = getSelectedBranch();
  const fy = getSelectedFY();

  const handleLogout = () => {
    clearAuthUser();
    navigate("/login");
  };

  const isActive = (url: string) => location === url || location.startsWith(url + "/");

  return (
    <Sidebar>
      <SidebarHeader className="p-0">
        <div className="flex items-center gap-3 px-4 py-4 border-b border-sidebar-border">
          <div className="flex items-center justify-center w-9 h-9 rounded-md bg-sidebar-primary">
            <Ship className="w-5 h-5 text-sidebar-primary-foreground" />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-sm text-sidebar-foreground leading-tight">LogiERP</span>
            <span className="text-xs text-sidebar-foreground/60 leading-tight">Logistics Management</span>
          </div>
        </div>
        {(branch || fy) && (
          <div className="px-4 py-2 bg-sidebar-accent/50 border-b border-sidebar-border">
            {branch && (
              <div className="flex items-center gap-1.5 text-xs text-sidebar-foreground/70">
                <Building2 className="w-3 h-3" />
                <span>{branch.name}</span>
              </div>
            )}
            {fy && (
              <div className="flex items-center gap-1.5 text-xs text-sidebar-foreground/70 mt-0.5">
                <Calculator className="w-3 h-3" />
                <span>FY: {fy.year}</span>
              </div>
            )}
          </div>
        )}
      </SidebarHeader>

      <SidebarContent className="py-2">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                if (!item.children) {
                  return (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton asChild isActive={isActive(item.url)}>
                        <Link href={item.url} data-testid={`nav-${item.title.toLowerCase().replace(/\s+/g, "-")}`}>
                          <item.icon className="w-4 h-4" />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                }

                return (
                  <Collapsible key={item.title} defaultOpen={isActive(item.url)} className="group/collapsible">
                    <SidebarMenuItem>
                      <CollapsibleTrigger asChild>
                        <SidebarMenuButton isActive={isActive(item.url)} data-testid={`nav-${item.title.toLowerCase().replace(/\s+/g, "-")}`}>
                          <item.icon className="w-4 h-4" />
                          <span>{item.title}</span>
                          <ChevronDown className="ml-auto w-3.5 h-3.5 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-180" />
                        </SidebarMenuButton>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <SidebarMenuSub>
                          {item.children.map((child) => (
                            <SidebarMenuSubItem key={child.title}>
                              <SidebarMenuSubButton asChild isActive={location === child.url}>
                                <Link href={child.url} data-testid={`nav-${child.title.toLowerCase().replace(/[\s/]+/g, "-")}`}>
                                  <child.icon className="w-3.5 h-3.5" />
                                  <span className="text-xs">{child.title}</span>
                                </Link>
                              </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                          ))}
                        </SidebarMenuSub>
                      </CollapsibleContent>
                    </SidebarMenuItem>
                  </Collapsible>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex items-center justify-center w-7 h-7 rounded-full bg-sidebar-primary/20 text-sidebar-primary shrink-0">
              <span className="text-xs font-semibold">
                {user?.fullName?.charAt(0)?.toUpperCase() || "U"}
              </span>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-medium text-sidebar-foreground truncate">{user?.fullName || "User"}</span>
              <span className="text-xs text-sidebar-foreground/50 truncate">{user?.role || "user"}</span>
            </div>
          </div>
          <Button
            size="icon"
            variant="ghost"
            onClick={handleLogout}
            className="w-7 h-7 text-sidebar-foreground/60 shrink-0"
            data-testid="button-logout"
          >
            <LogOut className="w-3.5 h-3.5" />
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
