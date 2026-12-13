import { Order, Product } from "@/types/schema";
import { allProducts as rawProducts } from "./products";

export interface LegacyProduct {
  id: number | string;
  name: string;
  price?: string | number;
  specs?: string[];
  category?: string;
  brand?: string;
  image?: string;
  inStock?: boolean;
  rating?: number;
  reviews?: number;
  badge?: string;
}

/**
 * Transforms a legacy static product into the new enterprise schema.
 */
export function adaptProduct(legacyProduct: LegacyProduct): Product {
  // Extract number from "Call for Price" or ₹ strings, default to 15000 if not found
  let sellingPrice = 15000;
  if (typeof legacyProduct.price === 'string' && legacyProduct.price.includes('₹')) {
    sellingPrice = parseInt(legacyProduct.price.replace(/[^0-9]/g, '')) || 15000;
  }

  // Generate a deterministic seed based on the product ID for mocked values
  const seed = String(legacyProduct.id).split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);

  return {
    id: legacyProduct.id.toString(),
    name: legacyProduct.name,
    slug: legacyProduct.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    description: legacyProduct.specs?.join(". ") || "Premium quality product.",
    category: legacyProduct.category || "Uncategorized",
    brand: legacyProduct.brand || "Generic",
    images: legacyProduct.image ? [legacyProduct.image] : [],
    pricing: {
      costPrice: sellingPrice * 0.7, // Mocked 30% margin
      sellingPrice: sellingPrice,
      discountPercentage: 0,
    },
    inventory: {
      stock: legacyProduct.inStock ? (seed % 50) + 10 : 0, // Deterministic mock stock
      lowStockThreshold: 5,
      sku: `SKU-${legacyProduct.id}-${legacyProduct.brand?.substring(0,3).toUpperCase() || 'GEN'}`
    },
    sales: {
      unitsSold: (seed * 7) % 500,
      revenueGenerated: ((seed * 7) % 500) * sellingPrice,
    },
    ratings: {
      averageRating: legacyProduct.rating || 4.5,
      totalReviews: legacyProduct.reviews || 0,
    },
    status: legacyProduct.inStock ? "Active" : "OutOfStock",
    featured: legacyProduct.badge === "Bestseller",
    createdAt: new Date(2023, 0, 1).toISOString(),
    updatedAt: new Date(2026, 5, 30).toISOString(),
  };
}

/**
 * The unified product catalog transformed to the new schema.
 * Note: In a real app, this would be fetched from Supabase.
 */
export const adaptedProducts: Product[] = (rawProducts as unknown as LegacyProduct[]).map(adaptProduct);

export interface RawOrder {
  id: string;
  delivery_address?: string;
  order_items?: {
    product_id: string | number;
    price_at_time?: number;
    quantity?: number;
  }[];
  created_at: string;
  total_amount?: number;
  customer_id?: string;
  status?: string;
  customers?: {
    name?: string;
    email?: string;
    phone?: string;
  };
  latitude?: number | null;
  longitude?: number | null;
}

export interface DbProduct {
  id: string | number;
  name?: string | null;
}

export function getImageForProductName(name: string): string {
  if (!name) return "";
  const lower = name.toLowerCase();
  if (lower.includes("inx")) return "/inx-4000.png";
  if (lower.includes("laserjet")) return "/hp_laserjet_m126nw.png";
  if (lower.includes("camera")) return "/cpplus_dome_camera.png";
  if (lower.includes("laptop")) return "/cat_laptops.png";
  if (lower.includes("ease")) return "/ease-1000.png";
  return "/ease-1000.png"; // Default
}

/**
 * Transforms a raw Supabase order record into the new enterprise schema.
 */
export function adaptOrder(rawOrder: RawOrder, dbProducts?: DbProduct[]): Order {
  
  // Try to parse out the name/address from the legacy "delivery_address" field
  // Legacy format: "Customer: Name | Phone: 123 | Address: 123 St"
  let customerName = "Guest User";
  let phone = "N/A";
  let address = rawOrder.delivery_address || "";

  if (address.includes("Customer:")) {
    const matchName = address.match(/Customer:\s*([^|]+)/);
    if (matchName) customerName = matchName[1].trim();

    const matchPhone = address.match(/Phone:\s*([^|]+)/);
    if (matchPhone) phone = matchPhone[1].trim();

    const matchAddr = address.match(/Address:\s*(.+)/);
    if (matchAddr) address = matchAddr[1].trim();
  }

  // Parse items
  const products = (rawOrder.order_items || []).map((item) => {
    // 1. Try finding in our provided dbProducts (for UUID matching)
    const dbProduct = dbProducts?.find(p => p.id === item.product_id?.toString());
    
    // 2. Try finding in legacy catalog (for number matching)
    const catalogItem = adaptedProducts.find(p => p.id === item.product_id?.toString());
    
    const pid = item.product_id?.toString() || "";
    
    const fallbackMockMap: Record<string, string> = {
      "22222222": "Custom PC Build (Tier 2)",
      "00000000": "Custom PC Build (Tier 1)",
      "11111111": "Gaming Accessory Bundle",
      "mb-mock-1": "ASUS ROG STRIX Z790-F Gaming",
      "mb-mock-2": "GIGABYTE X670E AORUS MASTER",
      "mb-mock-3": "MSI MEG Z790 GODLIKE",
      "cpu-mock-1": "Intel Core i9-14900K",
      "cpu-mock-2": "AMD Ryzen 9 7950X3D",
      "cpu-mock-3": "Intel Core i7-14700K",
      "gpu-mock-1": "NVIDIA GeForce RTX 4090",
      "gpu-mock-2": "AMD Radeon RX 7900 XTX",
      "gpu-mock-3": "NVIDIA GeForce RTX 4080",
      "ram-mock-1": "Corsair Dominator Platinum 64GB DDR5",
      "ram-mock-2": "G.Skill Trident Z5 RGB 32GB DDR5",
      "mon-mock-1": "Alienware 34 Curved QD-OLED",
      "mon-mock-2": "ASUS ROG Swift 27",
      "kb-mock-1": "Wooting 60HE",
      "kb-mock-2": "Corsair K100 RGB",
      "kb-mock-3": "Logitech G915 TKL",
      "mouse-mock-1": "Finalmouse Starlight Pro",
      "mouse-mock-2": "Logitech G Pro X Superlight 2",
      "mouse-mock-3": "Razer DeathAdder V3 Pro",
    };

    let finalName = dbProduct?.name || catalogItem?.name;
    
    if (!finalName) {
      if (pid.includes("22222222")) finalName = "Custom PC Build (Tier 2)";
      else if (pid.includes("00000000")) finalName = "Custom PC Build (Tier 1)";
      else if (pid.includes("11111111")) finalName = "Gaming Accessory Bundle";
      else finalName = fallbackMockMap[pid];
    }
    
    if (!finalName) {
      if (pid.startsWith("custom-build-")) {
        finalName = "Custom PC Ecosystem Build";
      } else if (/^\d{8}$/.test(pid)) {
        finalName = "Custom PC Build (Tier " + (parseInt(pid[0]) + 1) + ")";
      } else {
        finalName = "Custom PC Component";
      }
    }
    
    let finalImage = catalogItem?.images?.[0] || "";
    
    if (!finalImage && finalName) {
      finalImage = getImageForProductName(finalName);
    }
    
    return {
      productId: item.product_id.toString(),
      name: finalName,
      image: finalImage,
      price: item.price_at_time || 0,
      quantity: item.quantity || 1,
      subtotal: (item.price_at_time || 0) * (item.quantity || 1)
    };
  });

  const totalItems = products.reduce((acc: number, p) => acc + p.quantity, 0);

  // Extract email, name, and phone from joined customers table if available
  const email = rawOrder.customers?.email || "customer@example.com";
  if (rawOrder.customers?.name) customerName = rawOrder.customers.name;
  if (rawOrder.customers?.phone) phone = rawOrder.customers.phone;

  // Use the actual status from the database, normalize capitalization
  const rawStatus = rawOrder.status || "Pending";
  const status: Order["orderStatus"] = (rawStatus.charAt(0).toUpperCase() + rawStatus.slice(1).toLowerCase()) as Order["orderStatus"];

  return {
    id: rawOrder.id,
    customer: {
      id: rawOrder.customer_id || "guest",
      name: customerName,
      email: email,
      phone: phone,
    },
    products: products,
    totalItems: totalItems || 1,
    pricing: {
      subtotal: rawOrder.total_amount || 0,
      discount: 0,
      tax: (rawOrder.total_amount || 0) * 0.18, // 18% GST mock
      shippingCharge: 0,
      totalAmount: rawOrder.total_amount || 0,
    },
    payment: {
      method: address.includes("IN-STORE") ? "COD" : "UPI",
      status: "Paid",
    },
    shipping: {
      address: address,
      city: "Nizamabad", // Defaulting based on store location
      state: "Telangana",
      pincode: "503003",
      latitude: (rawOrder.latitude || null) as Order["shipping"]["latitude"],
      longitude: (rawOrder.longitude || null) as Order["shipping"]["longitude"],
    },
    orderStatus: status,
    createdAt: rawOrder.created_at,
    updatedAt: rawOrder.created_at,
  };
}