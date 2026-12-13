import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Laptop Repair, CCTV Installation, Networking & IT Services in Nizamabad",
  description:
    "Professional laptop repair, computer service, CCTV camera installation, networking setup, printer repair, AMC contracts & IT infrastructure services in Nizamabad, Telangana. On-site support & same-day service available.",
  keywords: [
    // Repair services
    "laptop repair Nizamabad", "laptop repair near me", "computer repair Nizamabad",
    "computer service center Nizamabad", "laptop screen repair", "laptop keyboard repair",
    "laptop service center near me",
    // CCTV
    "CCTV installation Nizamabad", "CCTV installation near me", "CCTV camera setup",
    "security camera installation", "DVR NVR installation",
    // Networking
    "networking setup Nizamabad", "LAN installation", "WiFi setup",
    "server installation", "structured cabling", "network setup near me",
    // Printer
    "printer repair Nizamabad", "printer service near me",
    // IT services
    "IT support Nizamabad", "AMC services Nizamabad", "annual maintenance contract",
    "computer AMC", "IT infrastructure setup",
    // General
    "Srinivasa Computers services", "computer services Telangana",
  ],
  openGraph: {
    title: "Laptop Repair, CCTV Installation & IT Services | Srinivasa Computers",
    description: "Professional laptop repair, CCTV installation, networking & IT services in Nizamabad. Same-day service available.",
    url: "https://srinivasa-computers.com/services",
    images: [{ url: "/images/store-front.jpg", width: 1200, height: 630, alt: "Srinivasa Computers IT Services" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Laptop Repair, CCTV Installation & IT Services | Srinivasa Computers",
    description: "Professional laptop repair, CCTV installation, networking & IT services in Nizamabad, Telangana.",
    images: ["/images/store-front.jpg"],
  }
};

export default function ServicesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div>{children}</div>;
}
