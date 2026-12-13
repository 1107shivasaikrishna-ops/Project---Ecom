import SetupBuilder from "@/features/gaming/components/SetupBuilder";
import { Product } from "@/types/schema";
import { createClient } from "@/lib/supabase/server";

export const revalidate = 0; // Disable cache so new components show up

type BuilderCategory =
  | "Motherboard"
  | "CPU"
  | "GPU"
  | "RAM"
  | "Monitor"
  | "Keyboard"
  | "Mouse";

// Builds a mock Product without using `any`
function mockProduct(
  id: string,
  name: string,
  category: BuilderCategory,
  price: number
): Product {
  return { id, name, category, price } as unknown as Product;
}

// Premium mock components to ensure plenty of choices in the builder
const MOCK_PRODUCTS: Record<BuilderCategory, Product[]> = {
  Motherboard: [
    mockProduct("mb-mock-1", "ASUS ROG STRIX Z790-F Gaming", "Motherboard", 35000),
    mockProduct("mb-mock-2", "GIGABYTE X670E AORUS MASTER", "Motherboard", 42000),
    mockProduct("mb-mock-3", "MSI MEG Z790 GODLIKE", "Motherboard", 95000),
  ],
  CPU: [
    mockProduct("cpu-mock-1", "Intel Core i9-14900K", "CPU", 58000),
    mockProduct("cpu-mock-2", "AMD Ryzen 9 7950X3D", "CPU", 62000),
    mockProduct("cpu-mock-3", "Intel Core i7-14700K", "CPU", 42000),
  ],
  GPU: [
    mockProduct("gpu-mock-1", "NVIDIA RTX 4090 SUPRIM X", "GPU", 185000),
    mockProduct("gpu-mock-2", "NVIDIA RTX 4080 Super", "GPU", 95000),
    mockProduct("gpu-mock-3", "AMD Radeon RX 7900 XTX", "GPU", 90000),
  ],
  RAM: [
    mockProduct("ram-mock-1", "Corsair Dominator Titanium 64GB DDR5", "RAM", 25000),
    mockProduct("ram-mock-2", "G.Skill Trident Z5 RGB 32GB DDR5", "RAM", 14000),
  ],
  Monitor: [
    mockProduct("mon-mock-1", "Alienware 34 Curved QD-OLED", "Monitor", 105000),
    mockProduct("mon-mock-2", 'ASUS ROG Swift 27" 1440p 240Hz', "Monitor", 65000),
  ],
  Keyboard: [
    mockProduct("kb-mock-1", "Wooting 60HE", "Keyboard", 18000),
    mockProduct("kb-mock-2", "Corsair K100 RGB", "Keyboard", 22000),
  ],
  Mouse: [
    mockProduct("ms-mock-1", "Finalmouse Starlight Pro", "Mouse", 25000),
    mockProduct("ms-mock-2", "Logitech G Pro X Superlight 2", "Mouse", 14000),
  ],
};

export default async function SetupBuilderPage() {
  const supabase = await createClient();
  // Fetch products that might be used for gaming setups
  const { data: allProducts, error } = await supabase
    .from("products")
    .select("*");

  if (error) {
    console.error("Error fetching products for builder:", error);
  }

  // Categorize them into expected builder categories
  const availableProducts: Record<string, Product[]> = {
    Motherboard: [],
    CPU: [],
    GPU: [],
    RAM: [],
    Monitor: [],
    Keyboard: [],
    Mouse: [],
  };

  if (allProducts) {
    allProducts.forEach((p: Product) => {
      const name = p.name.toLowerCase();
      const cat = p.category?.toLowerCase() || '';

      if (name.includes('motherboard') || cat.includes('motherboard') || name.includes(' z690') || name.includes(' b650') || name.includes(' x670') || name.includes('z790') || name.includes('b550')) {
        availableProducts.Motherboard.push(p);
      } else if (name.includes('cpu') || name.includes('processor') || cat.includes('cpu') || name.includes('core i') || name.includes('ryzen') || name.includes('intel') || name.includes('amd')) {
        availableProducts.CPU.push(p);
      } else if (name.includes('gpu') || name.includes('graphics card') || cat.includes('gpu') || cat.includes('graphic') || name.includes('rtx') || name.includes('rx ') || name.includes('radeon') || name.includes('geforce')) {
        availableProducts.GPU.push(p);
      } else if (name.includes('ram') || name.includes('memory') || cat.includes('ram') || name.includes('ddr4') || name.includes('ddr5') || name.includes('corsair vengeance') || name.includes('g.skill')) {
        availableProducts.RAM.push(p);
      } else if (name.includes('monitor') || cat.includes('monitor') || name.includes('display')) {
        availableProducts.Monitor.push(p);
      } else if (name.includes('keyboard') || cat.includes('keyboard') || name.includes('k100') || name.includes('wooting') || name.includes('g915')) {
        availableProducts.Keyboard.push(p);
      } else if (name.includes('mouse') || cat.includes('mouse') || name.includes('mice') || name.includes('superlight') || name.includes('deathadder') || name.includes('finalmouse')) {
        availableProducts.Mouse.push(p);
      }
    });
  }

  // Always inject the mock components (same behavior as before)
  (Object.keys(MOCK_PRODUCTS) as BuilderCategory[]).forEach((category) => {
    availableProducts[category].push(...MOCK_PRODUCTS[category]);
  });

  return (
    <main 
      className="min-h-screen pt-24 pb-12 px-6 relative"
      style={{
        backgroundImage: 'linear-gradient(rgba(5, 5, 5, 0.8), rgba(5, 5, 5, 0.95)), url("/images/gaming_hero_bg.png")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed'
      }}
    >
      <div className="relative z-10 max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-white font-orbitron uppercase tracking-widest mb-4">
            Custom <span className="text-[var(--color-alienware-cyan)]">Builder</span>
          </h1>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Select premium components to build your perfect gaming ecosystem. We guarantee 100% compatibility and optimize for maximum airflow.
          </p>
        </div>

        <SetupBuilder availableProducts={availableProducts} />
      </div>
    </main>
  );
}
