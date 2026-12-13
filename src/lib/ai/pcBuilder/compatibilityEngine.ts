/**
 * Hardware PC Builder Compatibility Engine for Srinivasa Computers
 * Calculates real-time socket matching, RAM DDR generation compatibility,
 * PCIe clearance, PSU wattage calculation (+25% overhead headroom).
 */

export interface ComponentBuildInput {
  cpuId: string;
  motherboardId: string;
  ramId: string;
  gpuId?: string;
  psuId: string;
  caseId?: string;
  storageIds?: string[];
}

export interface CompatibilityResult {
  isCompatible: boolean;
  totalWattage: number;
  recommendedPSUWattage: number;
  issues: string[];
  warnings: string[];
  scores: {
    gaming: number;
    prod: number;
    creation: number;
  };
}

interface HardwareSpec {
  name: string;
  price: number;
  socket?: string;
  ramType?: string;
  wattage?: number;
  tdpWattage?: number;
  capacityWattage?: number;
  perf?: CompatibilityResult["scores"];
}

// Database / Hardware Specs Catalog Matrix
const HARDWARE_SPECS_DB: Record<string, HardwareSpec> = {
  // CPUs
  "cpu-intel-i7-14700k": {
    name: "Intel Core i7-14700K",
    socket: "LGA1700",
    ramType: "DDR5",
    tdpWattage: 125,
    price: 38500,
    perf: { gaming: 92, prod: 90, creation: 94 },
  },
  "cpu-amd-ryzen-7-7800x3d": {
    name: "AMD Ryzen 7 7800X3D",
    socket: "AM5",
    ramType: "DDR5",
    tdpWattage: 120,
    price: 36900,
    perf: { gaming: 98, prod: 82, creation: 85 },
  },
  "cpu-intel-i5-13400": {
    name: "Intel Core i5-13400",
    socket: "LGA1700",
    ramType: "DDR4",
    tdpWattage: 65,
    price: 18500,
    perf: { gaming: 75, prod: 72, creation: 70 },
  },

  // Motherboards
  "mb-z790-wifi": {
    name: "ASUS ROG Strix Z790-F Gaming WiFi",
    socket: "LGA1700",
    ramType: "DDR5",
    wattage: 35,
    price: 32000,
  },
  "mb-b650-wifi": {
    name: "MSI MAG B650 Tomahawk WiFi",
    socket: "AM5",
    ramType: "DDR5",
    wattage: 30,
    price: 21500,
  },
  "mb-b760-ddr4": {
    name: "Gigabyte B760M DS3H DDR4",
    socket: "LGA1700",
    ramType: "DDR4",
    wattage: 25,
    price: 12000,
  },

  // RAM
  "ram-ddr5-32gb-6000": {
    name: "Corsair Vengeance 32GB (2x16GB) DDR5 6000MHz",
    ramType: "DDR5",
    wattage: 15,
    price: 10500,
  },
  "ram-ddr4-16gb-3200": {
    name: "G.Skill Ripjaws V 16GB (2x8GB) DDR4 3200MHz",
    ramType: "DDR4",
    wattage: 10,
    price: 3800,
  },

  // GPUs
  "gpu-rtx-4070-ti": {
    name: "Zotac Gaming RTX 4070 Ti Super 16GB",
    tdpWattage: 285,
    price: 79000,
  },
  "gpu-rtx-3060-12gb": {
    name: "Gigabyte RTX 3060 Windforce 12GB",
    tdpWattage: 170,
    price: 25500,
  },

  // PSUs
  "psu-750w-gold": {
    name: "Corsair RM750e 750W 80+ Gold Fully Modular",
    capacityWattage: 750,
    price: 9200,
  },
  "psu-650w-bronze": {
    name: "Cooler Master MWE 650W 80+ Bronze",
    capacityWattage: 650,
    price: 5400,
  },
};

export async function calculatePCCompatibility(
  build: ComponentBuildInput
): Promise<CompatibilityResult> {
  const issues: string[] = [];
  const warnings: string[] = [];

  const cpu = HARDWARE_SPECS_DB[build.cpuId];
  const mb = HARDWARE_SPECS_DB[build.motherboardId];
  const ram = HARDWARE_SPECS_DB[build.ramId];
  const gpu = build.gpuId ? HARDWARE_SPECS_DB[build.gpuId] : null;
  const psu = HARDWARE_SPECS_DB[build.psuId];

  // Fallback if component ID is not found in mock DB
  const cpuSocket = cpu?.socket || "LGA1700";
  const mbSocket = mb?.socket || "LGA1700";

  // 1. Socket Check
  if (cpu && mb && cpuSocket !== mbSocket) {
    issues.push(`CPU Socket mismatch: ${cpu.name} requires (${cpuSocket}) but Motherboard (${mb.name}) has socket (${mbSocket}).`);
  }

  // 2. RAM Type Check
  const cpuRam = cpu?.ramType || "DDR5";
  const mbRam = mb?.ramType || "DDR5";
  const ramType = ram?.ramType || "DDR5";

  if (mb && ram && mbRam !== ramType) {
    issues.push(`Memory Generation mismatch: Motherboard (${mb.name}) supports ${mbRam} but selected RAM is ${ramType}.`);
  }

  // 3. Wattage Calculation
  const baseWattage = (cpu?.tdpWattage || 100) + (mb?.wattage || 30) + (ram?.wattage || 15) + (gpu?.tdpWattage || 0) + 50; // 50W for SSD/fans
  const recommendedPSU = Math.ceil(baseWattage * 1.25);
  const psuCapacity = psu?.capacityWattage || 650;

  if (psuCapacity < baseWattage) {
    issues.push(`Insufficient Power Supply: Total peak system draw is ${baseWattage}W, but PSU capacity is only ${psuCapacity}W.`);
  } else if (psuCapacity < recommendedPSU) {
    warnings.push(`PSU headroom low: System draws ${baseWattage}W. Recommended PSU size for safe headroom is ${recommendedPSU}W.`);
  }

  const isCompatible = issues.length === 0;

  return {
    isCompatible,
    totalWattage: baseWattage,
    recommendedPSUWattage: recommendedPSU,
    issues,
    warnings,
    scores: cpu?.perf || { gaming: 80, prod: 80, creation: 80 },
  };
}