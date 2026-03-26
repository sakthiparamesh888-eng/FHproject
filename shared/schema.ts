import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, boolean, timestamp, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  fullName: text("full_name").notNull().default(""),
  role: text("role").notNull().default("user"),
  branchId: varchar("branch_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const branches = pgTable("branches", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  code: text("code").notNull(),
  address: text("address"),
  city: text("city"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const financialYears = pgTable("financial_years", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  year: text("year").notNull(),
  startDate: date("start_date"),
  endDate: date("end_date"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const customers = pgTable("customers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  code: text("code"),
  address: text("address"),
  city: text("city"),
  phone: text("phone"),
  email: text("email"),
  gst: text("gst"),
  pan: text("pan"),
  type: text("type").notNull().default("customer"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const ports = pgTable("ports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  code: text("code").notNull(),
  country: text("country"),
  type: text("type").default("sea"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const carriers = pgTable("carriers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  code: text("code"),
  type: text("type").default("sea"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const containerTypes = pgTable("container_types", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  size: text("size").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const currencies = pgTable("currencies", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  code: text("code").notNull(),
  symbol: text("symbol"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const jobs = pgTable("jobs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  jobNo: text("job_no").notNull().unique(),
  jobDate: date("job_date").notNull(),
  jobType: text("job_type").notNull().default("Export"),
  shipmentType: text("shipment_type"),
  status: text("status").notNull().default("Pending"),
  clientName: text("client_name"),
  clientId: varchar("client_id"),
  shipperName: text("shipper_name"),
  consigneeName: text("consignee_name"),
  pol: text("pol"),
  pod: text("pod"),
  fpod: text("fpod"),
  clearancePlace: text("clearance_place"),
  itemDescription: text("item_description"),
  commodityType: text("commodity_type"),
  cfsName: text("cfs_name"),
  chaName: text("cha_name"),
  coLoaderName: text("co_loader_name"),
  forwarderName: text("forwarder_name"),
  overseasAgentName: text("overseas_agent_name"),
  carrierName: text("carrier_name"),
  emptyYardName: text("empty_yard_name"),
  shipmentNo: text("shipment_no"),
  totalDaysTransit: integer("total_days_transit"),
  freeDays: integer("free_days"),
  salesPersonName: text("sales_person_name"),
  containerBookingNo: text("container_booking_no"),
  remark: text("remark"),
  blNo: text("bl_no"),
  blDate: date("bl_date"),
  branchId: varchar("branch_id"),
  financialYearId: varchar("financial_year_id"),
  module: text("module").notNull().default("export-sea"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const jobOperations = pgTable("job_operations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  jobId: varchar("job_id").notNull(),
  assessment: text("assessment"),
  stuffing: text("stuffing"),
  transshipment: text("transshipment"),
  open: text("open"),
  customSeal: text("custom_seal"),
  cartedDate: date("carted_date"),
  examinedDate: date("examined_date"),
  leoDate: date("leo_date"),
  handoverDate: date("handover_date"),
  vgmUpdatedDate: date("vgm_updated_date"),
  form13UpdatedDate: date("form13_updated_date"),
  gateInDate: date("gate_in_date"),
  onBoardDate: date("on_board_date"),
  departureDate: date("departure_date"),
  preAlertDate: date("pre_alert_date"),
  deliveryDate: date("delivery_date"),
  stuffingReportDate: date("stuffing_report_date"),
  allowedForShipment: boolean("allowed_for_shipment").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const jobInvoices = pgTable("job_invoices", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  jobId: varchar("job_id").notNull(),
  invoiceNo: text("invoice_no").notNull(),
  invoiceDate: date("invoice_date"),
  invoiceValue: decimal("invoice_value", { precision: 15, scale: 2 }),
  currency: text("currency"),
  exRate: decimal("ex_rate", { precision: 10, scale: 4 }),
  terms: text("terms"),
  fobValue: decimal("fob_value", { precision: 15, scale: 2 }),
  sbNo: text("sb_no"),
  sbDate: date("sb_date"),
  noOfPackages: integer("no_of_packages"),
  typeOfPackages: text("type_of_packages"),
  grossWeight: decimal("gross_weight", { precision: 10, scale: 3 }),
  netWeight: decimal("net_weight", { precision: 10, scale: 3 }),
  cbm: decimal("cbm", { precision: 10, scale: 3 }),
  unitType: text("unit_type"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const jobContainers = pgTable("job_containers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  jobId: varchar("job_id").notNull(),
  containerSize: text("container_size"),
  containerNo: text("container_no").notNull(),
  lineSealNo: text("line_seal_no"),
  customSealNo: text("custom_seal_no"),
  fromPlace: text("from_place"),
  toPlace: text("to_place"),
  transporterName: text("transporter_name"),
  vehicleNo: text("vehicle_no"),
  driverMobile: text("driver_mobile"),
  emptyPickUpDate: date("empty_pick_up_date"),
  gateInDate: date("gate_in_date"),
  nvocName: text("nvoc_name"),
  remarks: text("remarks"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const jobVessels = pgTable("job_vessels", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  jobId: varchar("job_id").notNull(),
  pol: text("pol"),
  pod: text("pod"),
  vesselName: text("vessel_name"),
  voyageNo: text("voyage_no"),
  etd: date("etd"),
  eta: date("eta"),
  rotNo: text("rot_no"),
  viaNo: text("via_no"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const jobCostEstimates = pgTable("job_cost_estimates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  jobId: varchar("job_id").notNull(),
  salesAmount: decimal("sales_amount", { precision: 15, scale: 2 }),
  purchaseAmount: decimal("purchase_amount", { precision: 15, scale: 2 }),
  margin: decimal("margin", { precision: 15, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const insertBranchSchema = createInsertSchema(branches).omit({ id: true, createdAt: true });
export const insertFinancialYearSchema = createInsertSchema(financialYears).omit({ id: true, createdAt: true });
export const insertCustomerSchema = createInsertSchema(customers).omit({ id: true, createdAt: true });
export const insertPortSchema = createInsertSchema(ports).omit({ id: true, createdAt: true });
export const insertCarrierSchema = createInsertSchema(carriers).omit({ id: true, createdAt: true });
export const insertContainerTypeSchema = createInsertSchema(containerTypes).omit({ id: true, createdAt: true });
export const insertCurrencySchema = createInsertSchema(currencies).omit({ id: true, createdAt: true });
export const insertJobSchema = createInsertSchema(jobs).omit({ id: true, createdAt: true, updatedAt: true });
export const insertJobOperationSchema = createInsertSchema(jobOperations).omit({ id: true, createdAt: true });
export const insertJobInvoiceSchema = createInsertSchema(jobInvoices).omit({ id: true, createdAt: true });
export const insertJobContainerSchema = createInsertSchema(jobContainers).omit({ id: true, createdAt: true });
export const insertJobVesselSchema = createInsertSchema(jobVessels).omit({ id: true, createdAt: true });
export const insertJobCostEstimateSchema = createInsertSchema(jobCostEstimates).omit({ id: true, createdAt: true });

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertBranch = z.infer<typeof insertBranchSchema>;
export type Branch = typeof branches.$inferSelect;
export type InsertFinancialYear = z.infer<typeof insertFinancialYearSchema>;
export type FinancialYear = typeof financialYears.$inferSelect;
export type InsertCustomer = z.infer<typeof insertCustomerSchema>;
export type Customer = typeof customers.$inferSelect;
export type InsertPort = z.infer<typeof insertPortSchema>;
export type Port = typeof ports.$inferSelect;
export type InsertCarrier = z.infer<typeof insertCarrierSchema>;
export type Carrier = typeof carriers.$inferSelect;
export type InsertContainerType = z.infer<typeof insertContainerTypeSchema>;
export type ContainerType = typeof containerTypes.$inferSelect;
export type InsertCurrency = z.infer<typeof insertCurrencySchema>;
export type Currency = typeof currencies.$inferSelect;
export type InsertJob = z.infer<typeof insertJobSchema>;
export type Job = typeof jobs.$inferSelect;
export type InsertJobOperation = z.infer<typeof insertJobOperationSchema>;
export type JobOperation = typeof jobOperations.$inferSelect;
export type InsertJobInvoice = z.infer<typeof insertJobInvoiceSchema>;
export type JobInvoice = typeof jobInvoices.$inferSelect;
export type InsertJobContainer = z.infer<typeof insertJobContainerSchema>;
export type JobContainer = typeof jobContainers.$inferSelect;
export type InsertJobVessel = z.infer<typeof insertJobVesselSchema>;
export type JobVessel = typeof jobVessels.$inferSelect;
export type InsertJobCostEstimate = z.infer<typeof insertJobCostEstimateSchema>;
export type JobCostEstimate = typeof jobCostEstimates.$inferSelect;

// Auth
export const loginSchema = z.object({
  username: z.string().min(1, "Username required"),
  password: z.string().min(1, "Password required"),
  branchId: z.string().optional(),
  financialYearId: z.string().optional(),
});
export type LoginInput = z.infer<typeof loginSchema>;
