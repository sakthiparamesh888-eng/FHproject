import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { eq, desc, count, and } from "drizzle-orm";
import {
  users, branches, financialYears, customers, ports, carriers,
  containerTypes, currencies, jobs, jobOperations, jobInvoices,
  jobContainers, jobVessels, jobCostEstimates,
  type User, type InsertUser, type Branch, type InsertBranch,
  type FinancialYear, type InsertFinancialYear,
  type Customer, type InsertCustomer,
  type Port, type InsertPort, type Carrier, type InsertCarrier,
  type ContainerType, type InsertContainerType,
  type Currency, type InsertCurrency,
  type Job, type InsertJob,
  type JobOperation, type InsertJobOperation,
  type JobInvoice, type InsertJobInvoice,
  type JobContainer, type InsertJobContainer,
  type JobVessel, type InsertJobVessel,
  type JobCostEstimate, type InsertJobCostEstimate,
} from "@shared/schema";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool);

export interface IStorage {
  // Auth
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Branches
  getBranches(): Promise<Branch[]>;
  createBranch(branch: InsertBranch): Promise<Branch>;

  // Financial Years
  getFinancialYears(): Promise<FinancialYear[]>;
  createFinancialYear(fy: InsertFinancialYear): Promise<FinancialYear>;

  // Customers
  getCustomers(): Promise<Customer[]>;
  getCustomer(id: string): Promise<Customer | undefined>;
  createCustomer(customer: InsertCustomer): Promise<Customer>;
  updateCustomer(id: string, customer: Partial<InsertCustomer>): Promise<Customer>;
  deleteCustomer(id: string): Promise<void>;

  // Ports
  getPorts(): Promise<Port[]>;
  createPort(port: InsertPort): Promise<Port>;

  // Carriers
  getCarriers(): Promise<Carrier[]>;
  createCarrier(carrier: InsertCarrier): Promise<Carrier>;

  // Container Types
  getContainerTypes(): Promise<ContainerType[]>;
  createContainerType(ct: InsertContainerType): Promise<ContainerType>;

  // Currencies
  getCurrencies(): Promise<Currency[]>;
  createCurrency(currency: InsertCurrency): Promise<Currency>;

  // Jobs
  getJobs(module?: string): Promise<Job[]>;
  getJob(id: string): Promise<Job | undefined>;
  createJob(job: InsertJob): Promise<Job>;
  updateJob(id: string, job: Partial<InsertJob>): Promise<Job>;
  deleteJob(id: string): Promise<void>;
  getJobStats(): Promise<{ total: number; pending: number; billed: number; cancelled: number }>;

  // Job Operations
  getJobOperation(jobId: string): Promise<JobOperation | undefined>;
  upsertJobOperation(op: InsertJobOperation): Promise<JobOperation>;

  // Job Invoices
  getJobInvoices(jobId: string): Promise<JobInvoice[]>;
  createJobInvoice(invoice: InsertJobInvoice): Promise<JobInvoice>;
  updateJobInvoice(id: string, invoice: Partial<InsertJobInvoice>): Promise<JobInvoice>;
  deleteJobInvoice(id: string): Promise<void>;

  // Job Containers
  getJobContainers(jobId: string): Promise<JobContainer[]>;
  createJobContainer(container: InsertJobContainer): Promise<JobContainer>;
  updateJobContainer(id: string, container: Partial<InsertJobContainer>): Promise<JobContainer>;
  deleteJobContainer(id: string): Promise<void>;

  // Job Vessels
  getJobVessel(jobId: string): Promise<JobVessel | undefined>;
  upsertJobVessel(vessel: InsertJobVessel): Promise<JobVessel>;

  // Job Cost Estimates
  getJobCostEstimate(jobId: string): Promise<JobCostEstimate | undefined>;
  upsertJobCostEstimate(estimate: InsertJobCostEstimate): Promise<JobCostEstimate>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(user: InsertUser): Promise<User> {
    const [created] = await db.insert(users).values(user).returning();
    return created;
  }

  async getBranches(): Promise<Branch[]> {
    return db.select().from(branches).orderBy(branches.name);
  }

  async createBranch(branch: InsertBranch): Promise<Branch> {
    const [created] = await db.insert(branches).values(branch).returning();
    return created;
  }

  async getFinancialYears(): Promise<FinancialYear[]> {
    return db.select().from(financialYears).orderBy(desc(financialYears.year));
  }

  async createFinancialYear(fy: InsertFinancialYear): Promise<FinancialYear> {
    const [created] = await db.insert(financialYears).values(fy).returning();
    return created;
  }

  async getCustomers(): Promise<Customer[]> {
    return db.select().from(customers).orderBy(customers.name);
  }

  async getCustomer(id: string): Promise<Customer | undefined> {
    const [c] = await db.select().from(customers).where(eq(customers.id, id));
    return c;
  }

  async createCustomer(customer: InsertCustomer): Promise<Customer> {
    const [created] = await db.insert(customers).values(customer).returning();
    return created;
  }

  async updateCustomer(id: string, customer: Partial<InsertCustomer>): Promise<Customer> {
    const [updated] = await db.update(customers).set(customer).where(eq(customers.id, id)).returning();
    return updated;
  }

  async deleteCustomer(id: string): Promise<void> {
    await db.delete(customers).where(eq(customers.id, id));
  }

  async getPorts(): Promise<Port[]> {
    return db.select().from(ports).orderBy(ports.name);
  }

  async createPort(port: InsertPort): Promise<Port> {
    const [created] = await db.insert(ports).values(port).returning();
    return created;
  }

  async getCarriers(): Promise<Carrier[]> {
    return db.select().from(carriers).orderBy(carriers.name);
  }

  async createCarrier(carrier: InsertCarrier): Promise<Carrier> {
    const [created] = await db.insert(carriers).values(carrier).returning();
    return created;
  }

  async getContainerTypes(): Promise<ContainerType[]> {
    return db.select().from(containerTypes).orderBy(containerTypes.name);
  }

  async createContainerType(ct: InsertContainerType): Promise<ContainerType> {
    const [created] = await db.insert(containerTypes).values(ct).returning();
    return created;
  }

  async getCurrencies(): Promise<Currency[]> {
    return db.select().from(currencies).orderBy(currencies.code);
  }

  async createCurrency(currency: InsertCurrency): Promise<Currency> {
    const [created] = await db.insert(currencies).values(currency).returning();
    return created;
  }

  async getJobs(module?: string): Promise<Job[]> {
    if (module) {
      return db.select().from(jobs).where(eq(jobs.module, module)).orderBy(desc(jobs.createdAt));
    }
    return db.select().from(jobs).orderBy(desc(jobs.createdAt));
  }

  async getJob(id: string): Promise<Job | undefined> {
    const [job] = await db.select().from(jobs).where(eq(jobs.id, id));
    return job;
  }

  async createJob(job: InsertJob): Promise<Job> {
    const [created] = await db.insert(jobs).values(job).returning();
    return created;
  }

  async updateJob(id: string, job: Partial<InsertJob>): Promise<Job> {
    const [updated] = await db.update(jobs).set({ ...job, updatedAt: new Date() }).where(eq(jobs.id, id)).returning();
    return updated;
  }

  async deleteJob(id: string): Promise<void> {
    await db.delete(jobs).where(eq(jobs.id, id));
  }

  async getJobStats(): Promise<{ total: number; pending: number; billed: number; cancelled: number }> {
    const allJobs = await db.select().from(jobs);
    return {
      total: allJobs.length,
      pending: allJobs.filter(j => j.status === "Pending").length,
      billed: allJobs.filter(j => j.status === "Billed").length,
      cancelled: allJobs.filter(j => j.status === "Cancelled").length,
    };
  }

  async getJobOperation(jobId: string): Promise<JobOperation | undefined> {
    const [op] = await db.select().from(jobOperations).where(eq(jobOperations.jobId, jobId));
    return op;
  }

  async upsertJobOperation(op: InsertJobOperation): Promise<JobOperation> {
    const existing = await this.getJobOperation(op.jobId);
    if (existing) {
      const [updated] = await db.update(jobOperations).set(op).where(eq(jobOperations.jobId, op.jobId)).returning();
      return updated;
    }
    const [created] = await db.insert(jobOperations).values(op).returning();
    return created;
  }

  async getJobInvoices(jobId: string): Promise<JobInvoice[]> {
    return db.select().from(jobInvoices).where(eq(jobInvoices.jobId, jobId)).orderBy(desc(jobInvoices.createdAt));
  }

  async createJobInvoice(invoice: InsertJobInvoice): Promise<JobInvoice> {
    const [created] = await db.insert(jobInvoices).values(invoice).returning();
    return created;
  }

  async updateJobInvoice(id: string, invoice: Partial<InsertJobInvoice>): Promise<JobInvoice> {
    const [updated] = await db.update(jobInvoices).set(invoice).where(eq(jobInvoices.id, id)).returning();
    return updated;
  }

  async deleteJobInvoice(id: string): Promise<void> {
    await db.delete(jobInvoices).where(eq(jobInvoices.id, id));
  }

  async getJobContainers(jobId: string): Promise<JobContainer[]> {
    return db.select().from(jobContainers).where(eq(jobContainers.jobId, jobId)).orderBy(desc(jobContainers.createdAt));
  }

  async createJobContainer(container: InsertJobContainer): Promise<JobContainer> {
    const [created] = await db.insert(jobContainers).values(container).returning();
    return created;
  }

  async updateJobContainer(id: string, container: Partial<InsertJobContainer>): Promise<JobContainer> {
    const [updated] = await db.update(jobContainers).set(container).where(eq(jobContainers.id, id)).returning();
    return updated;
  }

  async deleteJobContainer(id: string): Promise<void> {
    await db.delete(jobContainers).where(eq(jobContainers.id, id));
  }

  async getJobVessel(jobId: string): Promise<JobVessel | undefined> {
    const [v] = await db.select().from(jobVessels).where(eq(jobVessels.jobId, jobId));
    return v;
  }

  async upsertJobVessel(vessel: InsertJobVessel): Promise<JobVessel> {
    const existing = await this.getJobVessel(vessel.jobId);
    if (existing) {
      const [updated] = await db.update(jobVessels).set(vessel).where(eq(jobVessels.jobId, vessel.jobId)).returning();
      return updated;
    }
    const [created] = await db.insert(jobVessels).values(vessel).returning();
    return created;
  }

  async getJobCostEstimate(jobId: string): Promise<JobCostEstimate | undefined> {
    const [e] = await db.select().from(jobCostEstimates).where(eq(jobCostEstimates.jobId, jobId));
    return e;
  }

  async upsertJobCostEstimate(estimate: InsertJobCostEstimate): Promise<JobCostEstimate> {
    const existing = await this.getJobCostEstimate(estimate.jobId);
    if (existing) {
      const [updated] = await db.update(jobCostEstimates).set(estimate).where(eq(jobCostEstimates.jobId, estimate.jobId)).returning();
      return updated;
    }
    const [created] = await db.insert(jobCostEstimates).values(estimate).returning();
    return created;
  }
}

export const storage = new DatabaseStorage();
