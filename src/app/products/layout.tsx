import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Best Laptops, PCs, Cash Counting Machines, Printers & CCTV Cameras - Buy Online",
  description:
    "Shop the best laptops from HP, Lenovo, ASUS, Acer & Dell. Buy pc computers, cash counting machines, note counting machines, fake note detectors, CCTV cameras, DVR NVR systems, printers & accessories at the lowest prices in Nizamabad. Free delivery & genuine warranty.",
  keywords: [
    // Laptops
    "best laptop under 50000", "best laptop under 60000", "best laptop for students",
    "best laptop for work", "HP laptop price", "Lenovo laptop price", "ASUS laptop price",
    "Acer laptop price", "Dell laptop price", "i5 laptop price", "i7 laptop price",
    "buy laptop online India",
    // PCs
    "best pc computer", "buy pc PC", "office pc computer",
    "assembled pc PC", "branded pc price",
    // Cash counting machines
    "cash counting machine", "cash counting machine price", "best cash counting machine",
    "currency counter", "currency counting machine", "note counting machine",
    "note counting machine price", "fake note detector", "fake note detection machine",
    "money counting machine", "bundle note counter", "loose note counter",
    // CCTV
    "best CCTV camera", "CCTV camera price", "CCTV installation near me",
    "DVR camera system", "NVR camera system", "security camera",
    "Hikvision CCTV camera", "CP Plus CCTV",
    // Printers
    "best printer", "HP printer price", "laser printer price", "inkjet printer",
    "printer for office", "buy printer online",
    // Location
    "laptop shop Nizamabad", "computer store Nizamabad", "best laptop Nizamabad",
    "cash counting machine Nizamabad", "CCTV camera Nizamabad", "printer Nizamabad",
    "Srinivasa Computers",
  ],
  openGraph: {
    title: "Best Laptops, Cash Counting Machines, CCTV Cameras & More | Srinivasa Computers",
    description:
      "Shop the best laptops, pcs, cash counting machines, CCTV cameras, printers & accessories at Srinivasa Computers Nizamabad. HP, Lenovo, ASUS, Dell authorized dealer.",
    url: "https://srinivasa-computers.com/products",
    images: [
      {
        url: "/images/gaming_hero_bg.png",
        width: 1200,
        height: 630,
        alt: "Srinivasa Computers - Best Laptops, Cash Counting Machines & More",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Best Laptops, Cash Counting Machines & CCTV Cameras | Srinivasa Computers",
    description:
      "Shop the best laptops, cash counting machines, CCTV cameras, printers & pcs in Nizamabad at lowest prices.",
    images: ["/images/gaming_hero_bg.png"],
  },
};

export default function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div>{children}</div>;
}
