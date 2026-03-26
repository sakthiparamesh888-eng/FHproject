import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { loginSchema, insertBranchSchema, insertFinancialYearSchema, insertCustomerSchema, insertPortSchema, insertCarrierSchema, insertContainerTypeSchema, insertCurrencySchema, insertJobSchema, insertJobOperationSchema, insertJobInvoiceSchema, insertJobContainerSchema, insertJobVesselSchema, insertJobCostEstimateSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {

  // Auth
  app.post("/api/auth/login", async (req, res) => {
    try {
      const data = loginSchema.parse(req.body);
      const user = await storage.getUserByUsername(data.username);
      if (!user || user.password !== data.password) {
        return res.status(401).json({ message: "Invalid username or password" });
      }
      const { password, ...safeUser } = user;
      res.json({ user: safeUser, message: "Login successful" });
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  });

  app.post("/api/auth/register", async (req, res) => {
    try {
      const { username, password, fullName, role } = req.body;
      if (!username || !password) return res.status(400).json({ message: "Username and password required" });
      const existing = await storage.getUserByUsername(username);
      if (existing) return res.status(409).json({ message: "Username already exists" });
      const user = await storage.createUser({ username, password, fullName: fullName || username, role: role || "user" });
      const { password: _, ...safeUser } = user;
      res.json({ user: safeUser, message: "Registration successful" });
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  });

  app.post("/api/auth/forgot-password", async (req, res) => {
    res.json({ message: "Password reset link sent to your email" });
  });

  // Branches
  app.get("/api/branches", async (_req, res) => {
    const data = await storage.getBranches();
    res.json(data);
  });

  app.post("/api/branches", async (req, res) => {
    try {
      const data = insertBranchSchema.parse(req.body);
      const created = await storage.createBranch(data);
      res.json(created);
    } catch (e: any) { res.status(400).json({ message: e.message }); }
  });

  // Financial Years
  app.get("/api/financial-years", async (_req, res) => {
    const data = await storage.getFinancialYears();
    res.json(data);
  });

  app.post("/api/financial-years", async (req, res) => {
    try {
      const data = insertFinancialYearSchema.parse(req.body);
      const created = await storage.createFinancialYear(data);
      res.json(created);
    } catch (e: any) { res.status(400).json({ message: e.message }); }
  });

  // Customers / Vendors
  app.get("/api/customers", async (_req, res) => {
    const data = await storage.getCustomers();
    res.json(data);
  });

  app.get("/api/customers/:id", async (req, res) => {
    const data = await storage.getCustomer(req.params.id);
    if (!data) return res.status(404).json({ message: "Not found" });
    res.json(data);
  });

  app.post("/api/customers", async (req, res) => {
    try {
      const data = insertCustomerSchema.parse(req.body);
      const created = await storage.createCustomer(data);
      res.json(created);
    } catch (e: any) { res.status(400).json({ message: e.message }); }
  });

  app.patch("/api/customers/:id", async (req, res) => {
    try {
      const updated = await storage.updateCustomer(req.params.id, req.body);
      res.json(updated);
    } catch (e: any) { res.status(400).json({ message: e.message }); }
  });

  app.delete("/api/customers/:id", async (req, res) => {
    await storage.deleteCustomer(req.params.id);
    res.json({ message: "Deleted" });
  });

  // Ports
  app.get("/api/ports", async (_req, res) => {
    res.json(await storage.getPorts());
  });

  app.post("/api/ports", async (req, res) => {
    try {
      const data = insertPortSchema.parse(req.body);
      res.json(await storage.createPort(data));
    } catch (e: any) { res.status(400).json({ message: e.message }); }
  });

  // Carriers
  app.get("/api/carriers", async (_req, res) => {
    res.json(await storage.getCarriers());
  });

  app.post("/api/carriers", async (req, res) => {
    try {
      const data = insertCarrierSchema.parse(req.body);
      res.json(await storage.createCarrier(data));
    } catch (e: any) { res.status(400).json({ message: e.message }); }
  });

  // Container Types
  app.get("/api/container-types", async (_req, res) => {
    res.json(await storage.getContainerTypes());
  });

  app.post("/api/container-types", async (req, res) => {
    try {
      const data = insertContainerTypeSchema.parse(req.body);
      res.json(await storage.createContainerType(data));
    } catch (e: any) { res.status(400).json({ message: e.message }); }
  });

  // Currencies
  app.get("/api/currencies", async (_req, res) => {
    res.json(await storage.getCurrencies());
  });

  app.post("/api/currencies", async (req, res) => {
    try {
      const data = insertCurrencySchema.parse(req.body);
      res.json(await storage.createCurrency(data));
    } catch (e: any) { res.status(400).json({ message: e.message }); }
  });

  // Jobs
  app.get("/api/jobs", async (req, res) => {
    const module = req.query.module as string | undefined;
    res.json(await storage.getJobs(module));
  });

  app.get("/api/jobs/stats", async (_req, res) => {
    res.json(await storage.getJobStats());
  });

  app.get("/api/jobs/:id", async (req, res) => {
    const job = await storage.getJob(req.params.id);
    if (!job) return res.status(404).json({ message: "Not found" });
    res.json(job);
  });

  app.post("/api/jobs", async (req, res) => {
    try {
      const data = insertJobSchema.parse(req.body);
      res.json(await storage.createJob(data));
    } catch (e: any) { res.status(400).json({ message: e.message }); }
  });

  app.patch("/api/jobs/:id", async (req, res) => {
    try {
      res.json(await storage.updateJob(req.params.id, req.body));
    } catch (e: any) { res.status(400).json({ message: e.message }); }
  });

  app.delete("/api/jobs/:id", async (req, res) => {
    await storage.deleteJob(req.params.id);
    res.json({ message: "Deleted" });
  });

  // Job Operations
  app.get("/api/jobs/:jobId/operations", async (req, res) => {
    res.json(await storage.getJobOperation(req.params.jobId));
  });

  app.post("/api/jobs/:jobId/operations", async (req, res) => {
    try {
      const data = insertJobOperationSchema.parse({ ...req.body, jobId: req.params.jobId });
      res.json(await storage.upsertJobOperation(data));
    } catch (e: any) { res.status(400).json({ message: e.message }); }
  });

  // Job Invoices
  app.get("/api/jobs/:jobId/invoices", async (req, res) => {
    res.json(await storage.getJobInvoices(req.params.jobId));
  });

  app.post("/api/jobs/:jobId/invoices", async (req, res) => {
    try {
      const data = insertJobInvoiceSchema.parse({ ...req.body, jobId: req.params.jobId });
      res.json(await storage.createJobInvoice(data));
    } catch (e: any) { res.status(400).json({ message: e.message }); }
  });

  app.patch("/api/invoices/:id", async (req, res) => {
    try {
      res.json(await storage.updateJobInvoice(req.params.id, req.body));
    } catch (e: any) { res.status(400).json({ message: e.message }); }
  });

  app.delete("/api/invoices/:id", async (req, res) => {
    await storage.deleteJobInvoice(req.params.id);
    res.json({ message: "Deleted" });
  });

  // Job Containers
  app.get("/api/jobs/:jobId/containers", async (req, res) => {
    res.json(await storage.getJobContainers(req.params.jobId));
  });

  app.post("/api/jobs/:jobId/containers", async (req, res) => {
    try {
      const data = insertJobContainerSchema.parse({ ...req.body, jobId: req.params.jobId });
      res.json(await storage.createJobContainer(data));
    } catch (e: any) { res.status(400).json({ message: e.message }); }
  });

  app.patch("/api/containers/:id", async (req, res) => {
    try {
      res.json(await storage.updateJobContainer(req.params.id, req.body));
    } catch (e: any) { res.status(400).json({ message: e.message }); }
  });

  app.delete("/api/containers/:id", async (req, res) => {
    await storage.deleteJobContainer(req.params.id);
    res.json({ message: "Deleted" });
  });

  // Job Vessels
  app.get("/api/jobs/:jobId/vessels", async (req, res) => {
    res.json(await storage.getJobVessel(req.params.jobId));
  });

  app.post("/api/jobs/:jobId/vessels", async (req, res) => {
    try {
      const data = insertJobVesselSchema.parse({ ...req.body, jobId: req.params.jobId });
      res.json(await storage.upsertJobVessel(data));
    } catch (e: any) { res.status(400).json({ message: e.message }); }
  });

  // Job Cost Estimates
  app.get("/api/jobs/:jobId/cost-estimate", async (req, res) => {
    res.json(await storage.getJobCostEstimate(req.params.jobId));
  });

  app.post("/api/jobs/:jobId/cost-estimate", async (req, res) => {
    try {
      const data = insertJobCostEstimateSchema.parse({ ...req.body, jobId: req.params.jobId });
      res.json(await storage.upsertJobCostEstimate(data));
    } catch (e: any) { res.status(400).json({ message: e.message }); }
  });

  return httpServer;
}
