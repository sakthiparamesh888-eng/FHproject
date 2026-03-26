import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { SidebarProvider, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import LoginPage from "@/pages/login";
import RegisterPage from "@/pages/register";
import DashboardPage from "@/pages/dashboard";
import SeaJobBookingPage from "@/pages/export/sea-job-booking";
import CustomersPage from "@/pages/masters/customers";
import {
  AirJobBookingPage, DraftPage, LREntryPage, MISReportsPage, ExpensesPage,
  MailTransactionPage, ImportSeaPage, ImportAirPage, ImportMISPage,
  CourierPage, TransportPage, InvoicePage, CreditNotePage, DebitNotePage,
  JournalPage, LedgerPage, TrialBalancePage, BackupPage, EmailConfigPage,
  AdminUsersPage, AdminBranchesPage, AdminFYPage,
  PortsPage, CarriersPage, ContainerTypesPage, CurrenciesPage,
  CRMLeadsPage, CRMContactsPage, CRMFollowupPage,
} from "@/pages/generic-module";
import { isAuthenticated } from "@/lib/auth";

const style = {
  "--sidebar-width": "14rem",
  "--sidebar-width-icon": "3.5rem",
};

function ProtectedLayout({ children }: { children: React.ReactNode }) {
  if (!isAuthenticated()) return <Redirect to="/login" />;
  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full overflow-hidden">
        <AppSidebar />
        <SidebarInset className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <header className="flex items-center h-10 px-3 border-b border-border bg-card shrink-0">
            <SidebarTrigger className="w-7 h-7" data-testid="button-sidebar-toggle" />
          </header>
          <main className="flex-1 overflow-hidden">
            {children}
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}

function Router() {
  return (
    <Switch>
      {/* Public */}
      <Route path="/login" component={LoginPage} />
      <Route path="/register" component={RegisterPage} />

      {/* Protected */}
      <Route path="/dashboard">
        <ProtectedLayout><DashboardPage /></ProtectedLayout>
      </Route>

      {/* Admin */}
      <Route path="/admin/users">
        <ProtectedLayout><AdminUsersPage /></ProtectedLayout>
      </Route>
      <Route path="/admin/branches">
        <ProtectedLayout><AdminBranchesPage /></ProtectedLayout>
      </Route>
      <Route path="/admin/financial-years">
        <ProtectedLayout><AdminFYPage /></ProtectedLayout>
      </Route>

      {/* Masters */}
      <Route path="/masters/customers">
        <ProtectedLayout><CustomersPage /></ProtectedLayout>
      </Route>
      <Route path="/masters/vendors">
        <ProtectedLayout><CustomersPage /></ProtectedLayout>
      </Route>
      <Route path="/masters/ports">
        <ProtectedLayout><PortsPage /></ProtectedLayout>
      </Route>
      <Route path="/masters/carriers">
        <ProtectedLayout><CarriersPage /></ProtectedLayout>
      </Route>
      <Route path="/masters/container-types">
        <ProtectedLayout><ContainerTypesPage /></ProtectedLayout>
      </Route>
      <Route path="/masters/currencies">
        <ProtectedLayout><CurrenciesPage /></ProtectedLayout>
      </Route>

      {/* CRM */}
      <Route path="/crm/leads">
        <ProtectedLayout><CRMLeadsPage /></ProtectedLayout>
      </Route>
      <Route path="/crm/contacts">
        <ProtectedLayout><CRMContactsPage /></ProtectedLayout>
      </Route>
      <Route path="/crm/followup">
        <ProtectedLayout><CRMFollowupPage /></ProtectedLayout>
      </Route>

      {/* Export */}
      <Route path="/export/sea-job-booking">
        <ProtectedLayout><SeaJobBookingPage /></ProtectedLayout>
      </Route>
      <Route path="/export/air-job-booking">
        <ProtectedLayout><AirJobBookingPage /></ProtectedLayout>
      </Route>
      <Route path="/export/draft">
        <ProtectedLayout><DraftPage /></ProtectedLayout>
      </Route>
      <Route path="/export/lr-entry">
        <ProtectedLayout><LREntryPage /></ProtectedLayout>
      </Route>
      <Route path="/export/mis-reports">
        <ProtectedLayout><MISReportsPage /></ProtectedLayout>
      </Route>
      <Route path="/export/expenses">
        <ProtectedLayout><ExpensesPage /></ProtectedLayout>
      </Route>
      <Route path="/export/mail">
        <ProtectedLayout><MailTransactionPage /></ProtectedLayout>
      </Route>

      {/* Import */}
      <Route path="/import/sea-job-booking">
        <ProtectedLayout><ImportSeaPage /></ProtectedLayout>
      </Route>
      <Route path="/import/air-job-booking">
        <ProtectedLayout><ImportAirPage /></ProtectedLayout>
      </Route>
      <Route path="/import/mis-reports">
        <ProtectedLayout><ImportMISPage /></ProtectedLayout>
      </Route>

      {/* Other Services */}
      <Route path="/other-services/courier">
        <ProtectedLayout><CourierPage /></ProtectedLayout>
      </Route>
      <Route path="/other-services/transport">
        <ProtectedLayout><TransportPage /></ProtectedLayout>
      </Route>

      {/* Billing */}
      <Route path="/billing/invoice">
        <ProtectedLayout><InvoicePage /></ProtectedLayout>
      </Route>
      <Route path="/billing/credit-note">
        <ProtectedLayout><CreditNotePage /></ProtectedLayout>
      </Route>
      <Route path="/billing/debit-note">
        <ProtectedLayout><DebitNotePage /></ProtectedLayout>
      </Route>

      {/* Accounts */}
      <Route path="/accounts/journal">
        <ProtectedLayout><JournalPage /></ProtectedLayout>
      </Route>
      <Route path="/accounts/ledger">
        <ProtectedLayout><LedgerPage /></ProtectedLayout>
      </Route>
      <Route path="/accounts/trial-balance">
        <ProtectedLayout><TrialBalancePage /></ProtectedLayout>
      </Route>

      {/* Utility */}
      <Route path="/utility/backup">
        <ProtectedLayout><BackupPage /></ProtectedLayout>
      </Route>
      <Route path="/utility/email-config">
        <ProtectedLayout><EmailConfigPage /></ProtectedLayout>
      </Route>

      {/* Root redirect */}
      <Route path="/">
        {isAuthenticated() ? <Redirect to="/dashboard" /> : <Redirect to="/login" />}
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
