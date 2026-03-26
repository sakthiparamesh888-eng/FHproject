import { storage } from "./storage";

export async function seedDatabase() {
  try {
    // Check if already seeded
    const branches = await storage.getBranches();
    if (branches.length > 0) return;

    console.log("Seeding database...");

    // Branches
    const chennai = await storage.createBranch({ name: "CHENNAI", code: "CHN", city: "Chennai", address: "Anna Salai, Chennai - 600002" });
    const mumbai = await storage.createBranch({ name: "MUMBAI", code: "MUM", city: "Mumbai", address: "Nariman Point, Mumbai - 400021" });
    const delhi = await storage.createBranch({ name: "DELHI", code: "DEL", city: "New Delhi", address: "Connaught Place, New Delhi - 110001" });

    // Financial Years
    const fy2526 = await storage.createFinancialYear({ year: "2025-2026", startDate: "2025-04-01", endDate: "2026-03-31", isActive: true });
    await storage.createFinancialYear({ year: "2024-2025", startDate: "2024-04-01", endDate: "2025-03-31", isActive: false });

    // Admin User
    const existing = await storage.getUserByUsername("admin");
    if (!existing) {
      await storage.createUser({ username: "admin", password: "admin123", fullName: "System Administrator", role: "administrator", branchId: chennai.id });
      await storage.createUser({ username: "operator", password: "op123", fullName: "Operations Staff", role: "operator", branchId: chennai.id });
    }

    // Customers
    await storage.createCustomer({ name: "Tata Steel Ltd", code: "TATA001", city: "Mumbai", phone: "+91-22-66588000", email: "exports@tatasteel.com", gst: "27AAACT2727Q1ZW", type: "customer" });
    await storage.createCustomer({ name: "Infosys Limited", code: "INFY001", city: "Bangalore", phone: "+91-80-28520261", email: "logistics@infosys.com", gst: "29AABCI1681G1ZK", type: "customer" });
    await storage.createCustomer({ name: "Reliance Industries", code: "RIL001", city: "Mumbai", phone: "+91-22-44779000", email: "export@ril.com", gst: "27AAACR5055K2ZA", type: "customer" });
    await storage.createCustomer({ name: "Mahindra & Mahindra", code: "MM001", city: "Mumbai", phone: "+91-22-24900390", email: "import@mahindra.com", gst: "27AAACM3025E1Z5", type: "customer" });
    await storage.createCustomer({ name: "Fast Cargo Ltd", code: "FCL001", city: "Chennai", phone: "+91-44-28110000", email: "ops@fastcargo.com", type: "vendor" });

    // Ports
    await storage.createPort({ name: "Jawaharlal Nehru Port", code: "INJNP", country: "India", type: "sea" });
    await storage.createPort({ name: "Chennai Port", code: "INMAA", country: "India", type: "sea" });
    await storage.createPort({ name: "Los Angeles", code: "USLAX", country: "USA", type: "sea" });
    await storage.createPort({ name: "Hamburg", code: "DEHAM", country: "Germany", type: "sea" });
    await storage.createPort({ name: "Singapore", code: "SGSIN", country: "Singapore", type: "sea" });
    await storage.createPort({ name: "Dubai Jebel Ali", code: "AEJEA", country: "UAE", type: "sea" });

    // Carriers
    await storage.createCarrier({ name: "Maersk Line", code: "MAEU", type: "sea" });
    await storage.createCarrier({ name: "Mediterranean Shipping Co", code: "MSCU", type: "sea" });
    await storage.createCarrier({ name: "CMA CGM", code: "CMDU", type: "sea" });
    await storage.createCarrier({ name: "Emirates SkyCargo", code: "EK", type: "air" });

    // Container Types
    await storage.createContainerType({ name: "20 Foot Standard", size: "20FT" });
    await storage.createContainerType({ name: "40 Foot Standard", size: "40FT" });
    await storage.createContainerType({ name: "40 Foot High Cube", size: "40HC" });
    await storage.createContainerType({ name: "45 Foot High Cube", size: "45HC" });

    // Currencies
    await storage.createCurrency({ name: "Indian Rupee", code: "INR", symbol: "₹" });
    await storage.createCurrency({ name: "US Dollar", code: "USD", symbol: "$" });
    await storage.createCurrency({ name: "Euro", code: "EUR", symbol: "€" });
    await storage.createCurrency({ name: "British Pound", code: "GBP", symbol: "£" });
    await storage.createCurrency({ name: "UAE Dirham", code: "AED", symbol: "د.إ" });

    // Sample Jobs
    const today = new Date().toISOString().split("T")[0];
    const job1 = await storage.createJob({
      jobNo: "EXP-SEA-2025-001", jobDate: today, jobType: "Export", shipmentType: "FCL",
      clientName: "Tata Steel Ltd", shipperName: "Tata Steel Ltd", consigneeName: "ABC Steel GmbH",
      pol: "INJNP", pod: "DEHAM", fpod: "DEHAM", clearancePlace: "JNPT",
      itemDescription: "Steel Coils", commodityType: "General",
      cfsName: "Gateway Terminals India", chaName: "Speedy Customs",
      carrierName: "Maersk Line", containerBookingNo: "MAEU-BKG-2025-001",
      salesPersonName: "Raju Kumar", totalDaysTransit: 22, freeDays: 14,
      status: "Pending", module: "export-sea",
      branchId: chennai.id, financialYearId: fy2526.id,
    });

    const job2 = await storage.createJob({
      jobNo: "EXP-SEA-2025-002", jobDate: today, jobType: "Export", shipmentType: "LCL",
      clientName: "Infosys Limited", shipperName: "Infosys Limited", consigneeName: "Infosys Corp USA",
      pol: "INMAA", pod: "USLAX", commodityType: "General",
      itemDescription: "IT Equipment", carrierName: "MSC",
      salesPersonName: "Priya Sharma", status: "Billed", module: "export-sea",
      branchId: chennai.id, financialYearId: fy2526.id,
    });

    const job3 = await storage.createJob({
      jobNo: "EXP-SEA-2025-003", jobDate: today, jobType: "Export", shipmentType: "FCL",
      clientName: "Reliance Industries", shipperName: "Reliance Industries",
      pol: "INJNP", pod: "SGSIN", commodityType: "Bulk",
      itemDescription: "Petrochemical Products", carrierName: "CMA CGM",
      status: "Cancelled", module: "export-sea",
      branchId: mumbai.id, financialYearId: fy2526.id,
    });

    // Sample invoice for job1
    await storage.createJobInvoice({
      jobId: job1.id, invoiceNo: "INV-TS-2025-001", invoiceDate: today,
      invoiceValue: "250000.00", currency: "USD", exRate: "83.50",
      terms: "FOB", fobValue: "250000.00", sbNo: "SB-MUM-2025-001", sbDate: today,
      noOfPackages: 50, typeOfPackages: "Coils", grossWeight: "25000.000",
      netWeight: "24500.000", cbm: "65.000", unitType: "MT",
    });

    // Sample container for job1
    await storage.createJobContainer({
      jobId: job1.id, containerSize: "40HC", containerNo: "MSKU1234567",
      lineSealNo: "SEAL001", customSealNo: "CSEAL001",
      fromPlace: "Tata Steel Plant, Jamshedpur", toPlace: "JNPT",
      transporterName: "Fast Cargo Ltd", vehicleNo: "JH-05-CD-1234",
      driverMobile: "+91-9876543210",
    });

    // Sample vessel for job1
    await storage.upsertJobVessel({
      jobId: job1.id, pol: "INJNP", pod: "DEHAM",
      vesselName: "MAERSK EMERALD", voyageNo: "ME2025W12",
      etd: "2025-04-05", eta: "2025-04-27",
      rotNo: "ROT-2025-001", viaNo: "VIA-SGSIN",
    });

    console.log("Database seeded successfully!");
  } catch (error) {
    console.error("Seed error:", error);
  }
}
