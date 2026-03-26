import { ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, FileText, BarChart3, Ship, Plane, Package, DollarSign, Mail, Anchor, BookOpen, Calculator, Truck, Settings, Database } from "lucide-react";

interface Column {
  key: string;
  label: string;
}

interface Row {
  [key: string]: string | number | ReactNode;
}

interface GenericModulePageProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  columns: Column[];
  rows: Row[];
  actions?: { label: string; onClick: () => void; variant?: "default" | "outline" | "secondary" }[];
  badge?: string;
  emptyMessage?: string;
}

export function GenericModulePage({
  title, description, icon, columns, rows, actions = [], badge, emptyMessage = "No records found."
}: GenericModulePageProps) {
  return (
    <div className="flex flex-col h-full overflow-auto">
      <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-card">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
            {icon}
          </div>
          <div>
            <h1 className="text-lg font-bold">{title}</h1>
            {description && <p className="text-xs text-muted-foreground">{description}</p>}
          </div>
        </div>
        <div className="flex gap-2 flex-wrap">
          {badge && <Badge variant="outline">{badge}</Badge>}
          {actions.map((action, i) => (
            <Button key={i} size="sm" variant={action.variant || "default"} className="gap-1.5" onClick={action.onClick} data-testid={`button-${action.label.toLowerCase().replace(/\s+/g, "-")}`}>
              <Plus className="w-3.5 h-3.5" />
              {action.label}
            </Button>
          ))}
        </div>
      </div>

      <div className="p-6">
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-muted/40 border-b border-border">
                    {columns.map(col => (
                      <th key={col.key} className="text-left text-xs font-medium text-muted-foreground px-4 py-2.5">{col.label}</th>
                    ))}
                    <th className="text-left text-xs font-medium text-muted-foreground px-4 py-2.5 w-20">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.length === 0 ? (
                    <tr><td colSpan={columns.length + 1} className="text-center text-sm text-muted-foreground py-12">{emptyMessage}</td></tr>
                  ) : rows.map((row, i) => (
                    <tr key={i} className="border-b border-border hover:bg-muted/20 transition-colors" data-testid={`table-row-${i}`}>
                      {columns.map(col => (
                        <td key={col.key} className="text-xs px-4 py-2.5">{row[col.key] ?? "—"}</td>
                      ))}
                      <td className="px-4 py-2.5">
                        <div className="flex gap-1">
                          <Button size="icon" variant="ghost" className="w-6 h-6" data-testid={`button-edit-row-${i}`}>
                            <FileText className="w-3 h-3" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// ─── Individual module pages ──────────────────────────────────────────────────

export function AirJobBookingPage() {
  return (
    <GenericModulePage
      title="Air Export Job Booking"
      description="Manage air freight export jobs"
      icon={<Plane className="w-4 h-4" />}
      columns={[
        { key: "jobNo", label: "Job No" },
        { key: "client", label: "Client" },
        { key: "origin", label: "Origin" },
        { key: "destination", label: "Destination" },
        { key: "flightNo", label: "Flight No" },
        { key: "status", label: "Status" },
        { key: "date", label: "Date" },
      ]}
      rows={[
        { jobNo: "EXP-AIR-2025-001", client: "Infosys Limited", origin: "MAA", destination: "LHR", flightNo: "AI-101", status: "Pending", date: "2025-03-25" },
        { jobNo: "EXP-AIR-2025-002", client: "Wipro Ltd", origin: "BLR", destination: "JFK", flightNo: "EK-555", status: "Billed", date: "2025-03-24" },
      ]}
      actions={[{ label: "New Air Job", onClick: () => {} }]}
    />
  );
}

export function DraftPage() {
  return (
    <GenericModulePage
      title="Draft Documents"
      description="Manage export draft documents"
      icon={<FileText className="w-4 h-4" />}
      columns={[
        { key: "draftNo", label: "Draft No" },
        { key: "jobNo", label: "Job No" },
        { key: "type", label: "Type" },
        { key: "client", label: "Client" },
        { key: "status", label: "Status" },
        { key: "date", label: "Date" },
      ]}
      rows={[
        { draftNo: "DFT-2025-001", jobNo: "EXP-SEA-2025-001", type: "BL Draft", client: "Tata Steel Ltd", status: "Pending Review", date: "2025-03-25" },
        { draftNo: "DFT-2025-002", jobNo: "EXP-SEA-2025-002", type: "Invoice Draft", client: "Reliance Industries", status: "Approved", date: "2025-03-24" },
      ]}
      actions={[{ label: "New Draft", onClick: () => {} }]}
    />
  );
}

export function LREntryPage() {
  return (
    <GenericModulePage
      title="LR Entry"
      description="Lorry Receipt entry for export shipments"
      icon={<Truck className="w-4 h-4" />}
      columns={[
        { key: "lrNo", label: "LR No" },
        { key: "jobNo", label: "Job No" },
        { key: "transporter", label: "Transporter" },
        { key: "from", label: "From" },
        { key: "to", label: "To" },
        { key: "vehicle", label: "Vehicle No" },
        { key: "date", label: "Date" },
      ]}
      rows={[
        { lrNo: "LR-2025-001", jobNo: "EXP-SEA-2025-001", transporter: "Fast Cargo Ltd", from: "Delhi", to: "JNPT", vehicle: "MH-01-AB-1234", date: "2025-03-25" },
      ]}
      actions={[{ label: "New LR Entry", onClick: () => {} }]}
    />
  );
}

export function MISReportsPage() {
  return (
    <GenericModulePage
      title="MIS Reports"
      description="Management Information System Reports"
      icon={<BarChart3 className="w-4 h-4" />}
      columns={[
        { key: "report", label: "Report Name" },
        { key: "period", label: "Period" },
        { key: "jobs", label: "Total Jobs" },
        { key: "revenue", label: "Revenue (₹)" },
        { key: "status", label: "Status" },
      ]}
      rows={[
        { report: "Monthly Export Summary", period: "Mar 2025", jobs: "45", revenue: "12,50,000", status: "Generated" },
        { report: "Client-wise Job Report", period: "Q4 2024-25", jobs: "180", revenue: "52,00,000", status: "Generated" },
        { report: "Port-wise Analysis", period: "FY 2024-25", jobs: "620", revenue: "1,85,00,000", status: "Processing" },
      ]}
      actions={[
        { label: "Generate Report", onClick: () => {} },
        { label: "Export Excel", onClick: () => {}, variant: "outline" },
      ]}
    />
  );
}

export function ExpensesPage() {
  return (
    <GenericModulePage
      title="Expenses Request"
      description="Manage expense requests and approvals"
      icon={<DollarSign className="w-4 h-4" />}
      columns={[
        { key: "reqNo", label: "Request No" },
        { key: "jobNo", label: "Job No" },
        { key: "category", label: "Category" },
        { key: "amount", label: "Amount (₹)" },
        { key: "requestedBy", label: "Requested By" },
        { key: "status", label: "Status" },
        { key: "date", label: "Date" },
      ]}
      rows={[
        { reqNo: "EXP-REQ-001", jobNo: "EXP-SEA-2025-001", category: "CFS Charges", amount: "25,000", requestedBy: "Raju Kumar", status: "Pending", date: "2025-03-25" },
        { reqNo: "EXP-REQ-002", jobNo: "EXP-AIR-2025-002", category: "Transportation", amount: "8,500", requestedBy: "Priya Sharma", status: "Approved", date: "2025-03-24" },
      ]}
      actions={[{ label: "New Request", onClick: () => {} }]}
    />
  );
}

export function MailTransactionPage() {
  return (
    <GenericModulePage
      title="Mail Transactions"
      description="Track email communications for shipments"
      icon={<Mail className="w-4 h-4" />}
      columns={[
        { key: "mailId", label: "Mail ID" },
        { key: "jobNo", label: "Job No" },
        { key: "type", label: "Mail Type" },
        { key: "to", label: "Sent To" },
        { key: "subject", label: "Subject" },
        { key: "status", label: "Status" },
        { key: "date", label: "Date" },
      ]}
      rows={[
        { mailId: "MAIL-001", jobNo: "EXP-SEA-2025-001", type: "Pre-Alert", to: "agent@overseas.com", subject: "Pre-Alert: EXP-SEA-2025-001", status: "Sent", date: "2025-03-25" },
        { mailId: "MAIL-002", jobNo: "EXP-AIR-2025-002", type: "BL Draft", to: "shipper@company.com", subject: "BL Draft for Approval", status: "Delivered", date: "2025-03-24" },
      ]}
      actions={[{ label: "Compose Mail", onClick: () => {} }]}
    />
  );
}

// Import Pages
export function ImportSeaPage() {
  return (
    <GenericModulePage
      title="Sea Import Job Booking"
      description="Manage sea freight import jobs"
      icon={<Ship className="w-4 h-4" />}
      columns={[
        { key: "jobNo", label: "Job No" },
        { key: "client", label: "Client" },
        { key: "pol", label: "POL" },
        { key: "pod", label: "POD" },
        { key: "vessel", label: "Vessel" },
        { key: "status", label: "Status" },
        { key: "date", label: "Date" },
      ]}
      rows={[
        { jobNo: "IMP-SEA-2025-001", client: "Mahindra & Mahindra", pol: "CNSHA", pod: "INNSA", vessel: "COSCO EUROPE", status: "Pending", date: "2025-03-22" },
        { jobNo: "IMP-SEA-2025-002", client: "Bajaj Auto Ltd", pol: "DEHAM", pod: "INMAA", vessel: "MSC PAMELA", status: "Billed", date: "2025-03-20" },
      ]}
      actions={[{ label: "New Import Job", onClick: () => {} }]}
    />
  );
}

export function ImportAirPage() {
  return (
    <GenericModulePage
      title="Air Import Job Booking"
      description="Manage air freight import jobs"
      icon={<Plane className="w-4 h-4" />}
      columns={[
        { key: "jobNo", label: "Job No" },
        { key: "client", label: "Client" },
        { key: "origin", label: "Origin" },
        { key: "dest", label: "Destination" },
        { key: "awbNo", label: "AWB No" },
        { key: "status", label: "Status" },
        { key: "date", label: "Date" },
      ]}
      rows={[
        { jobNo: "IMP-AIR-2025-001", client: "HDFC Bank", origin: "JFK", dest: "BOM", awbNo: "176-12345678", status: "Pending", date: "2025-03-21" },
      ]}
      actions={[{ label: "New Air Import", onClick: () => {} }]}
    />
  );
}

export function ImportMISPage() {
  return (
    <GenericModulePage
      title="Import MIS Reports"
      description="Import Management Information System Reports"
      icon={<BarChart3 className="w-4 h-4" />}
      columns={[
        { key: "report", label: "Report Name" },
        { key: "period", label: "Period" },
        { key: "jobs", label: "Total Jobs" },
        { key: "value", label: "Value (₹)" },
        { key: "status", label: "Status" },
      ]}
      rows={[
        { report: "Monthly Import Summary", period: "Mar 2025", jobs: "28", value: "8,20,000", status: "Generated" },
      ]}
      actions={[{ label: "Generate Report", onClick: () => {} }]}
    />
  );
}

// Other Services
export function CourierPage() {
  return (
    <GenericModulePage
      title="Courier Management"
      description="Manage courier shipments"
      icon={<Package className="w-4 h-4" />}
      columns={[
        { key: "trackNo", label: "Tracking No" },
        { key: "sender", label: "Sender" },
        { key: "receiver", label: "Receiver" },
        { key: "courier", label: "Courier" },
        { key: "weight", label: "Weight" },
        { key: "status", label: "Status" },
        { key: "date", label: "Date" },
      ]}
      rows={[
        { trackNo: "CRR-2025-001", sender: "Tata Motors", receiver: "Client Germany", courier: "DHL Express", weight: "2.5 KG", status: "In Transit", date: "2025-03-25" },
      ]}
      actions={[{ label: "New Courier", onClick: () => {} }]}
    />
  );
}

export function TransportPage() {
  return (
    <GenericModulePage
      title="Transport Management"
      description="Manage transport operations"
      icon={<Truck className="w-4 h-4" />}
      columns={[
        { key: "tripNo", label: "Trip No" },
        { key: "vehicle", label: "Vehicle No" },
        { key: "driver", label: "Driver" },
        { key: "from", label: "From" },
        { key: "to", label: "To" },
        { key: "cargo", label: "Cargo" },
        { key: "status", label: "Status" },
      ]}
      rows={[
        { tripNo: "TRP-2025-001", vehicle: "TN-01-AB-1234", driver: "Murugan K", from: "Chennai", to: "JNPT", cargo: "20FT Container", status: "En Route" },
      ]}
      actions={[{ label: "New Trip", onClick: () => {} }]}
    />
  );
}

// Billing
export function InvoicePage() {
  return (
    <GenericModulePage
      title="Invoice Generation"
      description="Generate and manage billing invoices"
      icon={<FileText className="w-4 h-4" />}
      columns={[
        { key: "invNo", label: "Invoice No" },
        { key: "jobNo", label: "Job No" },
        { key: "client", label: "Client" },
        { key: "amount", label: "Amount (₹)" },
        { key: "gst", label: "GST (₹)" },
        { key: "total", label: "Total (₹)" },
        { key: "status", label: "Status" },
        { key: "date", label: "Date" },
      ]}
      rows={[
        { invNo: "INV-2025-001", jobNo: "EXP-SEA-2025-001", client: "Tata Steel Ltd", amount: "45,000", gst: "8,100", total: "53,100", status: "Paid", date: "2025-03-24" },
        { invNo: "INV-2025-002", jobNo: "EXP-AIR-2025-002", client: "Infosys Limited", amount: "28,500", gst: "5,130", total: "33,630", status: "Pending", date: "2025-03-25" },
      ]}
      actions={[
        { label: "Generate Invoice", onClick: () => {} },
        { label: "Export PDF", onClick: () => {}, variant: "outline" },
      ]}
    />
  );
}

export function CreditNotePage() {
  return (
    <GenericModulePage
      title="Credit Notes"
      description="Manage credit notes"
      icon={<FileText className="w-4 h-4" />}
      columns={[
        { key: "cnNo", label: "CN No" },
        { key: "invNo", label: "Invoice No" },
        { key: "client", label: "Client" },
        { key: "amount", label: "Amount (₹)" },
        { key: "reason", label: "Reason" },
        { key: "status", label: "Status" },
        { key: "date", label: "Date" },
      ]}
      rows={[
        { cnNo: "CN-2025-001", invNo: "INV-2025-001", client: "Tata Steel Ltd", amount: "5,000", reason: "Rate difference", status: "Applied", date: "2025-03-23" },
      ]}
      actions={[{ label: "New Credit Note", onClick: () => {} }]}
    />
  );
}

export function DebitNotePage() {
  return (
    <GenericModulePage
      title="Debit Notes"
      description="Manage debit notes"
      icon={<FileText className="w-4 h-4" />}
      columns={[
        { key: "dnNo", label: "DN No" },
        { key: "invNo", label: "Invoice No" },
        { key: "client", label: "Client" },
        { key: "amount", label: "Amount (₹)" },
        { key: "reason", label: "Reason" },
        { key: "status", label: "Status" },
        { key: "date", label: "Date" },
      ]}
      rows={[
        { dnNo: "DN-2025-001", invNo: "INV-2025-002", client: "Infosys Limited", amount: "2,500", reason: "Additional charges", status: "Pending", date: "2025-03-25" },
      ]}
      actions={[{ label: "New Debit Note", onClick: () => {} }]}
    />
  );
}

// Accounts
export function JournalPage() {
  return (
    <GenericModulePage
      title="Journal Entry"
      description="Manage accounting journal entries"
      icon={<BookOpen className="w-4 h-4" />}
      columns={[
        { key: "jvNo", label: "JV No" },
        { key: "date", label: "Date" },
        { key: "description", label: "Description" },
        { key: "debit", label: "Debit (₹)" },
        { key: "credit", label: "Credit (₹)" },
        { key: "narration", label: "Narration" },
      ]}
      rows={[
        { jvNo: "JV-2025-001", date: "2025-03-25", description: "Freight Income", debit: "45,000", credit: "45,000", narration: "Sea Freight Export" },
        { jvNo: "JV-2025-002", date: "2025-03-24", description: "CFS Charges", debit: "12,000", credit: "12,000", narration: "CFS Handling charges" },
      ]}
      actions={[{ label: "New Entry", onClick: () => {} }]}
    />
  );
}

export function LedgerPage() {
  return (
    <GenericModulePage
      title="Ledger"
      description="Account ledger entries"
      icon={<FileText className="w-4 h-4" />}
      columns={[
        { key: "date", label: "Date" },
        { key: "particulars", label: "Particulars" },
        { key: "voucherNo", label: "Voucher No" },
        { key: "debit", label: "Debit (₹)" },
        { key: "credit", label: "Credit (₹)" },
        { key: "balance", label: "Balance (₹)" },
      ]}
      rows={[
        { date: "2025-03-01", particulars: "Opening Balance", voucherNo: "OB-2025", debit: "—", credit: "—", balance: "1,25,000" },
        { date: "2025-03-24", particulars: "Freight Income - Tata Steel", voucherNo: "JV-2025-001", debit: "—", credit: "45,000", balance: "1,70,000" },
        { date: "2025-03-25", particulars: "CFS Charges Paid", voucherNo: "JV-2025-002", debit: "12,000", credit: "—", balance: "1,58,000" },
      ]}
      actions={[
        { label: "Print Ledger", onClick: () => {} },
        { label: "Export", onClick: () => {}, variant: "outline" },
      ]}
    />
  );
}

export function TrialBalancePage() {
  return (
    <GenericModulePage
      title="Trial Balance"
      description="Period-wise trial balance"
      icon={<BarChart3 className="w-4 h-4" />}
      columns={[
        { key: "account", label: "Account" },
        { key: "code", label: "Code" },
        { key: "openDebit", label: "Opening Debit (₹)" },
        { key: "openCredit", label: "Opening Credit (₹)" },
        { key: "txnDebit", label: "Txn Debit (₹)" },
        { key: "txnCredit", label: "Txn Credit (₹)" },
        { key: "closingBalance", label: "Closing (₹)" },
      ]}
      rows={[
        { account: "Freight Income", code: "400001", openDebit: "—", openCredit: "2,50,000", txnDebit: "—", txnCredit: "45,000", closingBalance: "2,95,000 Cr" },
        { account: "CFS Charges", code: "500001", openDebit: "80,000", openCredit: "—", txnDebit: "12,000", txnCredit: "—", closingBalance: "92,000 Dr" },
        { account: "Bank Account", code: "100001", openDebit: "1,25,000", openCredit: "—", txnDebit: "45,000", txnCredit: "12,000", closingBalance: "1,58,000 Dr" },
      ]}
      actions={[{ label: "Generate Report", onClick: () => {} }]}
    />
  );
}

// Utility Pages
export function BackupPage() {
  return (
    <GenericModulePage
      title="Backup Management"
      description="Database backup and restore operations"
      icon={<Database className="w-4 h-4" />}
      columns={[
        { key: "backupId", label: "Backup ID" },
        { key: "type", label: "Type" },
        { key: "size", label: "Size" },
        { key: "location", label: "Location" },
        { key: "status", label: "Status" },
        { key: "date", label: "Date & Time" },
      ]}
      rows={[
        { backupId: "BKP-2025-001", type: "Full Backup", size: "245 MB", location: "Local Storage", status: "Completed", date: "2025-03-25 02:00 AM" },
        { backupId: "BKP-2025-002", type: "Incremental", size: "12 MB", location: "Cloud Storage", status: "Completed", date: "2025-03-24 02:00 AM" },
      ]}
      actions={[
        { label: "Take Backup Now", onClick: () => {} },
        { label: "Restore", onClick: () => {}, variant: "outline" },
      ]}
    />
  );
}

export function EmailConfigPage() {
  return (
    <GenericModulePage
      title="Email Configuration"
      description="Configure email server settings"
      icon={<Mail className="w-4 h-4" />}
      columns={[
        { key: "configName", label: "Config Name" },
        { key: "smtpHost", label: "SMTP Host" },
        { key: "port", label: "Port" },
        { key: "email", label: "From Email" },
        { key: "ssl", label: "SSL/TLS" },
        { key: "status", label: "Status" },
      ]}
      rows={[
        { configName: "Primary SMTP", smtpHost: "smtp.gmail.com", port: "587", email: "logistics@company.com", ssl: "TLS", status: "Active" },
        { configName: "Secondary SMTP", smtpHost: "smtp.office365.com", port: "587", email: "noreply@company.com", ssl: "TLS", status: "Inactive" },
      ]}
      actions={[{ label: "Add Config", onClick: () => {} }]}
    />
  );
}

// Admin Pages
export function AdminUsersPage() {
  return (
    <GenericModulePage
      title="User Management"
      description="Manage system users and roles"
      icon={<Settings className="w-4 h-4" />}
      columns={[
        { key: "username", label: "Username" },
        { key: "fullName", label: "Full Name" },
        { key: "role", label: "Role" },
        { key: "branch", label: "Branch" },
        { key: "status", label: "Status" },
        { key: "lastLogin", label: "Last Login" },
      ]}
      rows={[
        { username: "admin", fullName: "System Admin", role: "Administrator", branch: "All", status: "Active", lastLogin: "2025-03-26" },
        { username: "operator1", fullName: "Raju Kumar", role: "Operator", branch: "Chennai", status: "Active", lastLogin: "2025-03-25" },
        { username: "accounts1", fullName: "Priya Sharma", role: "Accounts", branch: "Mumbai", status: "Active", lastLogin: "2025-03-24" },
      ]}
      actions={[{ label: "Add User", onClick: () => {} }]}
    />
  );
}

export function AdminBranchesPage() {
  return (
    <GenericModulePage
      title="Branch Setup"
      description="Manage company branches"
      icon={<Settings className="w-4 h-4" />}
      columns={[
        { key: "name", label: "Branch Name" },
        { key: "code", label: "Code" },
        { key: "city", label: "City" },
        { key: "address", label: "Address" },
        { key: "status", label: "Status" },
      ]}
      rows={[
        { name: "CHENNAI", code: "CHN", city: "Chennai", address: "Anna Salai, Chennai - 600002", status: "Active" },
        { name: "MUMBAI", code: "MUM", city: "Mumbai", address: "Nariman Point, Mumbai - 400021", status: "Active" },
        { name: "DELHI", code: "DEL", city: "New Delhi", address: "Connaught Place, New Delhi - 110001", status: "Active" },
      ]}
      actions={[{ label: "Add Branch", onClick: () => {} }]}
    />
  );
}

export function AdminFYPage() {
  return (
    <GenericModulePage
      title="Financial Year Management"
      description="Manage financial years"
      icon={<Calculator className="w-4 h-4" />}
      columns={[
        { key: "year", label: "Financial Year" },
        { key: "startDate", label: "Start Date" },
        { key: "endDate", label: "End Date" },
        { key: "isActive", label: "Active" },
      ]}
      rows={[
        { year: "2025-2026", startDate: "2025-04-01", endDate: "2026-03-31", isActive: "Yes" },
        { year: "2024-2025", startDate: "2024-04-01", endDate: "2025-03-31", isActive: "No" },
      ]}
      actions={[{ label: "Add Financial Year", onClick: () => {} }]}
    />
  );
}

// Master pages
export function PortsPage() {
  return (
    <GenericModulePage
      title="Ports Master"
      description="Manage port codes and details"
      icon={<Anchor className="w-4 h-4" />}
      columns={[
        { key: "name", label: "Port Name" },
        { key: "code", label: "Port Code" },
        { key: "country", label: "Country" },
        { key: "type", label: "Type" },
      ]}
      rows={[
        { name: "Jawaharlal Nehru Port", code: "INJNP", country: "India", type: "Sea" },
        { name: "Chennai Port", code: "INMAA", country: "India", type: "Sea" },
        { name: "Los Angeles Port", code: "USLAX", country: "USA", type: "Sea" },
        { name: "Hamburg Port", code: "DEHAM", country: "Germany", type: "Sea" },
        { name: "Singapore Port", code: "SGSIN", country: "Singapore", type: "Sea" },
      ]}
      actions={[{ label: "Add Port", onClick: () => {} }]}
    />
  );
}

export function CarriersPage() {
  return (
    <GenericModulePage
      title="Carriers Master"
      description="Manage shipping carriers"
      icon={<Ship className="w-4 h-4" />}
      columns={[
        { key: "name", label: "Carrier Name" },
        { key: "code", label: "Code" },
        { key: "type", label: "Type" },
      ]}
      rows={[
        { name: "Maersk Line", code: "MAEU", type: "Sea" },
        { name: "MSC", code: "MSCU", type: "Sea" },
        { name: "CMA CGM", code: "CMDU", type: "Sea" },
        { name: "Emirates SkyCargo", code: "EK", type: "Air" },
        { name: "Air India Cargo", code: "AI", type: "Air" },
      ]}
      actions={[{ label: "Add Carrier", onClick: () => {} }]}
    />
  );
}

export function ContainerTypesPage() {
  return (
    <GenericModulePage
      title="Container Types"
      description="Manage container type codes"
      icon={<Package className="w-4 h-4" />}
      columns={[
        { key: "name", label: "Container Type" },
        { key: "size", label: "Size" },
      ]}
      rows={[
        { name: "20 Foot Standard", size: "20FT" },
        { name: "40 Foot Standard", size: "40FT" },
        { name: "40 Foot High Cube", size: "40HC" },
        { name: "45 Foot High Cube", size: "45HC" },
        { name: "Refrigerated 20FT", size: "20RF" },
      ]}
      actions={[{ label: "Add Type", onClick: () => {} }]}
    />
  );
}

export function CurrenciesPage() {
  return (
    <GenericModulePage
      title="Currencies"
      description="Manage currency codes and exchange rates"
      icon={<DollarSign className="w-4 h-4" />}
      columns={[
        { key: "name", label: "Currency" },
        { key: "code", label: "Code" },
        { key: "symbol", label: "Symbol" },
      ]}
      rows={[
        { name: "Indian Rupee", code: "INR", symbol: "₹" },
        { name: "US Dollar", code: "USD", symbol: "$" },
        { name: "Euro", code: "EUR", symbol: "€" },
        { name: "British Pound", code: "GBP", symbol: "£" },
        { name: "UAE Dirham", code: "AED", symbol: "د.إ" },
        { name: "Singapore Dollar", code: "SGD", symbol: "S$" },
      ]}
      actions={[{ label: "Add Currency", onClick: () => {} }]}
    />
  );
}

// CRM
export function CRMLeadsPage() {
  return (
    <GenericModulePage
      title="CRM - Leads"
      description="Manage sales leads and prospects"
      icon={<Anchor className="w-4 h-4" />}
      columns={[
        { key: "leadNo", label: "Lead No" },
        { key: "company", label: "Company" },
        { key: "contact", label: "Contact Person" },
        { key: "phone", label: "Phone" },
        { key: "service", label: "Service Interest" },
        { key: "value", label: "Est. Value (₹)" },
        { key: "stage", label: "Stage" },
        { key: "date", label: "Created On" },
      ]}
      rows={[
        { leadNo: "LEAD-001", company: "ABC Exports Pvt Ltd", contact: "Ramesh Kumar", phone: "+91-9876543210", service: "Sea Export FCL", value: "2,00,000", stage: "Negotiation", date: "2025-03-20" },
        { leadNo: "LEAD-002", company: "XYZ Trading Co", contact: "Sunita Patel", phone: "+91-9876543211", service: "Air Export", value: "80,000", stage: "Proposal", date: "2025-03-18" },
      ]}
      actions={[{ label: "New Lead", onClick: () => {} }]}
    />
  );
}

export function CRMContactsPage() {
  return (
    <GenericModulePage
      title="CRM - Contacts"
      description="Manage customer contacts"
      icon={<Anchor className="w-4 h-4" />}
      columns={[
        { key: "name", label: "Name" },
        { key: "company", label: "Company" },
        { key: "designation", label: "Designation" },
        { key: "phone", label: "Phone" },
        { key: "email", label: "Email" },
        { key: "city", label: "City" },
      ]}
      rows={[
        { name: "Ramesh Kumar", company: "ABC Exports", designation: "Manager", phone: "+91-98765-43210", email: "ramesh@abcexports.com", city: "Chennai" },
        { name: "Sunita Patel", company: "XYZ Trading", designation: "Director", phone: "+91-98765-43211", email: "sunita@xyztrading.com", city: "Mumbai" },
      ]}
      actions={[{ label: "Add Contact", onClick: () => {} }]}
    />
  );
}

export function CRMFollowupPage() {
  return (
    <GenericModulePage
      title="CRM - Follow Up"
      description="Manage follow-up activities"
      icon={<Anchor className="w-4 h-4" />}
      columns={[
        { key: "fupNo", label: "Follow-up No" },
        { key: "leadNo", label: "Lead No" },
        { key: "contact", label: "Contact" },
        { key: "type", label: "Type" },
        { key: "notes", label: "Notes" },
        { key: "nextAction", label: "Next Action" },
        { key: "dueDate", label: "Due Date" },
      ]}
      rows={[
        { fupNo: "FUP-001", leadNo: "LEAD-001", contact: "Ramesh Kumar", type: "Phone Call", notes: "Discussed rates", nextAction: "Send quotation", dueDate: "2025-03-28" },
      ]}
      actions={[{ label: "New Follow-up", onClick: () => {} }]}
    />
  );
}
