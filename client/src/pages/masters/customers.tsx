import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Pencil, Trash2, Search, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isAuthenticated } from "@/lib/auth";
import type { Customer } from "@shared/schema";

const emptyForm = {
  name: "", code: "", address: "", city: "", phone: "", email: "", gst: "", pan: "", type: "customer",
};

export default function CustomersPage() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [showDialog, setShowDialog] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => { if (!isAuthenticated()) navigate("/login"); }, [navigate]);

  const { data: customers = [], isLoading } = useQuery<Customer[]>({ queryKey: ["/api/customers"] });

  const filtered = customers.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    (c.email || "").toLowerCase().includes(search.toLowerCase())
  );

  const saveMutation = useMutation({
    mutationFn: () => {
      if (editId) return apiRequest("PATCH", `/api/customers/${editId}`, form).then(r => r.json());
      return apiRequest("POST", "/api/customers", form).then(r => r.json());
    },
    onSuccess: () => {
      toast({ title: editId ? "Updated" : "Created", description: "Customer saved." });
      qc.invalidateQueries({ queryKey: ["/api/customers"] });
      setShowDialog(false); setEditId(null); setForm(emptyForm);
    },
    onError: () => toast({ title: "Error", variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/customers/${id}`).then(r => r.json()),
    onSuccess: () => { toast({ title: "Deleted" }); qc.invalidateQueries({ queryKey: ["/api/customers"] }); },
  });

  const startEdit = (c: Customer) => {
    setEditId(c.id);
    setForm({ name: c.name, code: c.code || "", address: c.address || "", city: c.city || "", phone: c.phone || "", email: c.email || "", gst: c.gst || "", pan: c.pan || "", type: c.type || "customer" });
    setShowDialog(true);
  };

  const handle = (key: string) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, [key]: e.target.value }));
  const handleSelect = (key: string) => (val: string) => setForm(f => ({ ...f, [key]: val }));

  return (
    <div className="flex flex-col h-full overflow-auto">
      <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-card">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center"><Users className="w-4 h-4 text-primary" /></div>
          <div>
            <h1 className="text-lg font-bold">Customers & Vendors</h1>
            <p className="text-xs text-muted-foreground">{customers.length} records</p>
          </div>
        </div>
        <Button size="sm" className="gap-1.5" onClick={() => setShowDialog(true)} data-testid="button-add-customer"><Plus className="w-4 h-4" />Add Customer</Button>
      </div>

      <div className="p-6 space-y-4">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search customers..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} data-testid="input-search-customer" />
        </div>

        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead className="text-xs">Name</TableHead>
                  <TableHead className="text-xs">Code</TableHead>
                  <TableHead className="text-xs">Type</TableHead>
                  <TableHead className="text-xs">City</TableHead>
                  <TableHead className="text-xs">Phone</TableHead>
                  <TableHead className="text-xs">Email</TableHead>
                  <TableHead className="text-xs">GST</TableHead>
                  <TableHead className="text-xs w-20">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  [...Array(5)].map((_, i) => (
                    <TableRow key={i}><TableCell colSpan={8}><Skeleton className="h-8 w-full" /></TableCell></TableRow>
                  ))
                ) : filtered.length === 0 ? (
                  <TableRow><TableCell colSpan={8} className="text-center text-sm text-muted-foreground py-12">No customers found</TableCell></TableRow>
                ) : filtered.map(c => (
                  <TableRow key={c.id} data-testid={`customer-row-${c.id}`}>
                    <TableCell className="text-xs font-medium py-2">{c.name}</TableCell>
                    <TableCell className="text-xs py-2">{c.code || "—"}</TableCell>
                    <TableCell className="py-2">
                      <Badge variant={c.type === "vendor" ? "secondary" : "outline"} className="text-xs">{c.type}</Badge>
                    </TableCell>
                    <TableCell className="text-xs py-2">{c.city || "—"}</TableCell>
                    <TableCell className="text-xs py-2">{c.phone || "—"}</TableCell>
                    <TableCell className="text-xs py-2">{c.email || "—"}</TableCell>
                    <TableCell className="text-xs py-2 font-mono">{c.gst || "—"}</TableCell>
                    <TableCell className="py-2">
                      <div className="flex gap-1">
                        <Button size="icon" variant="ghost" className="w-6 h-6" onClick={() => startEdit(c)} data-testid={`button-edit-customer-${c.id}`}><Pencil className="w-3 h-3" /></Button>
                        <Button size="icon" variant="ghost" className="w-6 h-6 text-destructive" onClick={() => deleteMutation.mutate(c.id)} data-testid={`button-delete-customer-${c.id}`}><Trash2 className="w-3 h-3" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <Dialog open={showDialog} onOpenChange={open => { setShowDialog(open); if (!open) { setEditId(null); setForm(emptyForm); } }}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader><DialogTitle>{editId ? "Edit Customer" : "Add Customer"}</DialogTitle></DialogHeader>
          <div className="grid grid-cols-2 gap-3 py-2">
            {[
              { label: "Name*", key: "name", colSpan: 2 },
              { label: "Code", key: "code" },
              { label: "City", key: "city" },
              { label: "Phone", key: "phone" },
              { label: "Email", key: "email" },
              { label: "GST No", key: "gst" },
              { label: "PAN No", key: "pan" },
            ].map(({ label, key, colSpan }) => (
              <div key={key} className={colSpan === 2 ? "col-span-2" : ""}>
                <Label className="text-xs text-muted-foreground">{label}</Label>
                <Input className="h-8 mt-1 text-xs" value={(form as any)[key]} onChange={handle(key)} data-testid={`input-customer-${key}`} />
              </div>
            ))}
            <div className="col-span-2">
              <Label className="text-xs text-muted-foreground">Address</Label>
              <Input className="h-8 mt-1 text-xs" value={form.address} onChange={handle("address")} data-testid="input-customer-address" />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Type</Label>
              <Select value={form.type} onValueChange={handleSelect("type")}>
                <SelectTrigger className="h-8 mt-1 text-xs" data-testid="select-customer-type"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["customer", "vendor", "agent", "carrier", "transporter"].map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowDialog(false); setEditId(null); setForm(emptyForm); }}>Cancel</Button>
            <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending} data-testid="button-save-customer">
              {saveMutation.isPending ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
