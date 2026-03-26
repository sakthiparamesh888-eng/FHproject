import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Plus, Pencil, Trash2, Save, X, Upload, Search, RefreshCw,
  Ship, Package, FileText, DollarSign, Anchor, Mail, Settings2,
  ChevronRight, Calendar
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isAuthenticated } from "@/lib/auth";
import { useLocation } from "wouter";
import type { Job, JobInvoice, JobContainer, JobVessel, JobOperation, JobCostEstimate } from "@shared/schema";

// ─── HELPER COMPONENTS ────────────────────────────────────────────────────────

function FormGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-3">{children}</div>;
}

function FieldItem({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <Label className="text-xs font-medium text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}

function SectionDivider({ title }: { title: string }) {
  return (
    <div className="flex items-center gap-3 my-4">
      <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide shrink-0">{title}</span>
      <div className="flex-1 h-px bg-border" />
    </div>
  );
}

const statusColors: Record<string, string> = {
  Pending: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  Billed: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  Cancelled: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  Draft: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400",
};

// ─── JOB LIST ────────────────────────────────────────────────────────────────

interface JobListProps {
  jobs: Job[];
  onSelect: (job: Job) => void;
  selectedJobId?: string;
  isLoading: boolean;
}

function JobList({ jobs, onSelect, selectedJobId, isLoading }: JobListProps) {
  const [search, setSearch] = useState("");
  const filtered = jobs.filter(j =>
    j.jobNo.toLowerCase().includes(search.toLowerCase()) ||
    (j.clientName || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full">
      <div className="p-3 border-b border-border">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <Input
            placeholder="Search jobs..."
            className="pl-8 h-8 text-xs"
            value={search}
            onChange={e => setSearch(e.target.value)}
            data-testid="input-job-search"
          />
        </div>
      </div>
      <div className="flex-1 overflow-auto">
        {isLoading ? (
          <div className="p-3 space-y-2">
            {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-center p-4">
            <Ship className="w-8 h-8 text-muted-foreground/40 mb-2" />
            <p className="text-sm text-muted-foreground">No jobs found</p>
            <p className="text-xs text-muted-foreground/60 mt-0.5">Create a new job to get started</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {filtered.map(job => (
              <button
                key={job.id}
                onClick={() => onSelect(job)}
                className={`w-full text-left px-3 py-2.5 hover:bg-muted/50 transition-colors ${selectedJobId === job.id ? "bg-primary/8 border-l-2 border-l-primary" : ""}`}
                data-testid={`job-item-${job.id}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-foreground truncate">{job.jobNo}</p>
                    <p className="text-xs text-muted-foreground truncate">{job.clientName || "—"}</p>
                  </div>
                  <span className={`shrink-0 inline-flex px-1.5 py-0.5 rounded text-xs font-medium ${statusColors[job.status]}`}>
                    {job.status}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground/60 mt-0.5">{job.jobDate}</p>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── TAB 1: GENERAL ──────────────────────────────────────────────────────────

function GeneralTab({ job, onSave }: { job: Job | null; onSave: (data: any) => void }) {
  const today = new Date().toISOString().split("T")[0];
  const [form, setForm] = useState({
    jobType: job?.jobType || "Export",
    shipmentType: job?.shipmentType || "FCL",
    jobNo: job?.jobNo || "",
    jobDate: job?.jobDate || today,
    clientName: job?.clientName || "",
    shipperName: job?.shipperName || "",
    consigneeName: job?.consigneeName || "",
    pol: job?.pol || "",
    pod: job?.pod || "",
    fpod: job?.fpod || "",
    clearancePlace: job?.clearancePlace || "",
    itemDescription: job?.itemDescription || "",
    commodityType: job?.commodityType || "",
    cfsName: job?.cfsName || "",
    chaName: job?.chaName || "",
    coLoaderName: job?.coLoaderName || "",
    forwarderName: job?.forwarderName || "",
    overseasAgentName: job?.overseasAgentName || "",
    carrierName: job?.carrierName || "",
    emptyYardName: job?.emptyYardName || "",
    shipmentNo: job?.shipmentNo || "",
    totalDaysTransit: job?.totalDaysTransit?.toString() || "",
    freeDays: job?.freeDays?.toString() || "",
    salesPersonName: job?.salesPersonName || "",
    containerBookingNo: job?.containerBookingNo || "",
    remark: job?.remark || "",
    blNo: job?.blNo || "",
    blDate: job?.blDate || "",
    status: job?.status || "Pending",
  });

  useEffect(() => {
    if (job) {
      setForm({
        jobType: job.jobType || "Export",
        shipmentType: job.shipmentType || "FCL",
        jobNo: job.jobNo || "",
        jobDate: job.jobDate || today,
        clientName: job.clientName || "",
        shipperName: job.shipperName || "",
        consigneeName: job.consigneeName || "",
        pol: job.pol || "",
        pod: job.pod || "",
        fpod: job.fpod || "",
        clearancePlace: job.clearancePlace || "",
        itemDescription: job.itemDescription || "",
        commodityType: job.commodityType || "",
        cfsName: job.cfsName || "",
        chaName: job.chaName || "",
        coLoaderName: job.coLoaderName || "",
        forwarderName: job.forwarderName || "",
        overseasAgentName: job.overseasAgentName || "",
        carrierName: job.carrierName || "",
        emptyYardName: job.emptyYardName || "",
        shipmentNo: job.shipmentNo || "",
        totalDaysTransit: job.totalDaysTransit?.toString() || "",
        freeDays: job.freeDays?.toString() || "",
        salesPersonName: job.salesPersonName || "",
        containerBookingNo: job.containerBookingNo || "",
        remark: job.remark || "",
        blNo: job.blNo || "",
        blDate: job.blDate || "",
        status: job.status || "Pending",
      });
    }
  }, [job]);

  const handle = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [key]: e.target.value }));

  const handleSelect = (key: string) => (val: string) => setForm(f => ({ ...f, [key]: val }));

  return (
    <div className="space-y-4">
      <FormGrid>
        <FieldItem label="Job Type">
          <Select value={form.jobType} onValueChange={handleSelect("jobType")}>
            <SelectTrigger className="h-8 text-xs" data-testid="select-job-type"><SelectValue /></SelectTrigger>
            <SelectContent>
              {["Export", "Import"].map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}
            </SelectContent>
          </Select>
        </FieldItem>
        <FieldItem label="Type of Shipment">
          <Select value={form.shipmentType} onValueChange={handleSelect("shipmentType")}>
            <SelectTrigger className="h-8 text-xs" data-testid="select-shipment-type"><SelectValue /></SelectTrigger>
            <SelectContent>
              {["FCL", "LCL", "Bulk", "RoRo", "Break Bulk"].map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}
            </SelectContent>
          </Select>
        </FieldItem>
        <FieldItem label="Job No">
          <Input className="h-8 text-xs" value={form.jobNo} onChange={handle("jobNo")} placeholder="Auto-generated" readOnly={!!job} data-testid="input-job-no" />
        </FieldItem>
        <FieldItem label="Job Date">
          <Input className="h-8 text-xs" type="date" value={form.jobDate} onChange={handle("jobDate")} data-testid="input-job-date" />
        </FieldItem>
        <FieldItem label="Status">
          <Select value={form.status} onValueChange={handleSelect("status")}>
            <SelectTrigger className="h-8 text-xs" data-testid="select-status"><SelectValue /></SelectTrigger>
            <SelectContent>
              {["Pending", "Billed", "Cancelled", "Draft"].map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}
            </SelectContent>
          </Select>
        </FieldItem>
        <FieldItem label="Client Name">
          <Input className="h-8 text-xs" value={form.clientName} onChange={handle("clientName")} placeholder="Client name" data-testid="input-client-name" />
        </FieldItem>
        <FieldItem label="Shipper / Exporter Name">
          <Input className="h-8 text-xs" value={form.shipperName} onChange={handle("shipperName")} placeholder="Shipper name" data-testid="input-shipper-name" />
        </FieldItem>
        <FieldItem label="Consignee Name">
          <Input className="h-8 text-xs" value={form.consigneeName} onChange={handle("consigneeName")} placeholder="Consignee name" data-testid="input-consignee-name" />
        </FieldItem>
        <FieldItem label="POL (Port of Loading)">
          <Input className="h-8 text-xs" value={form.pol} onChange={handle("pol")} placeholder="e.g. INNSA" data-testid="input-pol" />
        </FieldItem>
        <FieldItem label="POD (Port of Discharge)">
          <Input className="h-8 text-xs" value={form.pod} onChange={handle("pod")} placeholder="e.g. USLAX" data-testid="input-pod" />
        </FieldItem>
        <FieldItem label="FPOD">
          <Input className="h-8 text-xs" value={form.fpod} onChange={handle("fpod")} placeholder="Final POD" data-testid="input-fpod" />
        </FieldItem>
        <FieldItem label="Clearance Place">
          <Input className="h-8 text-xs" value={form.clearancePlace} onChange={handle("clearancePlace")} placeholder="Clearance place" data-testid="input-clearance-place" />
        </FieldItem>
        <FieldItem label="Item Description">
          <Input className="h-8 text-xs" value={form.itemDescription} onChange={handle("itemDescription")} placeholder="Item description" data-testid="input-item-description" />
        </FieldItem>
        <FieldItem label="Type of Commodity">
          <Select value={form.commodityType} onValueChange={handleSelect("commodityType")}>
            <SelectTrigger className="h-8 text-xs" data-testid="select-commodity-type"><SelectValue placeholder="Select type" /></SelectTrigger>
            <SelectContent>
              {["General", "Hazardous", "Perishable", "Oversized", "Liquid", "Dry Bulk"].map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}
            </SelectContent>
          </Select>
        </FieldItem>
        <FieldItem label="CFS Name">
          <Input className="h-8 text-xs" value={form.cfsName} onChange={handle("cfsName")} placeholder="CFS name" data-testid="input-cfs-name" />
        </FieldItem>
        <FieldItem label="CHA Name">
          <Input className="h-8 text-xs" value={form.chaName} onChange={handle("chaName")} placeholder="CHA name" data-testid="input-cha-name" />
        </FieldItem>
        <FieldItem label="Co Loader Name">
          <Input className="h-8 text-xs" value={form.coLoaderName} onChange={handle("coLoaderName")} placeholder="Co-loader name" data-testid="input-co-loader" />
        </FieldItem>
        <FieldItem label="Forwarder Name">
          <Input className="h-8 text-xs" value={form.forwarderName} onChange={handle("forwarderName")} placeholder="Forwarder" data-testid="input-forwarder" />
        </FieldItem>
        <FieldItem label="Overseas Agent Name">
          <Input className="h-8 text-xs" value={form.overseasAgentName} onChange={handle("overseasAgentName")} placeholder="Overseas agent" data-testid="input-overseas-agent" />
        </FieldItem>
        <FieldItem label="Carrier Name">
          <Input className="h-8 text-xs" value={form.carrierName} onChange={handle("carrierName")} placeholder="Carrier" data-testid="input-carrier-name" />
        </FieldItem>
        <FieldItem label="Empty Yard Name">
          <Input className="h-8 text-xs" value={form.emptyYardName} onChange={handle("emptyYardName")} placeholder="Empty yard" data-testid="input-empty-yard" />
        </FieldItem>
        <FieldItem label="Shipment No">
          <Input className="h-8 text-xs" value={form.shipmentNo} onChange={handle("shipmentNo")} placeholder="Shipment no" data-testid="input-shipment-no" />
        </FieldItem>
        <FieldItem label="Total Days of Transit">
          <Input className="h-8 text-xs" type="number" value={form.totalDaysTransit} onChange={handle("totalDaysTransit")} placeholder="Days" data-testid="input-transit-days" />
        </FieldItem>
        <FieldItem label="Free Days">
          <Input className="h-8 text-xs" type="number" value={form.freeDays} onChange={handle("freeDays")} placeholder="Free days" data-testid="input-free-days" />
        </FieldItem>
        <FieldItem label="Sales Person Name">
          <Input className="h-8 text-xs" value={form.salesPersonName} onChange={handle("salesPersonName")} placeholder="Sales person" data-testid="input-sales-person" />
        </FieldItem>
        <FieldItem label="Container Booking No">
          <Input className="h-8 text-xs" value={form.containerBookingNo} onChange={handle("containerBookingNo")} placeholder="Booking no" data-testid="input-container-booking" />
        </FieldItem>
      </FormGrid>

      <FieldItem label="Remark">
        <Textarea className="text-xs min-h-[60px] resize-none" value={form.remark} onChange={handle("remark")} placeholder="Remarks..." data-testid="textarea-remark" />
      </FieldItem>

      <SectionDivider title="BL Details" />
      <FormGrid>
        <FieldItem label="BL No">
          <Input className="h-8 text-xs" value={form.blNo} onChange={handle("blNo")} placeholder="BL number" data-testid="input-bl-no" />
        </FieldItem>
        <FieldItem label="BL Date">
          <Input className="h-8 text-xs" type="date" value={form.blDate} onChange={handle("blDate")} data-testid="input-bl-date" />
        </FieldItem>
      </FormGrid>

      <div className="flex justify-end pt-2">
        <Button size="sm" className="gap-2" onClick={() => onSave(form)} data-testid="button-save-general">
          <Save className="w-3.5 h-3.5" />
          Save General Info
        </Button>
      </div>
    </div>
  );
}

// ─── TAB 2: OPERATION DETAILS ────────────────────────────────────────────────

function OperationTab({ jobId }: { jobId: string | null }) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const { data: opData } = useQuery<JobOperation>({
    queryKey: ["/api/jobs", jobId, "operations"],
    queryFn: () => fetch(`/api/jobs/${jobId}/operations`).then(r => r.json()),
    enabled: !!jobId,
  });

  const [form, setForm] = useState({
    assessment: "", stuffing: "", transshipment: "", open: "", customSeal: "",
    cartedDate: "", examinedDate: "", leoDate: "", handoverDate: "",
    vgmUpdatedDate: "", form13UpdatedDate: "", gateInDate: "", onBoardDate: "",
    departureDate: "", preAlertDate: "", deliveryDate: "", stuffingReportDate: "",
    allowedForShipment: false,
  });

  useEffect(() => {
    if (opData) {
      setForm({
        assessment: opData.assessment || "",
        stuffing: opData.stuffing || "",
        transshipment: opData.transshipment || "",
        open: opData.open || "",
        customSeal: opData.customSeal || "",
        cartedDate: opData.cartedDate || "",
        examinedDate: opData.examinedDate || "",
        leoDate: opData.leoDate || "",
        handoverDate: opData.handoverDate || "",
        vgmUpdatedDate: opData.vgmUpdatedDate || "",
        form13UpdatedDate: opData.form13UpdatedDate || "",
        gateInDate: opData.gateInDate || "",
        onBoardDate: opData.onBoardDate || "",
        departureDate: opData.departureDate || "",
        preAlertDate: opData.preAlertDate || "",
        deliveryDate: opData.deliveryDate || "",
        stuffingReportDate: opData.stuffingReportDate || "",
        allowedForShipment: opData.allowedForShipment || false,
      });
    }
  }, [opData]);

  const handle = (key: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [key]: e.target.value }));
  const handleSelect = (key: string) => (val: string) => setForm(f => ({ ...f, [key]: val }));

  const saveMutation = useMutation({
    mutationFn: () => apiRequest("POST", `/api/jobs/${jobId}/operations`, form).then(r => r.json()),
    onSuccess: () => {
      toast({ title: "Saved", description: "Operation details saved." });
      qc.invalidateQueries({ queryKey: ["/api/jobs", jobId, "operations"] });
    },
    onError: () => toast({ title: "Error", description: "Could not save.", variant: "destructive" }),
  });

  if (!jobId) return <div className="flex items-center justify-center h-40 text-muted-foreground text-sm">Select or create a job first</div>;

  return (
    <div className="space-y-4">
      <SectionDivider title="Checklist" />
      <FormGrid>
        {[
          { label: "Assessment", key: "assessment" },
          { label: "Stuffing", key: "stuffing" },
          { label: "Transshipment", key: "transshipment" },
          { label: "Open", key: "open" },
          { label: "Custom Seal", key: "customSeal" },
        ].map(({ label, key }) => (
          <FieldItem key={key} label={label}>
            <Select value={(form as any)[key]} onValueChange={handleSelect(key)}>
              <SelectTrigger className="h-8 text-xs" data-testid={`select-op-${key}`}><SelectValue placeholder="Select..." /></SelectTrigger>
              <SelectContent>
                {["Yes", "No", "Pending", "N/A"].map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}
              </SelectContent>
            </Select>
          </FieldItem>
        ))}
      </FormGrid>

      <SectionDivider title="Key Dates" />
      <FormGrid>
        {[
          { label: "Carted Date", key: "cartedDate" },
          { label: "Examined Date", key: "examinedDate" },
          { label: "LEO Date", key: "leoDate" },
          { label: "Handover Date", key: "handoverDate" },
          { label: "VGM Updated Date", key: "vgmUpdatedDate" },
          { label: "FORM 13 Updated Date", key: "form13UpdatedDate" },
          { label: "Gate In Date", key: "gateInDate" },
          { label: "On Board Date", key: "onBoardDate" },
          { label: "Departure Date", key: "departureDate" },
          { label: "Pre Alert Date", key: "preAlertDate" },
          { label: "Delivery Date", key: "deliveryDate" },
          { label: "Stuffing Report Date", key: "stuffingReportDate" },
        ].map(({ label, key }) => (
          <FieldItem key={key} label={label}>
            <Input className="h-8 text-xs" type="date" value={(form as any)[key]} onChange={handle(key)} data-testid={`input-op-${key}`} />
          </FieldItem>
        ))}
      </FormGrid>

      <div className="flex items-center gap-2 pt-1">
        <Checkbox
          checked={form.allowedForShipment}
          onCheckedChange={v => setForm(f => ({ ...f, allowedForShipment: !!v }))}
          data-testid="checkbox-allowed-shipment"
        />
        <Label className="text-sm">Allowed for Shipment</Label>
      </div>

      <div className="flex justify-end pt-2">
        <Button size="sm" className="gap-2" onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending} data-testid="button-save-operations">
          <Save className="w-3.5 h-3.5" />
          {saveMutation.isPending ? "Saving..." : "Save"}
        </Button>
      </div>
    </div>
  );
}

// ─── TAB 3: INVOICE DETAILS ──────────────────────────────────────────────────

function InvoiceTab({ jobId }: { jobId: string | null }) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [editId, setEditId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const emptyForm = {
    invoiceNo: "", invoiceDate: "", invoiceValue: "", currency: "USD", exRate: "83",
    terms: "FOB", fobValue: "", sbNo: "", sbDate: "", noOfPackages: "",
    typeOfPackages: "Cartons", grossWeight: "", netWeight: "", cbm: "", unitType: "KGS",
  };
  const [form, setForm] = useState(emptyForm);

  const { data: invoices = [], isLoading } = useQuery<JobInvoice[]>({
    queryKey: ["/api/jobs", jobId, "invoices"],
    queryFn: () => fetch(`/api/jobs/${jobId}/invoices`).then(r => r.json()),
    enabled: !!jobId,
  });

  const saveMutation = useMutation({
    mutationFn: () => {
      if (editId) return apiRequest("PATCH", `/api/invoices/${editId}`, form).then(r => r.json());
      return apiRequest("POST", `/api/jobs/${jobId}/invoices`, form).then(r => r.json());
    },
    onSuccess: () => {
      toast({ title: "Saved", description: "Invoice saved." });
      qc.invalidateQueries({ queryKey: ["/api/jobs", jobId, "invoices"] });
      setForm(emptyForm);
      setEditId(null);
      setShowForm(false);
    },
    onError: () => toast({ title: "Error", description: "Could not save.", variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/invoices/${id}`).then(r => r.json()),
    onSuccess: () => {
      toast({ title: "Deleted" });
      qc.invalidateQueries({ queryKey: ["/api/jobs", jobId, "invoices"] });
    },
  });

  const handle = (key: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [key]: e.target.value }));
  const handleSelect = (key: string) => (val: string) => setForm(f => ({ ...f, [key]: val }));

  const startEdit = (inv: JobInvoice) => {
    setEditId(inv.id);
    setForm({
      invoiceNo: inv.invoiceNo, invoiceDate: inv.invoiceDate || "", invoiceValue: inv.invoiceValue || "",
      currency: inv.currency || "USD", exRate: inv.exRate || "83", terms: inv.terms || "FOB",
      fobValue: inv.fobValue || "", sbNo: inv.sbNo || "", sbDate: inv.sbDate || "",
      noOfPackages: inv.noOfPackages?.toString() || "", typeOfPackages: inv.typeOfPackages || "Cartons",
      grossWeight: inv.grossWeight || "", netWeight: inv.netWeight || "", cbm: inv.cbm || "", unitType: inv.unitType || "KGS",
    });
    setShowForm(true);
  };

  if (!jobId) return <div className="flex items-center justify-center h-40 text-muted-foreground text-sm">Select or create a job first</div>;

  return (
    <div className="space-y-4">
      {showForm && (
        <Card className="border-primary/20">
          <CardHeader className="py-3 px-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">{editId ? "Edit Invoice" : "Add Invoice"}</CardTitle>
              <Button size="icon" variant="ghost" className="w-7 h-7" onClick={() => { setShowForm(false); setEditId(null); setForm(emptyForm); }}>
                <X className="w-3.5 h-3.5" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="px-4 pb-4 space-y-3">
            <FormGrid>
              <FieldItem label="Invoice No"><Input className="h-8 text-xs" value={form.invoiceNo} onChange={handle("invoiceNo")} data-testid="input-invoice-no" /></FieldItem>
              <FieldItem label="Invoice Date"><Input className="h-8 text-xs" type="date" value={form.invoiceDate} onChange={handle("invoiceDate")} data-testid="input-invoice-date" /></FieldItem>
              <FieldItem label="Invoice Value"><Input className="h-8 text-xs" type="number" value={form.invoiceValue} onChange={handle("invoiceValue")} data-testid="input-invoice-value" /></FieldItem>
              <FieldItem label="Currency">
                <Select value={form.currency} onValueChange={handleSelect("currency")}>
                  <SelectTrigger className="h-8 text-xs" data-testid="select-currency"><SelectValue /></SelectTrigger>
                  <SelectContent>{["USD", "EUR", "GBP", "INR", "SGD", "AED"].map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}</SelectContent>
                </Select>
              </FieldItem>
              <FieldItem label="Ex Rate"><Input className="h-8 text-xs" type="number" value={form.exRate} onChange={handle("exRate")} data-testid="input-ex-rate" /></FieldItem>
              <FieldItem label="Terms">
                <Select value={form.terms} onValueChange={handleSelect("terms")}>
                  <SelectTrigger className="h-8 text-xs" data-testid="select-terms"><SelectValue /></SelectTrigger>
                  <SelectContent>{["FOB", "CIF", "CFR", "EXW", "DDP", "DAP"].map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}</SelectContent>
                </Select>
              </FieldItem>
              <FieldItem label="FOB Value"><Input className="h-8 text-xs" type="number" value={form.fobValue} onChange={handle("fobValue")} data-testid="input-fob-value" /></FieldItem>
              <FieldItem label="SB No"><Input className="h-8 text-xs" value={form.sbNo} onChange={handle("sbNo")} data-testid="input-sb-no" /></FieldItem>
              <FieldItem label="SB Date"><Input className="h-8 text-xs" type="date" value={form.sbDate} onChange={handle("sbDate")} data-testid="input-sb-date" /></FieldItem>
              <FieldItem label="No of Packages"><Input className="h-8 text-xs" type="number" value={form.noOfPackages} onChange={handle("noOfPackages")} data-testid="input-no-packages" /></FieldItem>
              <FieldItem label="Type of Packages">
                <Select value={form.typeOfPackages} onValueChange={handleSelect("typeOfPackages")}>
                  <SelectTrigger className="h-8 text-xs" data-testid="select-package-type"><SelectValue /></SelectTrigger>
                  <SelectContent>{["Cartons", "Pallets", "Bags", "Drums", "Cases", "Rolls", "Bundles"].map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}</SelectContent>
                </Select>
              </FieldItem>
              <FieldItem label="Gross Weight"><Input className="h-8 text-xs" type="number" value={form.grossWeight} onChange={handle("grossWeight")} data-testid="input-gross-weight" /></FieldItem>
              <FieldItem label="Net Weight"><Input className="h-8 text-xs" type="number" value={form.netWeight} onChange={handle("netWeight")} data-testid="input-net-weight" /></FieldItem>
              <FieldItem label="CBM"><Input className="h-8 text-xs" type="number" value={form.cbm} onChange={handle("cbm")} data-testid="input-cbm" /></FieldItem>
              <FieldItem label="Unit Type">
                <Select value={form.unitType} onValueChange={handleSelect("unitType")}>
                  <SelectTrigger className="h-8 text-xs" data-testid="select-unit-type"><SelectValue /></SelectTrigger>
                  <SelectContent>{["KGS", "MT", "LBS", "Tonnes"].map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}</SelectContent>
                </Select>
              </FieldItem>
            </FormGrid>
            <div className="flex justify-end gap-2 pt-1">
              <Button size="sm" variant="outline" onClick={() => { setShowForm(false); setEditId(null); setForm(emptyForm); }}>Cancel</Button>
              <Button size="sm" className="gap-1.5" onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending} data-testid="button-save-invoice">
                <Save className="w-3.5 h-3.5" />{saveMutation.isPending ? "Saving..." : "Save"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold text-foreground">Invoice Records</h4>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" className="gap-1.5 h-8 text-xs" data-testid="button-excel-upload-invoice">
            <Upload className="w-3 h-3" />Excel Upload
          </Button>
          <Button size="sm" className="gap-1.5 h-8 text-xs" onClick={() => setShowForm(true)} data-testid="button-add-invoice">
            <Plus className="w-3 h-3" />Add Invoice
          </Button>
        </div>
      </div>

      <div className="rounded-md border border-border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="text-xs h-8">Invoice No</TableHead>
              <TableHead className="text-xs h-8">Invoice Date</TableHead>
              <TableHead className="text-xs h-8">SB No</TableHead>
              <TableHead className="text-xs h-8">SB Date</TableHead>
              <TableHead className="text-xs h-8">No. of Pkgs</TableHead>
              <TableHead className="text-xs h-8">Gross Wt</TableHead>
              <TableHead className="text-xs h-8">Net Wt</TableHead>
              <TableHead className="text-xs h-8">CBM</TableHead>
              <TableHead className="text-xs h-8 w-20">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={9} className="text-center text-sm text-muted-foreground py-8">Loading...</TableCell></TableRow>
            ) : invoices.length === 0 ? (
              <TableRow><TableCell colSpan={9} className="text-center text-sm text-muted-foreground py-8">No invoices added yet</TableCell></TableRow>
            ) : invoices.map(inv => (
              <TableRow key={inv.id} data-testid={`invoice-row-${inv.id}`}>
                <TableCell className="text-xs py-2">{inv.invoiceNo}</TableCell>
                <TableCell className="text-xs py-2">{inv.invoiceDate}</TableCell>
                <TableCell className="text-xs py-2">{inv.sbNo || "—"}</TableCell>
                <TableCell className="text-xs py-2">{inv.sbDate || "—"}</TableCell>
                <TableCell className="text-xs py-2">{inv.noOfPackages || "—"}</TableCell>
                <TableCell className="text-xs py-2">{inv.grossWeight || "—"}</TableCell>
                <TableCell className="text-xs py-2">{inv.netWeight || "—"}</TableCell>
                <TableCell className="text-xs py-2">{inv.cbm || "—"}</TableCell>
                <TableCell className="py-2">
                  <div className="flex gap-1">
                    <Button size="icon" variant="ghost" className="w-6 h-6" onClick={() => startEdit(inv)} data-testid={`button-edit-invoice-${inv.id}`}><Pencil className="w-3 h-3" /></Button>
                    <Button size="icon" variant="ghost" className="w-6 h-6 text-destructive" onClick={() => deleteMutation.mutate(inv.id)} data-testid={`button-delete-invoice-${inv.id}`}><Trash2 className="w-3 h-3" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

// ─── TAB 4: CONTAINER DETAILS ────────────────────────────────────────────────

function ContainerTab({ jobId }: { jobId: string | null }) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [editId, setEditId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const emptyForm = {
    containerSize: "20FT", containerNo: "", lineSealNo: "", customSealNo: "",
    fromPlace: "", toPlace: "", transporterName: "", vehicleNo: "", driverMobile: "",
    emptyPickUpDate: "", gateInDate: "", nvocName: "", remarks: "",
  };
  const [form, setForm] = useState(emptyForm);

  const { data: containers = [], isLoading } = useQuery<JobContainer[]>({
    queryKey: ["/api/jobs", jobId, "containers"],
    queryFn: () => fetch(`/api/jobs/${jobId}/containers`).then(r => r.json()),
    enabled: !!jobId,
  });

  const saveMutation = useMutation({
    mutationFn: () => {
      if (editId) return apiRequest("PATCH", `/api/containers/${editId}`, form).then(r => r.json());
      return apiRequest("POST", `/api/jobs/${jobId}/containers`, form).then(r => r.json());
    },
    onSuccess: () => {
      toast({ title: "Saved" });
      qc.invalidateQueries({ queryKey: ["/api/jobs", jobId, "containers"] });
      setForm(emptyForm); setEditId(null); setShowForm(false);
    },
    onError: () => toast({ title: "Error", description: "Could not save.", variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/containers/${id}`).then(r => r.json()),
    onSuccess: () => { toast({ title: "Deleted" }); qc.invalidateQueries({ queryKey: ["/api/jobs", jobId, "containers"] }); },
  });

  const handle = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [key]: e.target.value }));
  const handleSelect = (key: string) => (val: string) => setForm(f => ({ ...f, [key]: val }));

  const startEdit = (c: JobContainer) => {
    setEditId(c.id);
    setForm({ containerSize: c.containerSize || "20FT", containerNo: c.containerNo, lineSealNo: c.lineSealNo || "", customSealNo: c.customSealNo || "", fromPlace: c.fromPlace || "", toPlace: c.toPlace || "", transporterName: c.transporterName || "", vehicleNo: c.vehicleNo || "", driverMobile: c.driverMobile || "", emptyPickUpDate: c.emptyPickUpDate || "", gateInDate: c.gateInDate || "", nvocName: c.nvocName || "", remarks: c.remarks || "" });
    setShowForm(true);
  };

  if (!jobId) return <div className="flex items-center justify-center h-40 text-muted-foreground text-sm">Select or create a job first</div>;

  return (
    <div className="space-y-4">
      {showForm && (
        <Card className="border-primary/20">
          <CardHeader className="py-3 px-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">{editId ? "Edit Container" : "Add Container"}</CardTitle>
              <Button size="icon" variant="ghost" className="w-7 h-7" onClick={() => { setShowForm(false); setEditId(null); setForm(emptyForm); }}><X className="w-3.5 h-3.5" /></Button>
            </div>
          </CardHeader>
          <CardContent className="px-4 pb-4 space-y-3">
            <FormGrid>
              <FieldItem label="Container Size">
                <Select value={form.containerSize} onValueChange={handleSelect("containerSize")}>
                  <SelectTrigger className="h-8 text-xs" data-testid="select-container-size"><SelectValue /></SelectTrigger>
                  <SelectContent>{["20FT", "40FT", "40HC", "45HC", "LCL"].map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}</SelectContent>
                </Select>
              </FieldItem>
              <FieldItem label="Container No"><Input className="h-8 text-xs" value={form.containerNo} onChange={handle("containerNo")} data-testid="input-container-no" /></FieldItem>
              <FieldItem label="Line Seal No"><Input className="h-8 text-xs" value={form.lineSealNo} onChange={handle("lineSealNo")} data-testid="input-line-seal" /></FieldItem>
              <FieldItem label="Custom Seal No"><Input className="h-8 text-xs" value={form.customSealNo} onChange={handle("customSealNo")} data-testid="input-custom-seal" /></FieldItem>
              <FieldItem label="From Place"><Input className="h-8 text-xs" value={form.fromPlace} onChange={handle("fromPlace")} data-testid="input-from-place" /></FieldItem>
              <FieldItem label="To Place"><Input className="h-8 text-xs" value={form.toPlace} onChange={handle("toPlace")} data-testid="input-to-place" /></FieldItem>
              <FieldItem label="Transporter Name"><Input className="h-8 text-xs" value={form.transporterName} onChange={handle("transporterName")} data-testid="input-transporter" /></FieldItem>
              <FieldItem label="Vehicle No"><Input className="h-8 text-xs" value={form.vehicleNo} onChange={handle("vehicleNo")} data-testid="input-vehicle-no" /></FieldItem>
              <FieldItem label="Driver Mobile"><Input className="h-8 text-xs" value={form.driverMobile} onChange={handle("driverMobile")} data-testid="input-driver-mobile" /></FieldItem>
              <FieldItem label="Empty Pick Up Date"><Input className="h-8 text-xs" type="date" value={form.emptyPickUpDate} onChange={handle("emptyPickUpDate")} data-testid="input-empty-pickup" /></FieldItem>
              <FieldItem label="Gate In Date"><Input className="h-8 text-xs" type="date" value={form.gateInDate} onChange={handle("gateInDate")} data-testid="input-gate-in" /></FieldItem>
              <FieldItem label="NVOC Name"><Input className="h-8 text-xs" value={form.nvocName} onChange={handle("nvocName")} data-testid="input-nvoc" /></FieldItem>
            </FormGrid>
            <FieldItem label="Remarks"><Textarea className="text-xs min-h-[50px] resize-none" value={form.remarks} onChange={handle("remarks")} data-testid="textarea-container-remarks" /></FieldItem>
            <div className="flex justify-end gap-2">
              <Button size="sm" variant="outline" onClick={() => { setShowForm(false); setEditId(null); setForm(emptyForm); }}>Cancel</Button>
              <Button size="sm" className="gap-1.5" onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending} data-testid="button-save-container">
                <Save className="w-3.5 h-3.5" />{saveMutation.isPending ? "Saving..." : "Save"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold">Container Records</h4>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" className="gap-1.5 h-8 text-xs" data-testid="button-excel-upload-container"><Upload className="w-3 h-3" />Excel Upload</Button>
          <Button size="sm" className="gap-1.5 h-8 text-xs" onClick={() => setShowForm(true)} data-testid="button-add-container"><Plus className="w-3 h-3" />Add Container</Button>
        </div>
      </div>

      <div className="rounded-md border border-border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="text-xs h-8">Container No</TableHead>
              <TableHead className="text-xs h-8">Container Type</TableHead>
              <TableHead className="text-xs h-8">Line Seal No</TableHead>
              <TableHead className="text-xs h-8">From Place</TableHead>
              <TableHead className="text-xs h-8">To Place</TableHead>
              <TableHead className="text-xs h-8">Vehicle No</TableHead>
              <TableHead className="text-xs h-8 w-20">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={7} className="text-center text-sm text-muted-foreground py-8">Loading...</TableCell></TableRow>
            ) : containers.length === 0 ? (
              <TableRow><TableCell colSpan={7} className="text-center text-sm text-muted-foreground py-8">No containers added yet</TableCell></TableRow>
            ) : containers.map(c => (
              <TableRow key={c.id} data-testid={`container-row-${c.id}`}>
                <TableCell className="text-xs py-2 font-mono">{c.containerNo}</TableCell>
                <TableCell className="text-xs py-2">{c.containerSize || "—"}</TableCell>
                <TableCell className="text-xs py-2">{c.lineSealNo || "—"}</TableCell>
                <TableCell className="text-xs py-2">{c.fromPlace || "—"}</TableCell>
                <TableCell className="text-xs py-2">{c.toPlace || "—"}</TableCell>
                <TableCell className="text-xs py-2">{c.vehicleNo || "—"}</TableCell>
                <TableCell className="py-2">
                  <div className="flex gap-1">
                    <Button size="icon" variant="ghost" className="w-6 h-6" onClick={() => startEdit(c)} data-testid={`button-edit-container-${c.id}`}><Pencil className="w-3 h-3" /></Button>
                    <Button size="icon" variant="ghost" className="w-6 h-6 text-destructive" onClick={() => deleteMutation.mutate(c.id)} data-testid={`button-delete-container-${c.id}`}><Trash2 className="w-3 h-3" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

// ─── TAB 5: VESSEL DETAILS ───────────────────────────────────────────────────

function VesselTab({ jobId }: { jobId: string | null }) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const { data: vessel } = useQuery<JobVessel>({
    queryKey: ["/api/jobs", jobId, "vessels"],
    queryFn: () => fetch(`/api/jobs/${jobId}/vessels`).then(r => r.json()),
    enabled: !!jobId,
  });

  const [form, setForm] = useState({ pol: "", pod: "", vesselName: "", voyageNo: "", etd: "", eta: "", rotNo: "", viaNo: "" });

  useEffect(() => {
    if (vessel) setForm({ pol: vessel.pol || "", pod: vessel.pod || "", vesselName: vessel.vesselName || "", voyageNo: vessel.voyageNo || "", etd: vessel.etd || "", eta: vessel.eta || "", rotNo: vessel.rotNo || "", viaNo: vessel.viaNo || "" });
  }, [vessel]);

  const handle = (key: string) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, [key]: e.target.value }));

  const saveMutation = useMutation({
    mutationFn: () => apiRequest("POST", `/api/jobs/${jobId}/vessels`, form).then(r => r.json()),
    onSuccess: () => { toast({ title: "Saved" }); qc.invalidateQueries({ queryKey: ["/api/jobs", jobId, "vessels"] }); },
    onError: () => toast({ title: "Error", description: "Could not save.", variant: "destructive" }),
  });

  if (!jobId) return <div className="flex items-center justify-center h-40 text-muted-foreground text-sm">Select or create a job first</div>;

  return (
    <div className="space-y-4">
      <FormGrid>
        <FieldItem label="POL"><Input className="h-8 text-xs" value={form.pol} onChange={handle("pol")} placeholder="Port of Loading" data-testid="input-vessel-pol" /></FieldItem>
        <FieldItem label="POD"><Input className="h-8 text-xs" value={form.pod} onChange={handle("pod")} placeholder="Port of Discharge" data-testid="input-vessel-pod" /></FieldItem>
        <FieldItem label="Vessel Name"><Input className="h-8 text-xs" value={form.vesselName} onChange={handle("vesselName")} placeholder="Vessel name" data-testid="input-vessel-name" /></FieldItem>
        <FieldItem label="Voyage No"><Input className="h-8 text-xs" value={form.voyageNo} onChange={handle("voyageNo")} placeholder="Voyage number" data-testid="input-voyage-no" /></FieldItem>
        <FieldItem label="ETD"><Input className="h-8 text-xs" type="date" value={form.etd} onChange={handle("etd")} data-testid="input-etd" /></FieldItem>
        <FieldItem label="ETA"><Input className="h-8 text-xs" type="date" value={form.eta} onChange={handle("eta")} data-testid="input-eta" /></FieldItem>
        <FieldItem label="ROT No"><Input className="h-8 text-xs" value={form.rotNo} onChange={handle("rotNo")} placeholder="ROT no" data-testid="input-rot-no" /></FieldItem>
        <FieldItem label="Via No"><Input className="h-8 text-xs" value={form.viaNo} onChange={handle("viaNo")} placeholder="Via no" data-testid="input-via-no" /></FieldItem>
      </FormGrid>
      <div className="flex justify-end gap-2 pt-2">
        <Button size="sm" variant="outline" className="gap-1.5" onClick={() => setForm({ pol: "", pod: "", vesselName: "", voyageNo: "", etd: "", eta: "", rotNo: "", viaNo: "" })} data-testid="button-clear-vessel">
          <X className="w-3.5 h-3.5" />Clear
        </Button>
        <Button size="sm" className="gap-1.5" onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending} data-testid="button-save-vessel">
          <Save className="w-3.5 h-3.5" />{saveMutation.isPending ? "Saving..." : "Save"}
        </Button>
      </div>
    </div>
  );
}

// ─── TAB 6: COST ESTIMATE ────────────────────────────────────────────────────

function CostEstimateTab({ jobId }: { jobId: string | null }) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const { data: estimate } = useQuery<JobCostEstimate>({
    queryKey: ["/api/jobs", jobId, "cost-estimate"],
    queryFn: () => fetch(`/api/jobs/${jobId}/cost-estimate`).then(r => r.json()),
    enabled: !!jobId,
  });

  const [form, setForm] = useState({ salesAmount: "", purchaseAmount: "" });
  const margin = (parseFloat(form.salesAmount || "0") - parseFloat(form.purchaseAmount || "0")).toFixed(2);

  useEffect(() => {
    if (estimate) setForm({ salesAmount: estimate.salesAmount || "", purchaseAmount: estimate.purchaseAmount || "" });
  }, [estimate]);

  const handle = (key: string) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, [key]: e.target.value }));

  const saveMutation = useMutation({
    mutationFn: () => apiRequest("POST", `/api/jobs/${jobId}/cost-estimate`, { ...form, margin }).then(r => r.json()),
    onSuccess: () => { toast({ title: "Saved" }); qc.invalidateQueries({ queryKey: ["/api/jobs", jobId, "cost-estimate"] }); },
    onError: () => toast({ title: "Error", description: "Could not save.", variant: "destructive" }),
  });

  if (!jobId) return <div className="flex items-center justify-center h-40 text-muted-foreground text-sm">Select or create a job first</div>;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="py-3 px-4"><CardTitle className="text-sm flex items-center gap-2"><DollarSign className="w-4 h-4 text-green-500" />Sales Details</CardTitle></CardHeader>
          <CardContent className="px-4 pb-4">
            <FieldItem label="Sales Amount (INR)">
              <Input className="h-9" type="number" value={form.salesAmount} onChange={handle("salesAmount")} placeholder="0.00" data-testid="input-sales-amount" />
            </FieldItem>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="py-3 px-4"><CardTitle className="text-sm flex items-center gap-2"><DollarSign className="w-4 h-4 text-red-500" />Purchase Details</CardTitle></CardHeader>
          <CardContent className="px-4 pb-4">
            <FieldItem label="Purchase Amount (INR)">
              <Input className="h-9" type="number" value={form.purchaseAmount} onChange={handle("purchaseAmount")} placeholder="0.00" data-testid="input-purchase-amount" />
            </FieldItem>
          </CardContent>
        </Card>
      </div>
      <Card className={`border-2 ${parseFloat(margin) >= 0 ? "border-green-200 dark:border-green-800" : "border-red-200 dark:border-red-800"}`}>
        <CardContent className="px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Margin</p>
              <p className={`text-2xl font-bold ${parseFloat(margin) >= 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}>
                ₹{parseFloat(margin).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
              </p>
            </div>
            {parseFloat(form.salesAmount || "0") > 0 && (
              <div className="text-right">
                <p className="text-xs text-muted-foreground">Margin %</p>
                <p className={`text-lg font-bold ${parseFloat(margin) >= 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}>
                  {((parseFloat(margin) / parseFloat(form.salesAmount || "1")) * 100).toFixed(1)}%
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
      <div className="flex justify-end gap-2">
        <Button size="sm" variant="outline" className="gap-1.5" data-testid="button-cost-report"><FileText className="w-3.5 h-3.5" />Report</Button>
        <Button size="sm" className="gap-1.5" onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending} data-testid="button-save-cost-estimate">
          <Save className="w-3.5 h-3.5" />{saveMutation.isPending ? "Saving..." : "Save"}
        </Button>
      </div>
    </div>
  );
}

// ─── TAB 7: MAIL ─────────────────────────────────────────────────────────────

function MailTab({ jobId }: { jobId: string | null }) {
  const { toast } = useToast();
  const [form, setForm] = useState({ mailOption: "Pre-Alert", subject: "", toMail: "", ccMail: "", mailBody: "" });
  const handle = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm(f => ({ ...f, [key]: e.target.value }));
  const handleSelect = (key: string) => (val: string) => setForm(f => ({ ...f, [key]: val }));

  if (!jobId) return <div className="flex items-center justify-center h-40 text-muted-foreground text-sm">Select or create a job first</div>;

  return (
    <div className="space-y-4 max-w-2xl">
      <FieldItem label="Mail Option">
        <Select value={form.mailOption} onValueChange={handleSelect("mailOption")}>
          <SelectTrigger className="h-9" data-testid="select-mail-option"><SelectValue /></SelectTrigger>
          <SelectContent>
            {["Pre-Alert", "Booking Confirmation", "BL Draft", "BL Final", "Arrival Notice", "Custom"].map(v => (
              <SelectItem key={v} value={v}>{v}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FieldItem>
      <FieldItem label="Subject">
        <Input className="h-9" value={form.subject} onChange={handle("subject")} placeholder="Email subject" data-testid="input-mail-subject" />
      </FieldItem>
      <FieldItem label="To Mail">
        <Input className="h-9" type="email" value={form.toMail} onChange={handle("toMail")} placeholder="recipient@example.com" data-testid="input-mail-to" />
      </FieldItem>
      <FieldItem label="CC Mail">
        <Input className="h-9" type="email" value={form.ccMail} onChange={handle("ccMail")} placeholder="cc@example.com" data-testid="input-mail-cc" />
      </FieldItem>
      <FieldItem label="Mail Body">
        <Textarea className="min-h-[160px] resize-none text-sm" value={form.mailBody} onChange={handle("mailBody")} placeholder="Compose your email..." data-testid="textarea-mail-body" />
      </FieldItem>
      <Button className="gap-2" onClick={() => toast({ title: "Mail Generated", description: "Email prepared for sending." })} data-testid="button-generate-mail">
        <Mail className="w-4 h-4" />Generate Mail
      </Button>
    </div>
  );
}

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────

export default function SeaJobBookingPage() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const qc = useQueryClient();
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [activeTab, setActiveTab] = useState("general");
  const [showNewJobDialog, setShowNewJobDialog] = useState(false);
  const [newJobForm, setNewJobForm] = useState({ clientName: "" });

  useEffect(() => {
    if (!isAuthenticated()) navigate("/login");
  }, [navigate]);

  const { data: jobs = [], isLoading } = useQuery<Job[]>({
    queryKey: ["/api/jobs", { module: "export-sea" }],
    queryFn: () => fetch("/api/jobs?module=export-sea").then(r => r.json()),
  });

  const createJobMutation = useMutation({
    mutationFn: async (data: any) => {
      const jobDate = new Date().toISOString().split("T")[0];
      const jobNo = `EXP-SEA-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`;
      return apiRequest("POST", "/api/jobs", { ...data, jobNo, jobDate, module: "export-sea", status: "Pending", jobType: "Export" }).then(r => r.json());
    },
    onSuccess: (job) => {
      toast({ title: "Job Created", description: `Job ${job.jobNo} created successfully.` });
      qc.invalidateQueries({ queryKey: ["/api/jobs"] });
      setSelectedJob(job);
      setShowNewJobDialog(false);
    },
    onError: () => toast({ title: "Error", description: "Could not create job.", variant: "destructive" }),
  });

  const saveGeneralMutation = useMutation({
    mutationFn: (data: any) => {
      if (!selectedJob) return Promise.reject("No job selected");
      return apiRequest("PATCH", `/api/jobs/${selectedJob.id}`, data).then(r => r.json());
    },
    onSuccess: (job) => {
      toast({ title: "Saved", description: "General info updated." });
      setSelectedJob(job);
      qc.invalidateQueries({ queryKey: ["/api/jobs"] });
    },
    onError: () => toast({ title: "Error", description: "Could not save.", variant: "destructive" }),
  });

  const deleteJobMutation = useMutation({
    mutationFn: () => apiRequest("DELETE", `/api/jobs/${selectedJob?.id}`).then(r => r.json()),
    onSuccess: () => {
      toast({ title: "Deleted" });
      setSelectedJob(null);
      qc.invalidateQueries({ queryKey: ["/api/jobs"] });
    },
  });

  const tabs = [
    { value: "general", label: "General", icon: FileText },
    { value: "operations", label: "Operation Details", icon: Settings2 },
    { value: "invoices", label: "Invoice Details", icon: DollarSign },
    { value: "containers", label: "Container Details", icon: Package },
    { value: "vessels", label: "Vessel Details", icon: Ship },
    { value: "cost-estimate", label: "Cost Estimate", icon: Calculator },
    { value: "mail", label: "Mail", icon: Mail },
  ];

  return (
    <div className="flex h-full overflow-hidden">
      {/* Left Panel - Job List */}
      <div className="w-64 shrink-0 border-r border-border flex flex-col bg-card">
        <div className="flex items-center justify-between px-3 py-3 border-b border-border">
          <div>
            <h2 className="text-sm font-semibold text-foreground">Sea Export Jobs</h2>
            <p className="text-xs text-muted-foreground">{jobs.length} records</p>
          </div>
          <Button size="icon" className="w-7 h-7" onClick={() => setShowNewJobDialog(true)} data-testid="button-new-job">
            <Plus className="w-3.5 h-3.5" />
          </Button>
        </div>
        <div className="flex-1 overflow-auto">
          <JobList jobs={jobs} onSelect={setSelectedJob} selectedJobId={selectedJob?.id} isLoading={isLoading} />
        </div>
      </div>

      {/* Right Panel - Job Details */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {selectedJob ? (
          <>
            {/* Job Header */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-border bg-card shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Ship className="w-4.5 h-4.5 text-primary" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-bold text-foreground">{selectedJob.jobNo}</h2>
                    <span className={`inline-flex px-2 py-0.5 rounded-md text-xs font-medium ${statusColors[selectedJob.status]}`}>
                      {selectedJob.status}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">{selectedJob.clientName || "No client"} · {selectedJob.jobDate}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" className="gap-1.5 h-8 text-xs text-destructive border-destructive/30" onClick={() => deleteJobMutation.mutate()} data-testid="button-delete-job">
                  <Trash2 className="w-3 h-3" />Delete
                </Button>
              </div>
            </div>

            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden">
              <div className="border-b border-border bg-card shrink-0 px-4">
                <TabsList className="h-9 bg-transparent gap-1 p-0 w-auto">
                  {tabs.map(tab => (
                    <TabsTrigger
                      key={tab.value}
                      value={tab.value}
                      className="h-9 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary px-3 text-xs gap-1.5"
                      data-testid={`tab-${tab.value}`}
                    >
                      <tab.icon className="w-3.5 h-3.5" />
                      <span className="hidden sm:block">{tab.label}</span>
                    </TabsTrigger>
                  ))}
                </TabsList>
              </div>

              <div className="flex-1 overflow-auto">
                <TabsContent value="general" className="p-5 mt-0">
                  <GeneralTab job={selectedJob} onSave={saveGeneralMutation.mutate} />
                </TabsContent>
                <TabsContent value="operations" className="p-5 mt-0">
                  <OperationTab jobId={selectedJob?.id ?? null} />
                </TabsContent>
                <TabsContent value="invoices" className="p-5 mt-0">
                  <InvoiceTab jobId={selectedJob?.id ?? null} />
                </TabsContent>
                <TabsContent value="containers" className="p-5 mt-0">
                  <ContainerTab jobId={selectedJob?.id ?? null} />
                </TabsContent>
                <TabsContent value="vessels" className="p-5 mt-0">
                  <VesselTab jobId={selectedJob?.id ?? null} />
                </TabsContent>
                <TabsContent value="cost-estimate" className="p-5 mt-0">
                  <CostEstimateTab jobId={selectedJob?.id ?? null} />
                </TabsContent>
                <TabsContent value="mail" className="p-5 mt-0">
                  <MailTab jobId={selectedJob?.id ?? null} />
                </TabsContent>
              </div>
            </Tabs>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <div className="w-16 h-16 rounded-2xl bg-muted/60 flex items-center justify-center mb-4">
              <Ship className="w-8 h-8 text-muted-foreground/40" />
            </div>
            <h3 className="text-base font-semibold text-foreground mb-1">No Job Selected</h3>
            <p className="text-sm text-muted-foreground mb-4">Select a job from the list or create a new one</p>
            <Button onClick={() => setShowNewJobDialog(true)} className="gap-2" data-testid="button-create-first-job">
              <Plus className="w-4 h-4" />Create New Job
            </Button>
          </div>
        )}
      </div>

      {/* New Job Dialog */}
      <Dialog open={showNewJobDialog} onOpenChange={setShowNewJobDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Create New Sea Export Job</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <FieldItem label="Client Name">
              <Input
                value={newJobForm.clientName}
                onChange={e => setNewJobForm(f => ({ ...f, clientName: e.target.value }))}
                placeholder="Client company name"
                data-testid="input-new-job-client"
              />
            </FieldItem>
            <p className="text-xs text-muted-foreground">Job number will be auto-generated. You can fill in all other details after creation.</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowNewJobDialog(false)}>Cancel</Button>
            <Button onClick={() => createJobMutation.mutate(newJobForm)} disabled={createJobMutation.isPending} data-testid="button-confirm-create-job">
              {createJobMutation.isPending ? "Creating..." : "Create Job"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// needed for cost estimate
function Calculator({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect width="16" height="20" x="4" y="2" rx="2" /><line x1="8" x2="16" y1="6" y2="6" /><line x1="16" x2="16" y1="14" y2="14" /><path d="M16 10h.01" /><path d="M12 10h.01" /><path d="M8 10h.01" /><path d="M12 14h.01" /><path d="M8 14h.01" /><path d="M12 18h.01" /><path d="M8 18h.01" />
    </svg>
  );
}
